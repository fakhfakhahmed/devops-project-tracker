# DevOps Project Tracker

A minimal SaaS-style web application designed specifically for learning and demonstrating **DevOps** practices including Docker, Kubernetes, AWS, and CI/CD. This project prioritizes infrastructure readiness over feature complexity.

## 🎯 Project Overview

**About**: A simple project and task management application with JWT authentication.

**Architecture**: Microservices (minimal but real) - each service runs independently.

**Tech Stack**:
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB (MongoDB Atlas)
- **Authentication**: JWT with bcrypt

## 🏗️ Project Structure

```
devops-project-tracker/
├── frontend/                 # React application
│   ├── src/
│   │   ├── api/             # API clients
│   │   ├── components/      # React components
│   │   └── config.js        # Environment configuration
│   └── package.json
├── services/
│   ├── auth-service/        # User authentication & JWT
│   │   ├── src/
│   │   │   ├── config/     # Database configuration
│   │   │   ├── models/     # User model
│   │   │   ├── routes/     # Auth routes
│   │   │   └── index.js    # Main server
│   │   └── package.json
│   ├── api-service/         # Projects & Tasks CRUD
│   │   ├── src/
│   │   │   ├── config/     # Database configuration
│   │   │   ├── models/     # Project & Task models
│   │   │   ├── routes/     # API routes
│   │   │   ├── middleware/ # JWT validation
│   │   │   └── index.js    # Main server
│   │   └── package.json
│   └── worker-service/      # Background job simulation
│       ├── src/
│       │   ├── config/     # Database configuration
│       │   └── index.js    # Worker process
│       └── package.json
├── .gitignore
└── README.md
```

## ✨ Services

### 1. Auth Service (Port 3001)
- **Purpose**: User registration and authentication
- **Endpoints**:
  - `POST /api/auth/signup` - Register new user
  - `POST /api/auth/login` - Authenticate user
  - `GET /health` - Liveness probe
  - `GET /ready` - Readiness probe (checks DB connection)
  - `GET /metrics` - Service metrics

### 2. API Service (Port 3002)
- **Purpose**: CRUD operations for projects and tasks
- **Endpoints**:
  - **Projects**:
    - `GET /api/projects` - List user's projects
    - `POST /api/projects` - Create project
    - `GET /api/projects/:id` - Get project details
    - `PUT /api/projects/:id` - Update project
    - `DELETE /api/projects/:id` - Delete project
  - **Tasks**:
    - `GET /api/tasks?projectId=X` - List tasks (filtered by project)
    - `POST /api/tasks` - Create task
    - `GET /api/tasks/:id` - Get task details
    - `PUT /api/tasks/:id` - Update task
    - `DELETE /api/tasks/:id` - Delete task
  - **DevOps**:
    - `GET /health` - Liveness probe
    - `GET /ready` - Readiness probe (checks DB connection)
    - `GET /metrics` - Service metrics

### 3. Worker Service (No HTTP port)
- **Purpose**: Background job simulation
- **Functionality**: Periodically logs project activity to stdout
- **Features**: Configurable job interval, graceful shutdown

### 4. Frontend (Port 5173)
- **Purpose**: User interface for the application
- **Features**:
  - Login/Signup forms
  - Project management
  - Task management with Kanban-style board (To Do, In Progress, Done)

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **MongoDB Atlas** account (or local MongoDB)
- **Git**

### Environment Variables

Each service requires environment variables. Copy `.env.example` to `.env` for each service and configure:

#### Auth Service (`services/auth-service/.env`)
```env
AUTH_SERVICE_PORT=3001
AUTH_SERVICE_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/devops-tracker
AUTH_SERVICE_JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
AUTH_SERVICE_JWT_EXPIRES_IN=7d
NODE_ENV=development
```

