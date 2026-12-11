# TaskFlow — REST API Documentation

## 1. Base URL
Development: `http://localhost:5000/api`

Production: replace with the deployed API URL.

All request and response bodies use JSON unless an endpoint explicitly accepts multipart form data.

## 2. Authentication
Recommended model:
- Access JWT: short-lived; send as `Authorization: Bearer <token>`.
- Refresh token: HttpOnly cookie.
- Password: send only over HTTPS in production.
- Never store passwords or refresh tokens in localStorage.

For cookie-based refresh, configure Axios with `withCredentials: true` and configure server CORS with the exact client origin and credentials enabled.

## 3. Standard Response Format
Success:
```json
{
  "success": true,
  "message": "Project created",
  "data": { "project": {} }
}
```
Error:
```json
{
  "success": false,
  "message": "Invalid request",
  "errors": []
}
```

## 4. Authentication Endpoints
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/auth/register` | Create account | Public |
| POST | `/auth/login` | Sign in | Public |
| POST | `/auth/refresh` | Issue new access token | Refresh cookie |
| POST | `/auth/logout` | Clear refresh session | Authenticated |
| GET | `/auth/me` | Current user | Authenticated |
| POST | `/auth/forgot-password` | Request password reset | Public, optional |
| POST | `/auth/reset-password` | Reset password with token | Public, optional |

Register body:
```json
{ "name": "Aryan", "email": "aryan@example.com", "password": "StrongPassword123!" }
```
Login body:
```json
{ "email": "aryan@example.com", "password": "StrongPassword123!" }
```

## 5. User Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users/me` | Get profile |
| PATCH | `/users/me` | Update profile |
| PATCH | `/users/me/password` | Change password |
| GET | `/users/search?q=` | Search workspace-eligible users |

Do not expose private user fields in search results.

## 6. Workspace Endpoints
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/workspaces` | Create workspace | Authenticated |
| GET | `/workspaces` | List current user's workspaces | Authenticated |
| GET | `/workspaces/:workspaceId` | Workspace details | Public details or member |
| PATCH | `/workspaces/:workspaceId` | Update workspace | Workspace admin |
| DELETE | `/workspaces/:workspaceId` | Archive/delete workspace | Owner |
| GET | `/workspaces/:workspaceId/members` | List members | Member |
| POST | `/workspaces/:workspaceId/invitations` | Invite member | Admin/manager |
| PATCH | `/workspaces/:workspaceId/members/:userId` | Change role | Owner/admin |
| DELETE | `/workspaces/:workspaceId/members/:userId` | Remove member | Owner/admin |

Create workspace body:
```json
{
  "name": "Capstone Team",
  "description": "Week 4 project",
  "icon": "briefcase",
  "color": "#6D4AFF",
  "visibility": "private",
  "status": "active"
}
```

Workspace icons: `briefcase`, `users`, `rocket`, `code`, `palette`, or
`building`. Colors: `#6D4AFF`, `#3B82F6`, `#22C55E`, or `#F97316`.
Visibility is `private` or `public`; public workspaces expose their details
only, while membership is still required to collaborate. Status is `active` or
`inactive`.

## 7. Invitation Endpoints
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/invitations/:token` | Validate a pending invitation for the signed-in invitee | Authenticated invitee |
| POST | `/invitations/:token/accept` | Accept an invitation and join its workspace | Authenticated invitee |
| POST | `/invitations/:token/decline` | Decline an invitation | Authenticated invitee |

Invitation creation remains a workspace-scoped operation at
`POST /workspaces/:workspaceId/invitations`. Invitations expire after 24 hours;
the invitee must be signed in with the email address the invitation was sent to.

## 8. Project Endpoints
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/workspaces/:workspaceId/projects` | Create project | Workspace member |
| GET | `/workspaces/:workspaceId/projects` | List projects | Workspace member |
| GET | `/projects/:projectId` | Project details | Project/workspace member |
| PATCH | `/projects/:projectId` | Update project | Owner/admin/authorized lead |
| DELETE | `/projects/:projectId` | Archive project | Owner/admin |
| GET | `/projects/:projectId/members` | List project members | Project member |
| POST | `/projects/:projectId/members` | Add project member | Owner/admin/lead |
| DELETE | `/projects/:projectId/members/:userId` | Remove project member | Owner/admin/lead |

