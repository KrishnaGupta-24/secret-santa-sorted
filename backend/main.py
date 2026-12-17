
from algorithms.matching import generate_assignments


participants = [
    "Krishna",
    "Aman",
    "Rahul",
    "Priya",
    "Neha"
]

restrictions = [
    ("Krishna", "Aman"),
    ("Aman", "Krishna"),
    ("Rahul", "Priya")
]

try:

    assignments = generate_assignments(
        participants,
        restrictions
    )

    print("\nSecret Santa Assignments")
    print("------------------------")

    for giver, receiver in assignments.items():
        print(f"{giver} -> {receiver}")

    # Validate the result
    assert set(assignments.keys()) == set(participants)

    assert set(assignments.values()) == set(participants)

    assert all(
        giver != receiver
        for giver, receiver in assignments.items()
    )

    assert all(
        (giver, receiver) not in restrictions
        for giver, receiver in assignments.items()
    )

    print("\nAll validation checks passed!")

except ValueError as e:

    print(f"Error: {e}")
