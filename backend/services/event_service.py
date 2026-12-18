
import secrets
import string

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
