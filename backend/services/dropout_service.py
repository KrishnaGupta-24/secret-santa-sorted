
from datetime import datetime, timezone

from boto3.dynamodb.conditions import Key

from algorithms.dropout import handle_dropout

from services.dynamodb import (
    dynamodb,
    events_table,
    participants_table,
    assignments_table
)


def get_all_assignments(event_id):

    assignments = {}

    params = {
        "KeyConditionExpression":
            Key("event_id").eq(event_id),
        "ConsistentRead": True
    }

    while True:

        response = assignments_table.query(**params)

        for item in response.get("Items", []):
            assignments[item["giver_id"]] = item["receiver_id"]

        last_key = response.get("LastEvaluatedKey")

        if not last_key:
            break

        params["ExclusiveStartKey"] = last_key

    return assignments


def process_dropout(event_id, user_id):

    # Step 1: Fetch event details
    event = events_table.get_item(
        Key={"event_id": event_id},
        ConsistentRead=True
    ).get("Item")

    if not event:
        raise ValueError("Event not found")

    if event["status"] != "DRAWN":
        raise ValueError("Secret Santa draw is not completed")

    if event["organizer_id"] == user_id:
        raise ValueError("Organizer cannot leave the event")

    # Step 2: Validate participant
    participant = participants_table.get_item(
        Key={
            "event_id": event_id,
            "user_id": user_id
        },
        ConsistentRead=True
    ).get("Item")

    if not participant:
        raise ValueError("Participant not found")

    if participant["participant_status"] != "ACTIVE":
        raise ValueError("Participant is already inactive")

    # Step 3: Fetch existing assignments
    assignments = get_all_assignments(event_id)

    restrictions = {
        (
            restriction["giver_id"],
            restriction["receiver_id"]
        )
        for restriction in event.get("restrictions", [])
    }

    # Step 4: Execute dropout repair algorithm
    result = handle_dropout(
        assignments,
        user_id,
        restrictions
    )

    new_assignments = result["assignments"]

    remaining = set(assignments) - {user_id}

    # Validate repaired assignments
    if (
        set(new_assignments) != remaining
        or set(new_assignments.values()) != remaining
        or any(
            giver == receiver
            or (giver, receiver) in restrictions
            for giver, receiver in new_assignments.items()
        )
    ):
        raise ValueError("Invalid repaired assignments")

    changed = [
        giver for giver in new_assignments
        if assignments[giver] != new_assignments[giver]
    ]

    new_version = event["version"] + 1

    updated_at = datetime.now(
        timezone.utc
    ).isoformat()

    # Step 5: Prepare atomic transaction
    transaction_items = [

        # Update event version
        {
            "Update": {
                "TableName": "SantaEvents",
                "Key": {"event_id": event_id},
                "UpdateExpression": "SET version = :new",
                "ConditionExpression": (
                    "version = :old AND #s = :drawn"
                ),
                "ExpressionAttributeNames": {
                    "#s": "status"
                },
                "ExpressionAttributeValues": {
                    ":new": new_version,
                    ":old": event["version"],
                    ":drawn": "DRAWN"
                }
            }
        },

        # Mark participant as inactive
        {
            "Update": {
                "TableName": "SantaParticipants",
                "Key": {
                    "event_id": event_id,
                    "user_id": user_id
                },
                "UpdateExpression": (
                    "SET participant_status = :inactive, "
                    "updated_at = :time"
                ),
                "ConditionExpression": (
                    "participant_status = :active"
                ),
                "ExpressionAttributeValues": {
                    ":inactive": "INACTIVE",
                    ":active": "ACTIVE",
                    ":time": updated_at
                }
            }
        },

        # Remove departing participant's assignment
        {
            "Delete": {
                "TableName": "SantaAssignments",
                "Key": {
                    "event_id": event_id,
                    "giver_id": user_id
                },
                "ConditionExpression":
                    "attribute_exists(giver_id)"
            }
        }
    ]

    # Step 6: Update only affected assignments
    for giver in changed:

        transaction_items.append({
            "Update": {
                "TableName": "SantaAssignments",
                "Key": {
                    "event_id": event_id,
                    "giver_id": giver
                },
                "UpdateExpression": (
                    "SET receiver_id = :receiver, "
                    "assignment_version = :version, "
                    "updated_at = :time"
                ),
                "ConditionExpression": "receiver_id = :old",
                "ExpressionAttributeValues": {
                    ":receiver": new_assignments[giver],
                    ":version": new_version,
                    ":time": updated_at,
                    ":old": assignments[giver]
                }
            }
        })

    if len(transaction_items) > 100:
        raise ValueError("Too many assignment changes")

    # Step 7: Save all changes atomically
    dynamodb.meta.client.transact_write_items(
        TransactItems=transaction_items
    )

    # Do not expose private assignments
    return {
        "event_id": event_id,
        "strategy": result["strategy"],
        "changed_count": len(changed),
        "preserved_count": len(remaining) - len(changed),
        "remaining_participants": len(remaining),
        "message": "Dropout handled successfully"
    }
