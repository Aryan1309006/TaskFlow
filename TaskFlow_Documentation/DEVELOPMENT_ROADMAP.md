# TaskFlow — Development Roadmap

## 1. Delivery Goal
Complete a working, deployed MERN capstone in four weeks. Build the smallest end-to-end workflow first, then add collaboration and polish.

## 2. Priority Levels
- **P0:** authentication, workspaces, projects, tasks, Kanban, deployment.
- **P1:** roles, members, comments, search, analytics, testing improvements.
- **P2:** real-time updates, notifications, file uploads, email invitations.

Do not begin P2 until the P0 workflow works from browser to database.

## 3. Daily Milestones

### Week 1 — Planning and Backend Foundation
| Day | Work | Deliverable |
|---|---|---|
| 1 | Finalize requirements, user flows, Git repo, folder structure | Project skeleton and docs |
| 2 | Create Express app, environment config, MongoDB connection, health route | API starts and connects |
| 3 | User model, registration, password hashing, validation | Register API |
| 4 | Login, access JWT, refresh-cookie flow, logout, auth middleware | Auth APIs |
| 5 | Workspace and membership models, create/list workspace | Workspace APIs |
| 6 | Workspace access middleware, update/archive workspace | Protected workspace CRUD |
| 7 | Test APIs, fix errors, document setup | Stable backend foundation |

### Week 2 — Projects and Tasks
| Day | Work | Deliverable |
|---|---|---|
| 8 | Project model and workspace-scoped CRUD | Project APIs |
| 9 | Task model, validation, task CRUD | Task APIs |
| 10 | Board endpoint grouped by status | Kanban data |
| 11 | Task move/reorder service | Move API |
| 12 | Filtering, sorting, pagination | List query support |
| 13 | API tests and authorization checks | Tested core endpoints |
| 14 | Backend review and API documentation update | Backend P0 complete |

### Week 3 — Frontend and Integration
| Day | Work | Deliverable |
|---|---|---|
| 15 | Vite, Tailwind, routing, shared layout | Frontend shell |
| 16 | Login/register pages and auth integration | Working sign-in |
| 17 | Dashboard and workspace pages | Workspace UI |
| 18 | Project list and project details | Project UI |
| 19 | Kanban columns and task cards | Static board UI |
| 20 | Connect task APIs and task form/drawer | CRUD through UI |
| 21 | Drag/drop, filters, loading/error/empty states | Integrated board |

### Week 4 — Capstone, Testing and Deployment
| Day | Work | Deliverable |
|---|---|---|
| 22 | Comments and member management (P1) | Collaboration basics |
| 23 | Dashboard metrics and activity feed (P1) | Project overview |
| 24 | Responsive design and accessibility pass | Mobile-ready UI |
| 25 | Backend/frontend integration tests and bug fixes | Stable release candidate |
| 26 | Deploy API to Render and database to Atlas | Live backend |
| 27 | Deploy frontend to Vercel, configure CORS/env vars | Live application |
| 28 | Final QA, README, screenshots, demo script, submission | Submission-ready capstone |

Adjust the schedule to the actual internship deadline. If time is limited, reduce P1 scope rather than leaving P0 incomplete.

## 4. Definition of Done
A feature is complete when:
- Request validation exists.
- Authentication and authorization are correct.
- Success and error responses are handled.
- UI has loading, empty, and error states.
- Data persists after refresh.
- Critical behavior has been tested.
- No secrets or debug logs are committed.

## 5. Git Workflow
Suggested branches:
- `main`: stable deployable version.
- `develop`: integration branch, optional for solo work.
- `feature/auth`
- `feature/workspaces`
- `feature/projects`
- `feature/tasks-board`
- `feature/frontend-dashboard`

Commit examples:
```text
feat(auth): add registration and login
feat(workspaces): add workspace CRUD
feat(tasks): implement task movement
fix(api): validate project membership
docs: add database schema
```

Commit small, working changes. Push regularly.

## 6. Testing Checklist

### Authentication
- Valid registration succeeds.
- Duplicate email is rejected.
- Wrong password is rejected.
- Protected route rejects missing/invalid token.
- Logout clears refresh cookie.

### Authorization
- User A cannot read User B's private workspace.
- Non-admin cannot change workspace roles.
- A task cannot be accessed through an unrelated project.
- Assignee must be an eligible project/workspace member.

### Tasks
- Create, update, and delete work.
- Invalid status/priority is rejected.
- Moving a task changes its column.
- Filters and pagination return expected results.
- Changes remain after page refresh.

### Deployment
- Frontend loads on production URL.
- API health endpoint responds.
- Frontend can authenticate against API.
- Cookies work with production domain settings.
- MongoDB Atlas connection works.
- No production secrets are exposed in frontend bundles.

## 7. Suggested Tools
- API development: Postman or Thunder Client.
- Version control: Git and GitHub.
- Frontend: React DevTools.
- Database: MongoDB Compass and Atlas.
- Testing: Vitest, React Testing Library, Supertest.
- Deployment: Vercel, Render, MongoDB Atlas.

## 8. Final Submission Checklist
- Live frontend URL.
- Backend API URL and health endpoint.
- GitHub repository with clean commit history.
- README with setup instructions and feature list.
- Screenshots of dashboard, board, and task details.
- API documentation.
- Database schema.
- Architecture diagram.
- Short demo video or presentation.
- Known limitations and future enhancements.

## 9. Scope Cut Plan
If behind schedule:
1. Keep authentication, workspace, project, task CRUD, Kanban, and deployment.
2. Simplify invitations to manually adding existing users.
3. Defer notifications, email, uploads, Socket.IO, and advanced analytics.
4. Use a straightforward responsive layout rather than extensive animations.
5. Prioritize reliable authorization and persistence over extra features.
