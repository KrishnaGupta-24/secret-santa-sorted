
import secrets
import string
from boto3.dynamodb.conditions import Attr
from services.dynamodb import events_table, participants_table
from datetime import datetime, timezone, date
from decimal import Decimal
from botocore.exceptions import ClientError

from services.dynamodb import dynamodb


def generate_invite_code(length=8):
    characters = string.ascii_uppercase + string.digits

    return "".join(
        secrets.choice(characters)
        for _ in range(length)
    )


def create_event(event_name, organizer_id,
                 organizer_name, budget, exchange_date):

    event_name = event_name.strip()

    if not event_name:
        raise ValueError("Event name cannot be empty")

    budget = Decimal(str(budget))

    if not budget.is_finite() or budget <= 0:
        raise ValueError("Budget must be greater than zero")

    if date.fromisoformat(exchange_date) < date.today():
        raise ValueError("Exchange date cannot be in the past")

    created_at = datetime.now(timezone.utc).isoformat()

    client = dynamodb.meta.client

    for _ in range(5):

        invite_code = generate_invite_code()
        event_id = invite_code

        event = {
            "event_id": event_id,
            "event_name": event_name,
            "organizer_id": organizer_id,
            "invite_code": invite_code,
            "budget": budget,
            "exchange_date": exchange_date,
            "status": "OPEN",
            "version": 0,
            "restrictions": [],
            "created_at": created_at
        }

        participant = {
            "event_id": event_id,
            "user_id": organizer_id,
            "display_name": organizer_name,
            "role": "ORGANIZER",
            "wishlist": [],
            "participant_status": "ACTIVE",
            "joined_at": created_at
        }

        try:
            client.transact_write_items(
                TransactItems=[
                    {
                        "Put": {
                            "TableName": "SantaEvents",
                            "Item": event,
                            "ConditionExpression":
                                "attribute_not_exists(event_id)"
                        }
                    },
                    {
                        "Put": {
                            "TableName": "SantaParticipants",
                            "Item": participant,
                            "ConditionExpression":
                                "attribute_not_exists(event_id)"
                        }
                    }
                ]
            )

            return event

        except ClientError as error:
            reasons = error.response.get(
                "CancellationReasons", []
            )

            if (
                error.response["Error"]["Code"]
                == "TransactionCanceledException"
                and any(
                    reason.get("Code") == "ConditionalCheckFailed"
                    for reason in reasons
                )
            ):
                continue

            raise

    raise RuntimeError("Unable to generate unique event ID")
def get_user_events(user_id):
    events = []

    scan_params = {
        "FilterExpression": (
            Attr("user_id").eq(user_id)
            & Attr("participant_status").eq("ACTIVE")
        )
    }

    while True:
        result = participants_table.scan(**scan_params)

        for participant in result.get("Items", []):
            event_id = participant["event_id"]

            response = events_table.get_item(
                Key={"event_id": event_id}
            )

            event = response.get("Item")

            if event:
                events.append({
                    "event_id": event["event_id"],
                    "event_name": event["event_name"],
                    "budget": event["budget"],
                    "exchange_date": event["exchange_date"],
                    "status": event["status"],
                    "role": participant.get("role", "PARTICIPANT")
                })

        if "LastEvaluatedKey" not in result:
            break

        scan_params["ExclusiveStartKey"] = result["LastEvaluatedKey"]

    events.sort(key=lambda event: event["exchange_date"])

    return events
def cancel_event(event_id, organizer_id):
    event = events_table.get_item(
        Key={"event_id": event_id},
        ConsistentRead=True
    ).get("Item")

    if not event:
        raise ValueError("Event not found")

    if event["organizer_id"] != organizer_id:
        raise PermissionError(
            "Only the organizer can cancel the event"
        )

    if event["status"] == "CANCELLED":
        raise ValueError("Event is already cancelled")

    if event["status"] not in ("OPEN", "DRAWN"):
        raise ValueError("Event cannot be cancelled")

    events_table.update_item(
        Key={"event_id": event_id},
        UpdateExpression="SET #s = :cancelled ADD #v :one",
        ConditionExpression=(
            "organizer_id = :organizer "
            "AND #v = :current_version "
            "AND (#s = :open OR #s = :drawn)"
        ),
        ExpressionAttributeNames={
            "#s": "status",
            "#v": "version"
        },
        ExpressionAttributeValues={
            ":cancelled": "CANCELLED",
            ":organizer": organizer_id,
            ":current_version": event["version"],
            ":one": 1,
            ":open": "OPEN",
            ":drawn": "DRAWN"
        }
    )

    return {
        "event_id": event_id,
        "status": "CANCELLED",
        "message": "Event cancelled successfully"
    }