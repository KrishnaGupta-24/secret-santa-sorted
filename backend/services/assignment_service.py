
from datetime import datetime, timezone
from algorithms.matching import generate_assignments

from services.dynamodb import (
    dynamodb,
    events_table,
    participants_table,
    assignments_table
)

from services.participant_service import get_participants


def draw_secret_santa(event_id, organizer_id):

    event = events_table.get_item(
        Key={"event_id": event_id},
        ConsistentRead=True
    ).get("Item")

    if not event:
        raise ValueError("Event not found")

    if event["organizer_id"] != organizer_id:
        raise PermissionError("Only the organizer can initiate draw")

    if event["status"] != "OPEN":
        raise ValueError("Secret Santa draw is not available")

    participants = get_participants(event_id)

    users = [
        participant["user_id"]
        for participant in participants
    ]

    if len(users) < 3:
        raise ValueError("Minimum 3 participants required")

    if len(users) > 99:
        raise ValueError("Maximum 99 participants allowed")

    restrictions = {
        (
            restriction["giver_id"],
            restriction["receiver_id"]
        )
        for restriction in event.get("restrictions", [])
    }

    # Execute our existing matching algorithm
    assignments = generate_assignments(users, restrictions)

    # Validate the generated assignments
    if (
        set(assignments.keys()) != set(users)
        or set(assignments.values()) != set(users)
        or any(
            giver == receiver
            or (giver, receiver) in restrictions
            for giver, receiver in assignments.items()
        )
    ):
        raise ValueError("Invalid Secret Santa assignments")

    new_version = event["version"] + 1

    updated_at = datetime.now(timezone.utc).isoformat()

    transaction_items = [
        {
            "Update": {
                "TableName": "SantaEvents",
                "Key": {"event_id": event_id},
                "UpdateExpression": (
                    "SET #s = :drawn, "
                    "version = :new_version"
                ),
                "ConditionExpression": (
                    "#s = :open AND version = :old_version "
                    "AND organizer_id = :organizer"
                ),
                "ExpressionAttributeNames": {
                    "#s": "status"
                },
                "ExpressionAttributeValues": {
                    ":drawn": "DRAWN",
                    ":open": "OPEN",
                    ":new_version": new_version,
                    ":old_version": event["version"],
                    ":organizer": organizer_id
                }
            }
        }
    ]

    for giver, receiver in assignments.items():

        transaction_items.append({
            "Put": {
                "TableName": "SantaAssignments",
                "Item": {
                    "event_id": event_id,
                    "giver_id": giver,
                    "receiver_id": receiver,
                    "assignment_version": new_version,
                    "updated_at": updated_at
                },
                "ConditionExpression":
                    "attribute_not_exists(giver_id)"
            }
        })

    dynamodb.meta.client.transact_write_items(
        TransactItems=transaction_items
    )

    return {
        "event_id": event_id,
        "status": "DRAWN",
        "total_assignments": len(assignments),
        "message": "Secret Santa draw completed successfully"
    }

def get_assignment(event_id, user_id):

    event = events_table.get_item(
        Key={"event_id": event_id},
        ConsistentRead=True
    ).get("Item")

    if not event:
        raise ValueError("Event not found")

    if event["status"] != "DRAWN":
        raise ValueError("Secret Santa draw is not completed")

    participant = participants_table.get_item(
        Key={
            "event_id": event_id,
            "user_id": user_id
        },
        ConsistentRead=True
    ).get("Item")

    if not participant:
        raise PermissionError("You are not a participant")

    if participant["participant_status"] != "ACTIVE":
        raise PermissionError("Participant is inactive")

    assignment = assignments_table.get_item(
        Key={
            "event_id": event_id,
            "giver_id": user_id
        },
        ConsistentRead=True
    ).get("Item")

    if not assignment:
        raise ValueError("Assignment not found")

    receiver_id = assignment["receiver_id"]

    receiver = participants_table.get_item(
        Key={
            "event_id": event_id,
            "user_id": receiver_id
        },
        ConsistentRead=True
    ).get("Item")

    if not receiver:
        raise ValueError("Recipient not found")

    if receiver["participant_status"] != "ACTIVE":
        raise ValueError("Assignment changed. Please retry")

    # Detect a concurrent dropout or reassignment
    latest_event = events_table.get_item(
        Key={"event_id": event_id},
        ConsistentRead=True
    ).get("Item")

    if latest_event["version"] != event["version"]:
        raise ValueError("Assignment changed. Please retry")

    return {
        "event_id": event_id,
        "receiver_id": receiver_id,
        "receiver_name": receiver["display_name"],
        "wishlist": receiver.get("wishlist", []),
        "budget": event["budget"],
        "exchange_date": event["exchange_date"],
        "assignment_version": assignment["assignment_version"]
    }