#### API Service (`services/api-service/.env`)
```env
API_SERVICE_PORT=3002
API_SERVICE_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/devops-tracker
API_SERVICE_JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

> ⚠️ **Important**: `API_SERVICE_JWT_SECRET` must match `AUTH_SERVICE_JWT_SECRET`

#### Worker Service (`services/worker-service/.env`)
```env
WORKER_SERVICE_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/devops-tracker
WORKER_SERVICE_JOB_INTERVAL_MS=30000
NODE_ENV=development
```

#### Frontend (`frontend/.env`)
```env
VITE_AUTH_SERVICE_URL=http://localhost:3001
VITE_API_SERVICE_URL=http://localhost:3002
```

### Installation & Running Locally

You'll need **4 terminal windows** (or use a process manager like PM2):

#### Terminal 1: Auth Service
```bash
cd services/auth-service
npm install
npm run dev
```

#### Terminal 2: API Service
```bash
cd services/api-service
npm install
npm run dev
```

#### Terminal 3: Worker Service
```bash
cd services/worker-service
npm install
npm start
```

#### Terminal 4: Frontend
```bash
cd frontend
npm install
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Auth Service Health**: http://localhost:3001/health
- **Auth Service Ready**: http://localhost:3001/ready
- **Auth Service Metrics**: http://localhost:3001/metrics
- **API Service Health**: http://localhost:3002/health
- **API Service Ready**: http://localhost:3002/ready
- **API Service Metrics**: http://localhost:3002/metrics

## 📊 DevOps Readiness Features

This application is built with DevOps best practices in mind:

### ✅ Environment-Based Configuration
- All configuration via environment variables
- No hardcoded ports, secrets, or URLs
- Standardized naming: `SERVICE_NAME_VARIABLE_NAME`

### ✅ Health & Readiness Probes
- **Health (`/health`)**: Liveness probe - returns 200 if service is running
- **Readiness (`/ready`)**: Readiness probe - returns 200 if DB is connected, 503 otherwise

### ✅ Metrics Endpoints
- **`/metrics`**: Returns service metrics (uptime, request count, error count, etc.)
- Prometheus-compatible format can be added easily

### ✅ Graceful Shutdown
- All services handle `SIGTERM` and `SIGINT` signals
- HTTP servers close gracefully
- Database connections are closed properly
- Worker waits for current job to complete

### ✅ Stateless Design
- No session data stored on servers
- JWT tokens for authentication
- All state in MongoDB

### ✅ Logging
- All logs to stdout/stderr (12-factor app)
- No file-based logging
- Structured log output with timestamps

### ✅ Fast Startup
- Minimal dependencies
- Quick boot time for scaling

## 🔧 Service Ports & Dependencies

| Service | Port | Dependencies | Database |
|---------|------|--------------|----------|
| **auth-service** | 3001 | MongoDB | Yes |
| **api-service** | 3002 | MongoDB | Yes |
| **worker-service** | N/A | MongoDB | Yes |
| **frontend** | 5173 | None | No |

## 📝 API Examples

### Signup
```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Create Project (requires JWT)
```bash
curl -X POST http://localhost:3002/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "My Project",
    "description": "Project description"
  }'
```

### Create Task (requires JWT)
```bash
curl -X POST http://localhost:3002/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Implement feature",
    "description": "Task details",
    "projectId": "PROJECT_ID",
    "status": "TODO"
  }'
```

## 🐳 Next Steps for DevOps

This application is ready for:

1. **Dockerization**: Add Dockerfiles for each service
2. **Kubernetes**: Create deployment, service, and ingress YAML files
3. **CI/CD**: Set up GitHub Actions, GitLab CI, or Jenkins pipelines
4. **Cloud Deployment**: Deploy to AWS ECS, EKS, Google Cloud Run, etc.
5. **Monitoring**: Integrate Prometheus, Grafana, or Datadog
6. **Secrets Management**: Use AWS Secrets Manager, Vault, or Kubernetes Secrets

## 🎓 Learning Objectives

This project helps you learn:

- **Microservices Architecture**: Independent services with clear boundaries
- **REST API Design**: Clean and consistent API patterns
- **JWT Authentication**: Stateless authentication across services
- **Database Design**: Simple but effective MongoDB schemas
- **Environment Configuration**: 12-factor app principles
- **Health Checks**: Kubernetes-style liveness and readiness probes
- **Graceful Shutdown**: Proper signal handling for zero-downtime deployments
- **Logging Best Practices**: Stdout/stderr logging for containerized apps

## 📄 License

MIT

## 🤝 Contributing

This is a learning project. Feel free to fork and experiment!

---

**Built for DevOps Learning** 🚀
