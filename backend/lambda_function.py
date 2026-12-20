
import json
import logging
import base64
from services.event_service import get_user_events
from decimal import Decimal
from botocore.exceptions import ClientError

from services.event_service import create_event
from services.event_service import cancel_event
from services.participant_service import (
    join_event,
    get_participants
)

from services.wishlist_service import (
    update_wishlist,
    get_wishlist
)

from services.restriction_service import update_restrictions

from services.assignment_service import (
    draw_secret_santa,
    get_assignment
)

from services.dropout_service import process_dropout

from services.dynamodb import (
    events_table,
    participants_table
)


logger = logging.getLogger()
logger.setLevel(logging.INFO)


# Convert DynamoDB Decimal values into JSON
def json_serializer(value):

    if isinstance(value, Decimal):
        if value == value.to_integral_value():
            return int(value)

        return float(value)

    raise TypeError("Unsupported data type")


# Standard API response
def response(status_code, data):

    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(
            data,
            default=json_serializer
        )
    }


# Get authenticated user from Cognito JWT
def get_user_id(event):

    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )

    user_id = claims.get("sub")

    if not user_id:
        raise PermissionError("Authentication required")

    return user_id


# Verify active event membership
def require_membership(event_id, user_id):
    
    
    participant = participants_table.get_item(
        Key={
            "event_id": event_id,
            "user_id": user_id
        },
        ConsistentRead=True
    ).get("Item")
    
    if (
        not participant
        or participant["participant_status"] != "ACTIVE"
    ):
        raise PermissionError("Access denied")

    return participant


# Main Lambda handler
def lambda_handler(event, context):

    try:

        method = (
            event["requestContext"]["http"]["method"]
        )

        path = event["rawPath"]

        user_id = get_user_id(event)

        raw_body = event.get("body") or "{}"

        if event.get("isBase64Encoded"):
            raw_body = base64.b64decode(
                raw_body
            ).decode("utf-8")

        body = json.loads(raw_body)

        if not isinstance(body, dict):
            raise ValueError("Invalid request body")

        parts = path.strip("/").split("/")

        # Create event
        if method == "POST" and path == "/events":

            result = create_event(
                body["event_name"],
                user_id,
                body["display_name"],
                body["budget"],
                body["exchange_date"]
            )

            return response(201, result)

        if method == "GET" and path == "/events":
            return response(200, {
            "events": get_user_events(user_id)
        })
        # Join event
        if method == "POST" and path == "/events/join":

            result = join_event(
                body["invite_code"],
                user_id,
                body["display_name"]
            )

            return response(200, result)

        # Event-specific endpoints
        if len(parts) in (2, 3) and parts[0] == "events":

            event_id = parts[1]

            require_membership(event_id, user_id)
            event_data = events_table.get_item(
                Key={"event_id": event_id},
                ConsistentRead=True
            ).get("Item")

            if not event_data:
                return response(404, {"error": "Event not found"})

            if event_data["status"] == "CANCELLED":
                if not (method == "GET" and len(parts) == 2):
                    return response(400, {
                        "error": "This event has been cancelled"
                    })

            action = parts[2] if len(parts) == 3 else None

            # Get event details
            if method == "GET" and action is None:

                item = events_table.get_item(
                    Key={"event_id": event_id},
                    ConsistentRead=True
                ).get("Item")

                if not item:
                    return response(
                        404,
                        {"error": "Event not found"}
                    )

                return response(200, {
                    "event_id": item["event_id"],
                    "event_name": item["event_name"],
                    "organizer_id": item["organizer_id"],
                    "budget": item["budget"],
                    "exchange_date": item["exchange_date"],
                    "status": item["status"],
                    "invite_code": item["invite_code"],
                    "restrictions": (item.get("restrictions", [])
                                     if item["organizer_id"] == user_id
                                     else []
                                    ),
                })

            # Get participants
            if method == "GET" and action == "participants":

                participants = get_participants(event_id)

                result = [
                    {
                        "user_id": p["user_id"],
                        "display_name": p["display_name"],
                        "role": p["role"]
                    }
                    for p in participants
                ]

                return response(200, result)

            # Update wishlist
            if method == "PUT" and action == "wishlist":

                result = update_wishlist(
                    event_id,
                    user_id,
                    body["wishlist"]
                )

                return response(200, result)

            # Get own wishlist
            if method == "GET" and action == "wishlist":

                result = get_wishlist(
                    event_id,
                    user_id
                )

                return response(200, {"wishlist": result})

            # Update pairing restrictions
            if method == "PUT" and action == "restrictions":

                result = update_restrictions(
                    event_id,
                    user_id,
                    body["restrictions"]
                )

                return response(200, result)

            # Generate Secret Santa assignments
            if method == "POST" and action == "draw":

                result = draw_secret_santa(
                    event_id,
                    user_id
                )

                return response(200, result)

            # Reveal private recipient
            if method == "GET" and action == "assignment":

                result = get_assignment(
                    event_id,
                    user_id
                )

                return response(200, result)

            # Process dropout
            if method == "POST" and action == "dropout":

                result = process_dropout(
                    event_id,
                    user_id
                )

                return response(200, result)
            if len(parts) == 3 and parts[2] == "cancel" and method == "POST":
                result = cancel_event(event_id, user_id)
                return response(200, result)
        return response(404, {
            "error": "Endpoint not found"
        })

    except PermissionError as error:

        return response(403, {
            "error": str(error)
        })

    except KeyError:

        return response(400, {
            "error": "Required field is missing"
        })

    except ValueError as error:

        return response(400, {
            "error": str(error)
        })

    except ClientError as error:

        code = error.response["Error"]["Code"]

        if code in (
            "ConditionalCheckFailedException",
            "TransactionCanceledException"
        ):
            return response(409, {
                "error": "Operation conflicted. Please retry."
            })

        logger.exception("Database operation failed")

        return response(500, {
            "error": "Database operation failed"
        })

    except Exception:

        logger.exception("Unexpected server error")

        return response(500, {
            "error": "Internal server error"
        })
