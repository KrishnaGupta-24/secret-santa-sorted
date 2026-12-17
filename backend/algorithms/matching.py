
import random


def generate_assignments(participants, restrictions=None):

    if len(participants) < 2:
        raise ValueError("At least two participants are required.")

    if len(set(participants)) != len(participants):
        raise ValueError("Participants must be unique.")

    if restrictions is None:
        restrictions = []

    restricted_pairs = {
        tuple(pair) for pair in restrictions
    }

    # Step 1: Build the bipartite graph
    graph = {}

    for giver in participants:

        valid_receivers = []

        for receiver in participants:

            if giver == receiver:
                continue

            if (giver, receiver) in restricted_pairs:
                continue

            valid_receivers.append(receiver)

        random.shuffle(valid_receivers)

        graph[giver] = valid_receivers

    # Step 2: Store receiver-to-giver matching
    matching = {}

    # Step 3: Find an augmenting path using DFS
    def find_match(giver, visited):

        for receiver in graph[giver]:

            if receiver in visited:
                continue

            visited.add(receiver)

            if (
                receiver not in matching
                or find_match(matching[receiver], visited)
            ):

                matching[receiver] = giver

                return True

        return False

    # Step 4: Find a match for every participant
    givers = participants.copy()
    random.shuffle(givers)

    for giver in givers:

        if not find_match(giver, set()):

            raise ValueError(
                "No valid Secret Santa assignment exists."
            )

    # Step 5: Convert to giver-to-receiver mapping
    assignments = {
        giver: receiver
        for receiver, giver in matching.items()
    }

    return assignments
