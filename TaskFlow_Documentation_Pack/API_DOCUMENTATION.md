# TaskFlow Backend API Documentation

## Base URL

```text
http://localhost:<PORT>
```

Application routes are mounted under `/api`. The server also exposes `GET /health`.

## Authentication

Protected routes accept the access token from:

- `Authorization: Bearer <accessToken>`
- the `accessToken` cookie

Login and refresh set an HTTP-only `refreshToken` cookie. The cookie is valid for 30 days and uses `/api/auth` as its path.

## Standard response envelope

Success:

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Success",
  "data": {},
  "errors": null
}
```

Error:

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Error description",
  "data": null,
  "errors": null
}
```

MongoDB ObjectIds are returned as JSON strings. Dates are ISO 8601 strings.

## Health

| Method | Route | Authentication | Output |
|---|---|---|---|
| GET | `/health` | None | `data: { status, database }`; `200` if MongoDB is connected, `503` otherwise |

## Authentication

| Method | Route | Authentication | Request body | API output |
|---|---|---|---|---|
| POST | `/api/auth/register` | None | `{ name, email, password }` | `201`: `{ user }` |
| POST | `/api/auth/login` | None | `{ email, password }` | `200`: `{ user, accessToken }`; sets refresh cookie |
| POST | `/api/auth/refresh` | Refresh cookie | None | `200`: `{ user, accessToken }`; rotates refresh cookie |
| POST | `/api/auth/logout` | Bearer/cookie | None | `200`: `null`; clears refresh cookie |
| POST | `/api/auth/forgot-password` | None | `{ email }` | `202`: `null` |
| POST | `/api/auth/reset-password/:token` | None | `{ password }` | `200`: `null` |
| GET | `/api/auth/me` | Bearer/cookie | None | `200`: `{ user }` |
| GET | `/api/auth/getme` | Bearer/cookie | None | Alias for `/api/auth/me` |

Public user fields include `_id`, `name`, `email`, `avatar`, `isEmailVerified`, `createdAt`, and `updatedAt`. Password and reset fields are excluded.

## Users

| Method | Route | Authentication | Request | API output |
|---|---|---|---|---|
| PATCH | `/api/users/me` | Bearer/cookie | `{ name?, avatar? }` | `200`: `{ user }` |
| PATCH | `/api/users/me/password` | Bearer/cookie | `{ currentPassword, newPassword }` | `200`: `{ user }`; revokes refresh sessions |
| POST | `/api/users/me/avatar` | Bearer/cookie | `multipart/form-data`, field `avatar` | `200`: `{ user }` |

Avatar upload accepts JPEG, PNG, or WebP and has a 5 MB limit.

## Workspaces

Workspace fields:

- `name`: required on create, 1-100 characters
- `description`: optional, maximum 500 characters
- `icon`: `briefcase`, `users`, `rocket`, `code`, `palette`, `building`
- `color`: `#6D4AFF`, `#3B82F6`, `#22C55E`, `#F97316`
- `visibility`: `private` or `public`
- `status`: `active` or `inactive`

| Method | Route | Authentication | Request | API output |
|---|---|---|---|---|
| POST | `/api/workspaces` | Bearer/cookie | Workspace fields | `201`: Workspace document |
| GET | `/api/workspaces` | Bearer/cookie | None | `200`: Workspace array |
| GET | `/api/workspaces/:workspaceId` | Optional JWT | None | `200`: Workspace document |
| PATCH | `/api/workspaces/:workspaceId` | Bearer/cookie | Allowed workspace fields | `200`: updated Workspace document |
| DELETE | `/api/workspaces/:workspaceId` | Bearer/cookie | None | `200`: deleted Workspace document |
| GET | `/api/workspaces/:workspaceId/members` | Bearer/cookie | None | `200`: WorkspaceMember array |
| PATCH | `/api/workspaces/:workspaceId/members/:userId` | Bearer/cookie | `{ role: "admin" \| "manager" \| "member" }` | `200`: updated WorkspaceMember |
| DELETE | `/api/workspaces/:workspaceId/members/:userId` | Bearer/cookie | None | `200`: removed WorkspaceMember |
| POST | `/api/workspaces/:workspaceId/invitations` | Bearer/cookie | `{ email, role?: "manager" \| "member" }` | `200`: Invitation document |

## Invitations

| Method | Route | Authentication | API output |
|---|---|---|---|
| GET | `/api/invitations/:token` | Bearer/cookie | `200`: `{ _id, workspace, email, role, expiresAt }` |
| POST | `/api/invitations/:token/accept` | Bearer/cookie | `200`: created WorkspaceMember |
| POST | `/api/invitations/:token/decline` | Bearer/cookie | `200`: updated Invitation |

## Projects

Project fields:

- `name`: required on create, 1-120 characters
- `description`: optional, maximum 2,000 characters
- `status`: `planning`, `active`, `on-hold`, `completed`, `archived`
- `dueDate`: `YYYY-MM-DD`

