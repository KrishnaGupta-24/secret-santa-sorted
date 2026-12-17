
import random


def generate_assignments(participants):

    if len(participants) < 2:
        raise ValueError("At least two participants are required.")

    if len(set(participants)) != len(participants):
        raise ValueError("Participants must be unique.")

    receivers = participants.copy()

    while True:

        random.shuffle(receivers)

        valid = all(
            giver != receiver
            for giver, receiver in zip(participants, receivers)
        )

        if valid:
            return dict(zip(participants, receivers))
