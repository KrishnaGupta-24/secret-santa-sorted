
from algorithms.matching import generate_assignments


participants = [
    "Krishna",
    "Aman",
    "Rahul",
    "Priya",
    "Neha"
]

assignments = generate_assignments(participants)

print("\nSecret Santa Assignments")
print("------------------------")

for giver, receiver in assignments.items():
    print(f"{giver} -> {receiver}")
