# TaskFlow — Complete Project Ideation

## 1. Project Overview
**TaskFlow** is a MERN-stack project and task-management application for individuals and small teams. Users can create workspaces, organize projects, invite collaborators, and manage work through a Kanban board.

**Primary goal:** deliver a complete, deployable full-stack application demonstrating authentication, authorization, CRUD operations, MongoDB data modelling, API integration, responsive UI, testing, and cloud deployment.

## 2. Problem Statement
Small teams often coordinate work through scattered chats, spreadsheets, and informal lists. This makes task ownership, deadlines, progress, and project visibility difficult to track. TaskFlow centralizes project work in one interface.

## 3. Target Users
- Students managing academic or internship projects.
- Small development teams.
- Individuals organizing personal projects.
- Team leads who need a quick view of progress.

## 4. Core User Journeys
1. A visitor registers or signs in.
2. The user creates a workspace.
3. The workspace owner creates a project.
4. The owner invites teammates and assigns roles.
5. Members create tasks, set priorities and due dates, and assign owners.
6. Members move tasks across Kanban columns.
7. Members discuss tasks through comments.
8. Users review activity and project progress.

## 5. Functional Requirements

### P0 — Minimum viable capstone
- Register, sign in, sign out, and refresh authentication.
- View and edit own profile.
- Create, view, update, and archive workspaces.
- Create, view, update, and archive projects.
- Create, read, update, and delete tasks.
- Task fields: title, description, status, priority, due date, assignee, position.
- Kanban board with Backlog, To Do, In Progress, Review, and Done columns.
- Move tasks between columns and reorder within a column.
- Search and filter tasks by status, priority, and assignee.
- Responsive dashboard and project board.
- Authorization checks for workspace/project resources.

### P1 — Strong additions
- Invite workspace members.
- Workspace roles: owner, admin, member.
- Project membership and assignment.
- Task comments.
- Activity log for important changes.
- Dashboard summary cards and project progress.
- Pagination and sorting for task lists.

### P2 — Optional enhancements
- Real-time board updates using Socket.IO.
- Notifications.
- File attachments using Multer and Cloudinary.
- Email invitations.
- Dark mode.
- Export project tasks to CSV.

## 6. Roles and Permissions
| Action | Owner | Admin | Member |
|---|---:|---:|---:|
| View workspace | Yes | Yes | Yes |
| Update workspace settings | Yes | Yes | No |
| Invite/remove members | Yes | Yes | No |
| Create projects | Yes | Yes | Yes |
| Update/archive any project | Yes | Yes | Own/assigned scope |
| Create tasks | Yes | Yes | Yes |
| Update task details | Yes | Yes | Assigned/created tasks |
| Delete tasks | Yes | Yes | Own-created tasks, if allowed |

Implement permissions on the server. Hiding a button in React is not authorization.

## 7. Non-functional Requirements
- Responsive layout for mobile, tablet, and desktop.
- Passwords stored only as secure hashes.
- Protected routes and resource-level authorization.
- Validate all incoming request data.
- Consistent API response format and error handling.
- Secrets stored in environment variables.
- Useful loading, empty, success, and error states.
- Accessible labels, keyboard focus, and adequate contrast.
- Basic automated tests for critical workflows.

## 8. Success Criteria
- A user can register, sign in, and create a workspace.
- Workspace members can access only resources they are permitted to access.
- A project can contain tasks and display them on a Kanban board.
- Task creation, editing, deletion, filtering, and movement persist in MongoDB.
- The deployed frontend can communicate with the deployed backend.
- README, architecture, schema, and API documentation are complete.

## 9. Scope Boundaries
Do not attempt to build a full Jira/Trello replacement. Complete P0 first. Treat real-time collaboration, advanced notifications, billing, and complex workflow automation as future enhancements.

## 10. Suggested Demo
1. Register a new account.
2. Create a workspace called “Capstone Team”.
3. Create a project called “Website Launch”.
4. Add a task and assign a priority and due date.
5. Move the task from To Do to In Progress.
6. Open the task, add a comment, and show the updated board.
7. Show dashboard counts and the deployed application.
