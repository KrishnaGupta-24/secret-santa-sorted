
from services.dynamodb import events_table
from services.participant_service import get_participants


def update_restrictions(event_id, organizer_id, restrictions):

    event = events_table.get_item(
        Key={"event_id": event_id},
        ConsistentRead=True
    ).get("Item")

    if not event:
        raise ValueError("Event not found")

    if event["organizer_id"] != organizer_id:
        raise PermissionError("Only the organizer can set restrictions")

    if event["status"] != "OPEN":
        raise ValueError("Event is no longer open")

    participants = get_participants(event_id)

    valid_users = {
        participant["user_id"]
        for participant in participants
    }

    cleaned_restrictions = []

    for restriction in restrictions:

        giver = restriction["giver_id"]
        receiver = restriction["receiver_id"]

        if giver not in valid_users or receiver not in valid_users:
            raise ValueError("Invalid participant")

        if giver == receiver:
            continue

        pair = {
            "giver_id": giver,
            "receiver_id": receiver
        }

        if pair not in cleaned_restrictions:
            cleaned_restrictions.append(pair)

    events_table.update_item(
        Key={"event_id": event_id},
        UpdateExpression=(
            "SET restrictions = :r ADD version :one"
        ),
        ConditionExpression=(
            "#s = :open AND version = :v "
            "AND organizer_id = :organizer"
        ),
        ExpressionAttributeNames={
            "#s": "status"
        },
        ExpressionAttributeValues={
            ":r": cleaned_restrictions,
            ":one": 1,
            ":open": "OPEN",
            ":v": event["version"],
            ":organizer": organizer_id
        }
    )

    return cleaned_restrictions
