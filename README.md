# TaskFlow

TaskFlow is a MERN-stack project and task management app for individuals and
small teams. Its planned workflow lets users organize workspaces, projects, and
tasks on a Kanban board, with collaboration and progress tracking.

> **Project status:** this repository is an early scaffold. The frontend is a
> React/Vite shell and the backend has an Express server and initial models;
> the documented product features and API endpoints are not all implemented.

## Technology

- **Frontend:** React, Vite, Tailwind CSS, React Router, TanStack Query
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Planned deployment:** Vercel (frontend), Render (API), MongoDB Atlas

## Getting started

### Prerequisites

- Node.js and npm
- A MongoDB instance, local or hosted

### Install dependencies

Run these commands from the repository root:

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Configure the backend

Copy `backend/.env.example` to `backend/.env`, then set the MongoDB connection
string and a private JWT secret. The `.env` file is ignored by Git.

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

### Run the applications

Start each process in a separate terminal:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

The frontend development server prints its local URL when it starts. The
backend connects to MongoDB before listening on the configured `PORT`.

## Available scripts

| Directory | Command | Purpose |
|---|---|---|
| `backend` | `npm run dev` | Start the API server with Nodemon |
| `backend` | `npm start` | Start the API server |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Create the production frontend bundle |
| `frontend` | `npm run lint` | Run ESLint |
| `frontend` | `npm run preview` | Preview the production frontend bundle |

## Repository layout

```text
backend/                    Express API and Mongoose models
  src/config/               Database and CORS configuration
  src/models/               Mongoose models
  src/utils/                Shared backend utilities
frontend/                   React/Vite client
  src/                      Client application
TaskFlow_Documentation_Pack/ Product, architecture, API, schema, and UX docs
```

## Documentation

The [documentation pack](TaskFlow_Documentation_Pack/) contains the product
scope and implementation guidance:

- [Project ideation](TaskFlow_Documentation_Pack/PROJECT_IDEATION.md)
- [System architecture](TaskFlow_Documentation_Pack/SYSTEM_ARCHITECTURE.md)
- [REST API reference](TaskFlow_Documentation_Pack/API_DOCUMENTATION.md)
- [Database schema](TaskFlow_Documentation_Pack/DATABASE_SCHEMA.md)
- [Development roadmap](TaskFlow_Documentation_Pack/DEVELOPMENT_ROADMAP.md)
- [UI/UX plan](TaskFlow_Documentation_Pack/UI_UX_PLAN.md)

The API reference and schema describe the intended design; check the current
backend source for implemented behavior.
