# 🎅 Secret Santa, Sorted

**Smart gift exchanges. Secret assignments. Stress-free celebrations.**

A serverless Secret Santa platform built for **AWS Winter Hacks 2026**, featuring intelligent participant matching and automatic dropout repair.

🌐 [Live Application](https://secret-santa-sorted-gew37a.amplify.app)

## 🎯 Problem

Organizing Secret Santa becomes complicated when participants have pairing preferences, gift requirements or last-minute dropouts. Traditional redraws can disrupt existing assignments and already purchased gifts.

## 💡 Solution

Secret Santa, Sorted simplifies gift exchanges while intelligently managing assignments and minimizing disruption when participants leave.

## ✨ Key Features

- 🔐 Secure authentication and email verification.
- 🎄 Event creation with gift budgets and exchange dates.
- 🔗 Invite-code-based participation.
- 🎁 Personalized gift wishlists.
- 🚫 Custom pairing restrictions.
- 🧠 Intelligent Secret Santa matching.
- 🤫 Private recipient reveal.
- 🔄 Automatic dropout repair.

## 🧠 What Makes It Unique?

Unlike systems that redraw all assignments after a dropout, our application aims to preserve as many existing assignments as possible.

**Smart Matching:** Uses randomized bipartite matching to generate valid assignments while respecting pairing restrictions.

**Intelligent Dropout Repair:**

- Direct Repair — reconnects affected participants with minimal disruption.
- Minimum-Cost Matching — finds an alternative valid assignment that minimizes changes when direct repair is impossible.

If no valid matching exists, the dropout request is rejected.

## 🏗️ Architecture

```mermaid
flowchart LR
    G[GitHub] --> H[AWS Amplify]
    H --> F[React Frontend]
    F <--> C[Amazon Cognito]
    F --> A[API Gateway]
    A --> L[AWS Lambda]
    L --> D[Amazon DynamoDB]
    L --> W[CloudWatch]
```

## ☁️ AWS Services

| Service | Purpose |
|---|---|
| AWS Amplify | Frontend hosting and CI/CD |
| Amazon Cognito | User authentication |
| API Gateway | API management and authorization |
| AWS Lambda | Serverless backend and algorithms |
| DynamoDB | Events, participants and assignments |
| AWS IAM | Access management |
| CloudWatch | Logging and monitoring |

## 🛠️ Tech Stack

**Frontend:** React, Vite, Tailwind CSS, Axios

**Backend:** Python, Boto3, NetworkX

**Cloud:** AWS Serverless Architecture

**Version Control:** Git and GitHub

## 🚀 Run Locally

```bash
git clone https://github.com/KrishnaGupta-24/secret-santa-sorted.git
cd secret-santa-sorted/frontend
npm install
npm run dev
```

Configure the frontend environment variables with your Cognito and API Gateway details before running. The backend requires configured AWS resources.

## 🧪 Testing

Core features have been manually integration-tested, and the hosted application has passed production smoke testing. Advanced matching edge cases remain to be fully tested.

## 👨‍💻 Developer

**Krishna Gupta**

B.Tech Computer Science and Engineering

Built for AWS Winter Hacks 2026.


## 📜 License

MIT License

---
🎥 [Watch Demo Video](https://youtu.be/oFkPljXcx8k)

🎄 Making Secret Santa smarter, simpler and more enjoyable.