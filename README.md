# TaskFlow

TaskFlow is a MERN-stack project and task management app for individuals and
small teams. Its planned workflow lets users organize workspaces, projects, and
tasks on a Kanban board, with collaboration and progress tracking.

> **Project status:** this repository is an early scaffold. The frontend is a
> React/Vite shell and the backend includes the authentication and profile
> endpoints below; other product features remain in progress.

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
JWT_EXPIRES_IN=15m
CLIENT_URL=http://localhost:5173
COOKIE_SAME_SITE=lax
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_username
SMTP_PASSWORD=your_smtp_password
SMTP_FROM=TaskFlow <no-reply@example.com>
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

The backend uses SMTP to deliver password-reset and workspace-invitation
emails. `SMTP_FROM` must be a valid sender address authorized by your SMTP
provider. To verify the SMTP connection and authentication from the `backend`
directory, run:

```sh
node -e "require('dotenv').config(); require('./src/services/email.service').verifyEmailTransport().then(() => console.log('SMTP verified')).catch((error) => { console.error(error.message); process.exit(1); })"
```

Nodemailer's `verify()` checks connection and authentication, but does not
confirm that the provider authorizes `SMTP_FROM` for sending. If delivery still
fails with SMTP 554, authorize that sender in your provider or set `SMTP_FROM`
to an authorized address. Never commit SMTP or Cloudinary credentials. Refresh
tokens are stored as hashes and rotated on `/api/auth/refresh`.
Avatar uploads use Cloudinary. Create a Cloudinary account and set its cloud
name, API key, and API secret in `backend/.env`; uploads return a service
unavailable response until all three values are configured.

### Authentication and profile endpoints

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Return an access token and set a refresh cookie |
| POST | `/api/auth/refresh` | Refresh cookie | Rotate the refresh token and return a new access token |
| POST | `/api/auth/logout` | Authenticated | Revoke the current refresh session and clear its cookie |
| GET | `/api/auth/me` | Authenticated | Return the current profile |
| POST | `/api/auth/forgot-password` | Public | Request a reset link without revealing account existence |
| POST | `/api/auth/reset-password/:token` | Public token | Consume a one-time reset token and change the password |
| PATCH | `/api/users/me` | Authenticated | Update the profile name or avatar |
| POST | `/api/users/me/avatar` | Authenticated | Upload a JPEG, PNG, or WebP avatar (multipart field `avatar`, max 5 MB) |
| PATCH | `/api/users/me/password` | Authenticated | Change password after verifying the current password |

Authenticated routes accept `Authorization: Bearer <accessToken>`. For
cross-site deployments, set `COOKIE_SAME_SITE=none` and serve the API over
HTTPS; the refresh cookie is HttpOnly.

### Workspace invitations

Workspace invitation endpoints require an authenticated access token. A
workspace admin or manager can invite an email address with an optional role
(`member` by default; `manager` is also allowed):

```http
POST /api/workspaces/:workspaceId/invitations
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "email": "teammate@example.com",
  "role": "member"
}
```

The invitation email contains a link to `/invitations/:token`. The invitee must
sign in with an account whose email matches the invitation before using the
authenticated invitation endpoints:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/invitations/:token` | Validate the invitation and return its workspace, role, email, and expiry |
| POST | `/api/invitations/:token/accept` | Add the authenticated invitee to the workspace |
| POST | `/api/invitations/:token/decline` | Decline the invitation |

Invitation tokens expire after 24 hours. Only a SHA-256 hash of each token is
stored in the database; the raw token is used only in the invitation email.
Expired, declined, or accepted invitations can no longer be used.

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