| Method | Route | Authentication | Request | API output |
|---|---|---|---|---|
| POST | `/api/workspaces/:workspaceId/projects` | Bearer/cookie | Project fields | `201`: Project document |
| GET | `/api/workspaces/:workspaceId/projects` | Bearer/cookie | None | `200`: Project array |
| GET | `/api/projects/:projectId` | Bearer/cookie | None | `200`: Project document |
| PATCH | `/api/projects/:projectId` | Bearer/cookie | Allowed project fields | `200`: updated Project |
| DELETE | `/api/projects/:projectId` | Bearer/cookie | None | `200`: deleted/archived Project |
| GET | `/api/projects/:projectId/members` | Bearer/cookie | None | `200`: ProjectMember array |
| POST | `/api/projects/:projectId/members` | Bearer/cookie | `{ userId, role?: "manager" \| "member" }` | `201`: created ProjectMember |
| DELETE | `/api/projects/:projectId/members/:userId` | Bearer/cookie | None | `200`: removed ProjectMember |

## Tasks

Task fields:

- `title`: required on create, 1-160 characters
- `description`: optional, maximum 5,000 characters
- `status`: `todo`, `in-progress`, `in-review`, `done`
- `priority`: `low`, `medium`, `high`, `urgent`
- `assignee`: user ObjectId or `null`
- `dueDate`: `YYYY-MM-DD` or `null`
- `labels`: up to 20 strings, maximum 40 characters each
- `position`: non-negative integer

| Method | Route | Authentication | Request | API output |
|---|---|---|---|---|
| POST | `/api/projects/:projectId/tasks` | Bearer/cookie | Task fields | `201`: Task document |
| GET | `/api/projects/:projectId/tasks` | Bearer/cookie | Query parameters below | `200`: `{ tasks, pagination }` |
| GET | `/api/tasks/mine` | Bearer/cookie | Query parameters below | `200`: `{ tasks, pagination }` |
| GET | `/api/tasks/:taskId` | Bearer/cookie | None | `200`: Task document |
| PATCH | `/api/tasks/:taskId` | Bearer/cookie | Allowed task fields | `200`: updated Task |
| DELETE | `/api/tasks/:taskId` | Bearer/cookie | None | `200`: deleted Task |
| PATCH | `/api/tasks/:taskId/move` | Bearer/cookie | `{ status, position }` | `200`: moved Task |
| PATCH | `/api/tasks/:taskId/assignee` | Bearer/cookie | `{ assignee: userId \| null }` | `200`: updated Task |

Task list query parameters:

| Parameter | Values |
|---|---|
| `page` | Integer `1-100000`; default `1` |
| `limit` | Integer `1-100`; default `20` |
| `status` | `todo`, `in-progress`, `in-review`, `done` |
| `priority` | `low`, `medium`, `high`, `urgent` |
| `assignee` | User ObjectId or `unassigned` |
| `search` | String, maximum 100 characters |
| `sortBy` | `createdAt`, `updatedAt`, `dueDate`, `priority`, `status`, `position`, `title` |
| `order` | `asc` or `desc`; default `desc` |

Example pagination:

```json
{
  "tasks": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}
```

Assignee and reporter are populated with `name`, `email`, and `avatar`.

## Comments

| Method | Route | Authentication | Request | API output |
|---|---|---|---|---|
| GET | `/api/tasks/:taskId/comments` | Bearer/cookie | `page`, `limit` | `200`: `{ comments, pagination }` |
| POST | `/api/tasks/:taskId/comments` | Bearer/cookie | `{ content }` or `{ body }` | `201`: Comment document |
| PATCH | `/api/comments/:commentId` | Bearer/cookie | `{ content }` or `{ body }` | `200`: updated Comment |
| DELETE | `/api/comments/:commentId` | Bearer/cookie | None | `200`: deleted Comment |

Comment content is required and must be 3,000 characters or fewer.

## Activities

| Method | Route | Authentication | Request | API output |
|---|---|---|---|---|
| GET | `/api/projects/:projectId/activities` | Bearer/cookie | `page`, `limit` | `200`: `{ activities, pagination }` |

Activities are newest first and include `actor`, `action`, `metadata`, `task`, `project`, `workspace`, `createdAt`, and `updatedAt`.

## Notifications

| Method | Route | Authentication | Request | API output |
|---|---|---|---|---|
| GET | `/api/notifications` | Bearer/cookie | `page`, `limit`, `unread=true\|false` | `200`: `{ notifications, pagination }` |
| PATCH | `/api/notifications/read-all` | Bearer/cookie | None | `200`: `{ modifiedCount }` |
| PATCH | `/api/notifications/:notificationId/read` | Bearer/cookie | None | `200`: updated Notification |
| DELETE | `/api/notifications/:notificationId` | Bearer/cookie | None | `200`: deleted Notification |

## Analytics

Every analytics route requires `workspaceId` or `projectId` as a query parameter.

| Method | Route | Additional query parameters | API output |
|---|---|---|---|
| GET | `/api/analytics/overview` | None | `{ projects, tasks, completedTasks, overdueTasks }` |
| GET | `/api/analytics/tasks-by-status` | None | Array `{ status, count }` for all statuses |
| GET | `/api/analytics/tasks-by-priority` | None | Array `{ priority, count }` for all priorities |
| GET | `/api/analytics/completion-trend` | `interval=day\|week`, `days=1-365` | `{ interval, from, to, trend: [{ date, completed }] }` |
| GET | `/api/analytics/team-workload` | None | `[{ assignee: User \| null, totalTasks, completedTasks }]` |

The completion trend defaults to `interval=day` and `days=30`. Team workload requires project editor access or workspace manager access.
