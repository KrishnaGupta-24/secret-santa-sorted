
import networkx as nx


def handle_dropout(assignments, dropout, restrictions=None):

    if restrictions is None:
        restrictions = []

    restricted_pairs = {
        tuple(pair) for pair in restrictions
    }

    if dropout not in assignments:
        raise ValueError("Participant does not exist.")

    participants = [
        person for person in assignments
        if person != dropout
    ]

    if len(participants) < 2:
        raise ValueError(
            "At least two participants must remain."
        )

    # Find who was gifting the departing participant
    giver = next(
        person
        for person, receiver in assignments.items()
        if receiver == dropout
    )

    # Find who the departing participant was gifting
    receiver = assignments[dropout]

    # Preserve all unaffected assignments
    updated = {
        person: target
        for person, target in assignments.items()
        if person != dropout and target != dropout
    }

    # Strategy 1: Direct repair
    if (
        giver != receiver
        and (giver, receiver) not in restricted_pairs
    ):

        updated[giver] = receiver

        return {
            "strategy": "direct_repair",
            "assignments": updated,
            "changed_participants": [giver]
        }

    # Strategy 2: Minimum-cost matching
    graph = nx.DiGraph()

    n = len(participants)

    source = ("source",)
    sink = ("sink",)

    graph.add_node(source, demand=-n)
    graph.add_node(sink, demand=n)

    for person in participants:

        graph.add_edge(
            source,
            ("giver", person),
            capacity=1,
            weight=0
        )

        graph.add_edge(
            ("receiver", person),
            sink,
            capacity=1,
            weight=0
        )

    for person in participants:

        for target in participants:

            if person == target:
                continue

            if (person, target) in restricted_pairs:
                continue

            cost = (
                0 if assignments[person] == target
                else 1
            )

            graph.add_edge(
                ("giver", person),
                ("receiver", target),
                capacity=1,
                weight=cost
            )

    try:

        flow = nx.min_cost_flow(graph)

    except nx.NetworkXUnfeasible:

        raise ValueError(
            "No valid reassignment exists after dropout."
        )

    new_assignments = {}

    for person in participants:

        for target in participants:

            if flow[("giver", person)].get(
                ("receiver", target), 0
            ) == 1:

                new_assignments[person] = target

    changed = [
        person for person in participants
        if assignments[person] != new_assignments[person]
    ]

    return {
        "strategy": "minimum_cost_matching",
        "assignments": new_assignments,
        "changed_participants": changed
    }
