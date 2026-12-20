from datetime import datetime, timezone
from botocore.exceptions import ClientError

from services.dynamodb import (
    participants_table,
    events_table
)


def update_wishlist(event_id, user_id, wishlist):

    if not isinstance(wishlist, list):
        raise ValueError("Wishlist must be a list")

    if len(wishlist) > 10:
        raise ValueError("Maximum 10 wishlist items allowed")

    cleaned_wishlist = []

    for item in wishlist:

        if not isinstance(item, str):
            raise ValueError("Wishlist items must be strings")

        item = item.strip()

        if len(item) > 200:
            raise ValueError("Wishlist item is too long")

        if item and item not in cleaned_wishlist:
            cleaned_wishlist.append(item)

    updated_at = datetime.now(timezone.utc).isoformat()

    try:
        participants_table.meta.client.transact_write_items(
            TransactItems=[
                {
                    "ConditionCheck": {
                        "TableName": events_table.name,
                        "Key": {
                            "event_id": event_id
                        },
                        "ConditionExpression": (
                            "attribute_exists(event_id) AND "
                            "(#s = :open OR #s = :drawn)"
                        ),
                        "ExpressionAttributeNames": {
                            "#s": "status"
                        },
                        "ExpressionAttributeValues": {
                            ":open": "OPEN",
                            ":drawn": "DRAWN"
                        }
                    }
                },
                {
                    "Update": {
                        "TableName": participants_table.name,
                        "Key": {
                            "event_id": event_id,
                            "user_id": user_id
                        },
                        "UpdateExpression": (
                            "SET wishlist = :wishlist, "
                            "updated_at = :updated_at"
                        ),
                        "ConditionExpression": (
                            "attribute_exists(user_id) AND "
                            "participant_status = :active"
                        ),
                        "ExpressionAttributeValues": {
                            ":wishlist": cleaned_wishlist,
                            ":updated_at": updated_at,
                            ":active": "ACTIVE"
                        }
                    }
                }
            ]
        )

    except ClientError as error:

        if (
            error.response["Error"]["Code"]
            == "TransactionCanceledException"
        ):
            reasons = error.response.get(
                "CancellationReasons", []
            )

            if reasons and reasons[0].get("Code") == "ConditionalCheckFailed":
                raise ValueError(
                    "Event is cancelled or unavailable"
                )

            if len(reasons) > 1 and reasons[1].get("Code") == "ConditionalCheckFailed":
                raise ValueError(
                    "Participant not found or inactive"
                )

        raise

    return {
        "wishlist": cleaned_wishlist,
        "updated_at": updated_at
    }


def get_wishlist(event_id, user_id):

    response = participants_table.get_item(
        Key={
            "event_id": event_id,
            "user_id": user_id
        },
        ConsistentRead=True
    )

    participant = response.get("Item")

    if not participant:
        raise ValueError("Participant not found")

    if participant["participant_status"] != "ACTIVE":
        raise ValueError("Participant is inactive")

    return participant.get("wishlist", [])


def clear_wishlist(event_id, user_id):

    return update_wishlist(event_id, user_id, [])