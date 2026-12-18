
from datetime import datetime, timezone

from botocore.exceptions import ClientError
from boto3.dynamodb.conditions import Key

from services.dynamodb import (
    dynamodb,
    events_table,
    participants_table
)


def join_event(invite_code, user_id, display_name):

    event_id = invite_code.strip().upper()
    display_name = display_name.strip()

    if not event_id or not user_id or not display_name:
        raise ValueError("All fields are required")

    # Check whether the event exists
    response = events_table.get_item(
        Key={"event_id": event_id},
        ConsistentRead=True
    )

    event = response.get("Item")

    if not event:
        raise ValueError("Invalid invitation code")

    if event["status"] != "OPEN":
        raise ValueError("Event is no longer accepting participants")

    # Prepare participant details
    participant = {
        "event_id": event_id,
        "user_id": user_id,
        "display_name": display_name,
        "role": "PARTICIPANT",
        "wishlist": [],
        "participant_status": "ACTIVE",
        "joined_at": datetime.now(timezone.utc).isoformat()
    }

    client = dynamodb.meta.client

    try:
        client.transact_write_items(
            TransactItems=[
                {
                    "Update": {
                        "TableName": "SantaEvents",
                        "Key": {"event_id": event_id},
                        "UpdateExpression": "ADD version :one",
                        "ConditionExpression": "#s = :open",
                        "ExpressionAttributeNames": {
                            "#s": "status"
                        },
                        "ExpressionAttributeValues": {
                            ":open": "OPEN",
                            ":one": 1
                        }
                    }
                },
                {
                    "Put": {
                        "TableName": "SantaParticipants",
                        "Item": participant,
                        "ConditionExpression":
                            "attribute_not_exists(user_id)"
                    }
                }
            ]
        )

    except ClientError as error:

        reasons = error.response.get(
            "CancellationReasons", []
        )

        if len(reasons) >= 2:

            if reasons[1].get("Code") == "ConditionalCheckFailed":
                raise ValueError("User has already joined this event")

            if reasons[0].get("Code") == "ConditionalCheckFailed":
                raise ValueError("Event is no longer open")

        raise

    return participant
    
def get_participants(event_id):

    participants = []

    query_params = {
        "KeyConditionExpression":
            Key("event_id").eq(event_id),
        "ConsistentRead": True
    }

    while True:

        response = participants_table.query(
            **query_params
        )

        participants.extend(response.get("Items", []))

        last_key = response.get("LastEvaluatedKey")

        if not last_key:
            break

        query_params["ExclusiveStartKey"] = last_key

    return [
        participant
        for participant in participants
        if participant["participant_status"] == "ACTIVE"
    ]
