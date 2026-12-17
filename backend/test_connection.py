from services.dynamodb import test_connection

if __name__ == "__main__":
    print("Connecting to AWS DynamoDB...\n")

    test_connection()

    print("\nAWS connection successful!")