# TaskFlow — MongoDB Database Schema

## 1. Modelling Principles

Use MongoDB collections for independently queried entities. Store references between users, workspaces, projects, and tasks. Keep arrays of embedded objects small and bounded. Enforce access control in application logic, not by relying on ObjectId secrecy.

Recommended collections:

1. `users`
2. `workspaces`
3. `workspaceMembers`
4. `projects`
5. `projectMembers`
6. `tasks`
7. `comments`
8. `activities`
9. `notifications` (P1/P2)

## 2. Users

```js
{
  _id: ObjectId,
  name: String,             // required
  email: String,            // required, unique, normalized lowercase
  passwordHash: String,     // required, never return in API
  avatarUrl: String,
  bio: String,
  isActive: Boolean,        // default true
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

```js
userSchema.index({ email: 1 }, { unique: true });
```

## 3. Workspaces

```js
{
  _id: ObjectId,
  name: String,
  description: String,
  owner: ObjectId,          // ref: User
  visibility: String,       // private | invite-only
  createdAt: Date,
  updatedAt: Date,
  archivedAt: Date
}
```

Indexes:

```js
workspaceSchema.index({ owner: 1, createdAt: -1 });
```

## 4. Workspace Members

Separate membership collection supports role changes and membership queries.

```js
{
  _id: ObjectId,
  workspace: ObjectId,      // ref: Workspace
  user: ObjectId,           // ref: User
  role: String,             // owner | admin | member
  joinedAt: Date,
  invitedBy: ObjectId
}
```

Indexes:

```js
workspaceMemberSchema.index({ workspace: 1, user: 1 }, { unique: true });
workspaceMemberSchema.index({ user: 1, workspace: 1 });
```

Create the owner membership when creating a workspace. Keep the workspace's `owner` field consistent with the owner membership.

## 5. Projects

```js
{
  _id: ObjectId,
  workspace: ObjectId,      // ref: Workspace
  name: String,
  description: String,
  status: String,            // active | completed | archived
  startDate: Date,
  dueDate: Date,
  createdBy: ObjectId,       // ref: User
  createdAt: Date,
  updatedAt: Date,
  archivedAt: Date
}
```

Indexes:

```js
projectSchema.index({ workspace: 1, status: 1, updatedAt: -1 });
```

## 6. Project Members

```js
{
  _id: ObjectId,
  project: ObjectId,         // ref: Project
  user: ObjectId,            // ref: User
  role: String,              // lead | member
  addedBy: ObjectId,
  joinedAt: Date
}
```

Indexes:

```js
projectMemberSchema.index({ project: 1, user: 1 }, { unique: true });
projectMemberSchema.index({ user: 1, project: 1 });
```

A project member must also be a member of the parent workspace.

## 7. Tasks

```js
{
  _id: ObjectId,
  project: ObjectId,         // ref: Project
  title: String,
  description: String,
  status: String,            // backlog | todo | in_progress | review | done
  priority: String,          // low | medium | high | urgent
  assignee: ObjectId,        // ref: User, nullable
  createdBy: ObjectId,       // ref: User
  dueDate: Date,
  position: Number,          // ordering within a status column
  labels: [String],
  createdAt: Date,
  updatedAt: Date,
  completedAt: Date,        // set when status changes to done
  archivedAt: Date
}
```

Indexes:

```js
taskSchema.index({ project: 1, status: 1, position: 1 });
taskSchema.index({ project: 1, assignee: 1, status: 1 });
taskSchema.index({ project: 1, dueDate: 1 });
```

Validate that an assignee belongs to the project/workspace before assignment. When moving a task, update its status and position using a service method. For a simple capstone, integer positions with occasional reindexing are sufficient.

## 8. Comments

```js
{
  _id: ObjectId,
  task: ObjectId,            // ref: Task
  author: ObjectId,          // ref: User
  body: String,
  createdAt: Date,
  updatedAt: Date,
  editedAt: Date
}
```

Indexes:

```js
commentSchema.index({ task: 1, createdAt: 1 });
```

## 9. Activities

```js
{
  _id: ObjectId,
  workspace: ObjectId,
  project: ObjectId,
  task: ObjectId,
  actor: ObjectId,           // ref: User
  action: String,            // task.created, task.moved, project.updated, etc.
  details: Object,           // small safe metadata; avoid secrets
  createdAt: Date
}
```

Indexes:

```js
activitySchema.index({ workspace: 1, createdAt: -1 });
activitySchema.index({ project: 1, createdAt: -1 });
```

## 10. Notifications (optional)

```js
{
  _id: ObjectId,
  recipient: ObjectId,
  actor: ObjectId,
  type: String,
  message: String,
  resourceType: String,
  resourceId: ObjectId,
  readAt: Date,
  createdAt: Date
}
```

Indexes:

```js
notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });
```

## 11. Relationships

```text
User 1 --- many WorkspaceMemberships
Workspace 1 --- many WorkspaceMemberships
Workspace 1 --- many Projects
Project 1 --- many ProjectMemberships
Project 1 --- many Tasks
Task 1 --- many Comments
User 1 --- many Tasks (as creator/assignee)
Workspace/Project/Task 1 --- many Activities
User 1 --- many Notifications
```

## 12. Mongoose Implementation Notes

- Use `timestamps: true` for `createdAt` and `updatedAt`.
- Use enums for role, status, and priority.
- Set required fields and sensible maximum lengths.
- Normalize email in a setter or before validation.
- Use `select: false` for password hashes where appropriate, but explicitly select it during login.
- Add compound unique indexes for membership collections.
- Use `.lean()` for read-only queries when useful.
- Avoid unbounded arrays of comments or activity records embedded in a task.
- Add database transactions for multi-document operations when supported by the Atlas deployment tier; otherwise implement safe compensation and consistency checks.

## 13. Data Access and Authorization Rules

Every task query must be scoped through a project the current user can access. Never fetch a task by `_id` alone and assume the user is allowed to see it.

Suggested sequence:

1. Authenticate the request.
2. Load the project/workspace.
3. Confirm the user has membership and sufficient role.
4. Load or mutate the task within that project.
5. Validate assignee and related IDs.
6. Record activity after a successful mutation.

## 14. Example Task Query

```js
const task = await Task.findOne({
  _id: req.params.taskId,
  project: req.params.projectId,
});

if (!task) {
  return res.status(404).json({
    success: false,
    message: "Task not found",
  });
}
```

This query scopes the task to a project; the route/service must separately verify that the authenticated user can access that project.
