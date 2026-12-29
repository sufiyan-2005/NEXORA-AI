# 🚀 NEXORA AI — Multi-Agent AI Platform

<p align="center">
  <strong>An intelligent AI platform powered by multi-agent architecture, LLMs, and modern cloud infrastructure.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-2026-blue?logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/LangGraph-Multi--Agent-purple" />
  <img src="https://img.shields.io/badge/Docker-Containerized-blue?logo=docker" />
  <img src="https://img.shields.io/badge/AWS-Cloud-orange?logo=amazonaws" />
  <img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb" />
</p>

---

## 📌 Overview

**NEXORA AI** is a full-stack multi-agent AI platform designed to bring multiple AI capabilities into one unified application.

Instead of relying on a single AI model for every task, NEXORA AI uses a specialized multi-agent architecture powered by **LangChain and LangGraph** to route user requests to task-specific agents.

From conversational AI and web search to coding assistance, PDF generation, presentations, and document understanding, NEXORA AI aims to provide an intelligent and unified AI workspace.

## ✨ Key Features

- **Multi-Agent Architecture:** Specialized AI agents for different user tasks.
- **Intelligent Routing:** Routes user requests to the appropriate AI agent.
- **AI Chat:** Conversational AI with conversation history and memory.
- **AI Coding Assistant:** Helps users generate and understand code.
- **Web Search:** AI-powered information retrieval.
- **PDF Generation:** Generate structured PDF documents.
- **Presentation Generation:** Create PowerPoint presentations.
- **PDF RAG:** Ask questions about uploaded PDF documents using Retrieval-Augmented Generation.
- **Image Analysis:** Analyze uploaded images using vision-capable AI models.
- **Conversation Management:** Create, manage, pin, and delete conversations.
- **Artifact Workspace:** View and work with generated code artifacts.
- **Credit-Based Billing:** Credit consumption and subscription plans.
- **Authentication:** Firebase-based authentication.
- **Containerized Services:** Docker-based microservice deployment.

## 🧠 Multi-Agent Architecture

NEXORA AI uses LangGraph to coordinate specialized AI agents.

### Agent Workflow

```text
                 USER REQUEST
                      |
                      v
                ROUTER AGENT
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
       CHAT         SEARCH      CODING
       AGENT        AGENT       AGENT
          |           |           |
          +-----------+-----------+
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
       PDF AGENT   PPT AGENT   VISION AGENT
          |           |           |
          +-----------+-----------+
                      |
                      v
               RESPONSE OUTPUT
                      |
                      v
                 USER INTERFACE
```

### Specialized Capabilities

| Agent | Responsibility |
|---|---|
| Chat Agent | Conversational AI |
| Search Agent | Web information retrieval |
| Coding Agent | Code generation and assistance |
| PDF Agent | PDF document generation |
| PPT Agent | PowerPoint generation |
| PDF RAG Agent | Document-based question answering |
| Image Analyzer | Image understanding |

## 🏗️ System Architecture

NEXORA AI follows a microservices-based backend architecture.

```text
                  REACT FRONTEND
                        |
                        v
                   API GATEWAY
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
      AUTH SERVICE  CHAT SERVICE  AGENT SERVICE
          |             |             |
          |             |             |
          v             v             v
       MongoDB       MongoDB      LangGraph
                                      |
                                      v
                                 LLM PROVIDERS

                        |
                        v
                  BILLING SERVICE
                        |
                        v
                      MongoDB

       Redis: Caching, session management and limits
       AWS: Cloud infrastructure and deployment
       ECR: Docker image registry
       ECS: Container orchestration
```

## 🛠️ Tech Stack

### Frontend
- React.js
- Redux Toolkit
- JavaScript
- Tailwind CSS
- Monaco Editor

### Backend
- Node.js
- Express.js
- REST APIs
- Microservices Architecture
- Firebase Authentication

### AI & Machine Learning
- LangChain
- LangGraph
- Groq
- Google Gemini
- OpenRouter
- Retrieval-Augmented Generation (RAG)
- Vector Search

### Database & Storage
- MongoDB
- Redis
- Amazon S3

### DevOps & Cloud
- Docker
- Docker Compose
- AWS Elastic Container Registry (ECR)
- AWS Elastic Container Service (ECS)

## 📂 Project Structure

```text
NEXORA-AI/
│
├── backend/
│   ├── gateway/
│   │   ├── controllers/
│   │   ├── middleWare/
│   │   ├── utils/
│   │   ├── Dockerfile
│   │   └── index.js
│   │
│   ├── services/
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── agent/
│   │   └── billing/
│   │
│   ├── shared/
│   ├── docker-compose.yml
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── util/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- Docker Desktop
- MongoDB
- Redis

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/NEXORA-AI.git

cd NEXORA-AI
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Configure environment variables for the gateway and individual microservices using their respective `.env.example` files.

### 3. Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

### 4. Docker Setup

Docker Compose configuration is available in the backend directory.

```bash
cd backend

docker compose up --build
```

Configure the required environment variables before starting the services.

## 🔐 Environment Variables

Create separate `.env` files for the frontend, gateway, and individual backend services.

Examples of configuration categories:

| Service | Configuration |
|---|---|
| Gateway | Port, service URLs, Redis URL |
| Auth | Firebase credentials, MongoDB |
| Chat | MongoDB, LLM configuration |
| Agent | LLM API keys, storage, Redis |
| Billing | Payment gateway credentials, MongoDB |
| Frontend | Backend API URL |

**Security Notice:** Never commit `.env` files, Firebase service account credentials, AWS access keys, or other sensitive information to GitHub.

## ☁️ Cloud Deployment

NEXORA AI uses AWS infrastructure for containerized backend deployment.

Deployment components:

- **Amazon ECR:** Stores Docker images for backend microservices.
- **Amazon ECS:** Runs containerized backend services.
- **Docker:** Packages services into portable containers.
- **Amazon S3:** Stores generated and uploaded files.

The backend microservices are packaged into Docker images and pushed to Amazon ECR before deployment to ECS.

## 💳 Credit-Based System

NEXORA AI includes a credit-based usage system.

- Users receive credits based on their subscription plan.
- Different AI agents consume different amounts of credits.
- Usage limits help manage resource consumption.
- Subscription and payment management are handled through the billing service.

## 🔮 Future Improvements

- Automated CI/CD pipelines using GitHub Actions.
- Advanced agent collaboration and orchestration.
- Improved observability and monitoring.
- Streaming AI responses.
- More AI-powered tools and integrations.
- Enhanced scalability and fault tolerance.

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

## 👨‍💻 Author

**Sufiyan Khan**

Full-Stack Developer | AI & Multi-Agent Systems Enthusiast

---

<p align="center">
  <strong>Built with ❤️ and AI — NEXORA AI</strong>
</p>