Add project member body:
```json
{ "userId": "USER_OBJECT_ID", "role": "member" }
```

Create project body:
```json
{
  "name": "Website Launch",
  "description": "Build and deploy the team website",
  "dueDate": "2027-01-15"
}
```

Projects can optionally include a status: `planning` (default), `active`,
`on-hold`, `completed`, or `archived`.

## 9. Task Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/projects/:projectId/tasks` | Create task |
| GET | `/projects/:projectId/tasks` | List tasks |
| GET | `/projects/:projectId/tasks/:taskId` | Task details |
| PATCH | `/projects/:projectId/tasks/:taskId` | Update task |
| DELETE | `/projects/:projectId/tasks/:taskId` | Delete/archive task |
| PATCH | `/projects/:projectId/tasks/:taskId/move` | Change status and position |
| GET | `/projects/:projectId/board` | Kanban board data |

Create task body:
```json
{
  "title": "Build login page",
  "description": "Create responsive login UI and connect auth API",
  "status": "todo",
  "priority": "high",
  "assignee": "USER_OBJECT_ID",
  "dueDate": "2027-01-10"
}
```

Move task body:
```json
{ "status": "in_progress", "position": 2 }
```

List tasks query parameters:
- `status=todo`
- `priority=high`
- `assignee=USER_OBJECT_ID`
- `search=login`
- `page=1`
- `limit=20`
- `sortBy=dueDate`
- `order=asc`

Example:
`GET /projects/:projectId/tasks?status=todo&priority=high&page=1&limit=20`

## 10. Comment Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/projects/:projectId/tasks/:taskId/comments` | List comments |
| POST | `/projects/:projectId/tasks/:taskId/comments` | Add comment |
| PATCH | `/comments/:commentId` | Edit own comment |
| DELETE | `/comments/:commentId` | Delete own comment or admin-authorized |

Body:
```json
{ "body": "I have started implementing this task." }
```

## 11. Activity and Notification Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workspaces/:workspaceId/activities` | Workspace activity |
| GET | `/projects/:projectId/activities` | Project activity |
| GET | `/notifications` | Current user's notifications |
| PATCH | `/notifications/:notificationId/read` | Mark one as read |
| PATCH | `/notifications/read-all` | Mark all as read |

Treat these as P1/P2 features.

## 12. Dashboard and Health
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/dashboard/summary` | User's workspace/project/task summary |
| GET | `/projects/:projectId/analytics` | Project progress metrics |
| GET | `/health` | API health check |

## 13. Status Codes
| Code | Meaning |
|---|---|
| 200 | Successful read/update |
| 201 | Resource created |
| 204 | Successful delete with no response body |
| 400 | Malformed request |
| 401 | Missing/invalid authentication |
| 403 | Authenticated but not authorized |
| 404 | Resource not found |
| 409 | Conflict, such as duplicate email |
| 422 | Validation failure |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

## 14. Validation Rules
- Validate ObjectId parameters before database queries.
- Trim names and titles.
- Enforce reasonable maximum lengths.
- Validate enum values for status, priority, and role.
- Validate due dates and reject invalid date strings.
- Validate pagination bounds.
- Reject unknown or immutable fields such as `createdBy`, `owner`, and server-managed timestamps from ordinary update bodies.

## 15. Authorization Rules
- Authenticate before accessing private routes.
- Verify workspace membership before workspace resources.
- Verify project membership or inherited workspace access before project resources.
- Scope task and comment operations to an authorized project.
- Validate that an assignee is a valid member of the project/workspace.
- Do not trust role values sent by the frontend.

## 16. Example cURL
```bash
curl -X POST http://localhost:5000/api/projects/PROJECT_ID/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -d '{"title":"Build dashboard","status":"todo","priority":"medium"}'
```

## 17. Recommended Build Order
1. Health and auth.
2. User profile.
3. Workspace CRUD and membership checks.
4. Project CRUD.
5. Task CRUD and board endpoint.
6. Move/reorder task.
7. Comments.
8. Dashboard and analytics.
9. Invitations, notifications, and optional real-time features.
