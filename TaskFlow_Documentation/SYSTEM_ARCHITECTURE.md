# TaskFlow — System Architecture

## 1. Architecture Summary
TaskFlow uses a client-server architecture.

- **Frontend:** React + Vite, Tailwind CSS, React Router.
- **Backend:** Node.js + Express REST API.
- **Database:** MongoDB Atlas with Mongoose.
- **Authentication:** short-lived JWT access token and refresh token in an HttpOnly cookie.
- **Deployment:** Vercel (frontend), Render (API), MongoDB Atlas (database).

```text
Browser
  |
  | HTTPS / JSON REST requests
  v
React + Vite application
  |  Axios API client
  |  React Router / TanStack Query
  v
Express API
  |-- Routes
  |-- Authentication middleware
  |-- Validation middleware
  |-- Authorization middleware
  |-- Controllers
  |-- Services
  |-- Mongoose models
  v
MongoDB Atlas

Optional:
Express <---- Socket.IO ----> connected browsers
Express ----> Cloudinary (file uploads)
```

## 2. Frontend Architecture
Suggested responsibilities:
- `pages/`: route-level screens.
- `components/`: reusable UI elements.
- `features/`: domain-specific components and hooks.
- `layouts/`: authenticated and public layouts.
- `context/`: global authentication state.
- `services/`: Axios instance and API functions.
- `hooks/`: reusable client hooks.
- `schemas/`: client-side Zod schemas.
- `utils/`: formatting and helper functions.

Use TanStack Query for server state. Use local component state for temporary UI state. Keep filters in URL query parameters when shareable or bookmarkable.

## 3. Backend Layering
Request flow:

```text
HTTP Request
  -> Route
  -> Authentication middleware (where required)
  -> Validation middleware
  -> Resource authorization middleware / service check
  -> Controller
  -> Service (business rules)
  -> Mongoose Model
  -> MongoDB
  -> Standard JSON response
```

- **Routes:** map HTTP methods and paths to middleware/controllers.
- **Middleware:** authentication, authorization, validation, rate limiting, error handling.
- **Controllers:** read request data and return HTTP responses.
- **Services:** business rules and multi-step operations.
- **Models:** schema definitions, indexes, and database interaction.

Avoid placing all business logic in route files.

## 4. Recommended Project Structure

```text
taskflow/
├── client/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── features/
│       │   ├── auth/
│       │   ├── workspaces/
│       │   ├── projects/
│       │   ├── tasks/
│       │   └── comments/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── schemas/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
├── docs/
├── .gitignore
└── README.md
```

## 5. Package Installation

### Frontend
```bash
cd client
npm create vite@latest . -- --template react
npm install
npm install react-router-dom axios @tanstack/react-query
npm install react-hook-form zod @hookform/resolvers
npm install lucide-react recharts
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install -D tailwindcss @tailwindcss/vite
```

### Backend
```bash
mkdir server
cd server
npm init -y
npm install express mongoose dotenv cors bcryptjs jsonwebtoken cookie-parser helmet express-rate-limit zod
npm install -D nodemon
```

Optional:
```bash
npm install multer cloudinary socket.io
```

For a project using ES modules, add `"type": "module"` to `server/package.json`.

## 6. Environment Variables

### server/.env
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb_connection_string
JWT_ACCESS_SECRET=replace_with_long_random_secret
JWT_REFRESH_SECRET=replace_with_another_long_random_secret
CLIENT_URL=http://localhost:5173
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
```

### client/.env
```env
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env`. Commit `.env.example` with placeholder values only.

## 7. API Conventions
- Prefix routes with `/api`.
- Use nouns and HTTP methods consistently.
- Return JSON with a predictable structure.
- Use appropriate status codes: 200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500.
- Validate IDs and request bodies.
- Paginate potentially large collections.
- Do not expose password hashes, refresh-token secrets, or internal stack traces.

Example success:
```json
{
  "success": true,
  "message": "Task created",
  "data": {
    "task": {}
  }
}
```

Example error:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": []
}
```

## 8. Security Architecture
- Hash passwords with bcrypt.
- Keep refresh tokens in HttpOnly, Secure cookies in production.
- Use HTTPS in production.
- Configure CORS with the exact frontend origin and `credentials: true`.
- Apply rate limits to authentication endpoints.
- Validate and normalize input.
- Check workspace and project membership for every protected resource operation.
- Do not trust `userId`, `role`, or membership values supplied by the browser.
- Use Helmet and safe error responses.
- Consider CSRF protection when using cookie-based refresh authentication.

For cross-site cookies, configure `SameSite=None; Secure` and ensure the frontend sends credentials. Cookie behavior depends on the deployment domains and browser policies.

## 9. Deployment
- Deploy `client` to Vercel.
- Deploy `server` to Render.
- Create a MongoDB Atlas cluster and database user with least-privilege access.
- Add environment variables in hosting dashboards.
- Set production CORS origin to the deployed frontend URL.
- Configure health endpoint `GET /api/health`.
- Test registration, login, refresh, CRUD, and authorization on production.

## 10. Architecture Decisions
| Decision | Choice | Reason |
|---|---|---|
| API style | REST | Straightforward and suitable for CRUD |
| Database | MongoDB | Flexible project/task documents |
| ODM | Mongoose | Schema validation and indexes |
| Server state | TanStack Query | Caching, refetching, mutation handling |
| Styling | Tailwind CSS | Fast responsive UI development |
| Drag/drop | dnd-kit | Kanban interaction |
| Real-time | Socket.IO, optional | Defer until core application works |
