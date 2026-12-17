import boto3

dynamodb = boto3.resource(
    "dynamodb",
    region_name="ap-south-1"
)

events_table = dynamodb.Table("SantaEvents")

participants_table = dynamodb.Table("SantaParticipants")

assignments_table = dynamodb.Table("SantaAssignments")


def test_connection():
    tables = [
        events_table,
        participants_table,
        assignments_table
    ]

    for table in tables:
        table.load()
        print(f"{table.name}: {table.table_status}")