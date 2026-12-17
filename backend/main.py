
from algorithms.dropout import handle_dropout


assignments = {
    "Krishna": "Rahul",
    "Rahul": "Priya",
    "Priya": "Aman",
    "Aman": "Neha",
    "Neha": "Krishna"
}

restrictions = []

print("\nOriginal Assignments:")

for giver, receiver in assignments.items():
    print(f"{giver} -> {receiver}")

dropout = "Rahul"

try:

    result = handle_dropout(
        assignments,
        dropout,
        restrictions
    )

    print(f"\n{dropout} has left the event.")

    print("\nStrategy:", result["strategy"])

    print("\nUpdated Assignments:")

    for giver, receiver in result["assignments"].items():
        print(f"{giver} -> {receiver}")

    print(
        "\nChanged Participants:",
        result["changed_participants"]
    )

except ValueError as e:

    print(f"Error: {e}")
