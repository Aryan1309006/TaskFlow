# TaskFlow — UI/UX Plan

## 1. Design Direction
Build a clean, modern productivity interface. Prioritize clarity and fast task scanning over decorative effects.

Suggested visual language:
- Neutral background with one primary accent color.
- Consistent spacing and typography.
- Rounded cards and subtle borders.
- Clear status and priority chips.
- Responsive sidebar that becomes a mobile drawer.
- Accessible contrast and visible keyboard focus.

## 2. Application Routes
| Route | Page | Access |
|---|---|---|
| `/` | Landing page | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/dashboard` | Dashboard | Authenticated |
| `/workspaces` | Workspace list | Authenticated |
| `/workspaces/:workspaceId` | Workspace overview | Member |
| `/projects/:projectId` | Project board | Authorized member |
| `/projects/:projectId/list` | Task list | Authorized member |
| `/settings/profile` | Profile settings | Authenticated |
| `/settings/workspace/:workspaceId` | Workspace settings | Owner/admin |

## 3. Global Layout
### Desktop
- Left sidebar: logo, workspace selector, dashboard, projects, settings.
- Top bar: page title/breadcrumbs, search, notifications, user menu.
- Main content: page-specific content.

### Mobile
- Compact top bar with menu button.
- Sidebar becomes a drawer.
- Kanban board scrolls horizontally.
- Task details open in a full-screen sheet or page.

## 4. Page Specifications

### Landing Page
Sections:
- Hero headline and short product description.
- Primary “Get started” action.
- Feature highlights: workspaces, Kanban board, collaboration.
- Simple footer.

### Login / Register
- Email and password fields.
- Name field on registration.
- Client-side validation and server error display.
- Loading state on submit.
- Link between login and registration.

### Dashboard
- Greeting and current workspace context.
- Summary cards: assigned to me, overdue, in progress, completed.
- Recent projects.
- Recently updated tasks.
- Quick-create project/task action.
- Empty state with a clear create-workspace action.

### Workspace List / Overview
- Workspace cards with name, description, member count.
- Create workspace dialog.
- Workspace overview with project cards and member list.
- Workspace settings for owner/admin.

### Project Board
- Project title, description, due date, member avatars.
- Filter bar: search, assignee, priority.
- Columns: Backlog, To Do, In Progress, Review, Done.
- Task cards show title, priority, due date, and assignee.
- “Add task” action in each column.
- Drag-and-drop to move/reorder cards.
- Loading skeleton, no-task empty state, and error retry.

### Task Details
Use a drawer or modal containing:
- Title and description.
- Status and priority selectors.
- Assignee selector.
- Due date picker.
- Labels.
- Comments thread and comment composer.
- Created/updated metadata.
- Save and delete actions with confirmation.

### Profile Settings
- Name, avatar URL, bio.
- Email shown as read-only unless email-change flow is implemented.
- Password change form.

## 5. Component Inventory
### Shared
- `AppSidebar`
- `MobileNavigation`
- `Topbar`
- `Breadcrumbs`
- `Avatar`
- `Button`
- `Input`
- `Textarea`
- `Select`
- `Dialog`
- `DropdownMenu`
- `ConfirmDialog`
- `Toast`
- `Skeleton`
- `EmptyState`
- `ErrorState`
- `LoadingSpinner`

### Dashboard
- `SummaryCard`
- `ProjectCard`
- `RecentTaskList`
- `ActivityFeed`

### Project / Kanban
- `ProjectHeader`
- `BoardToolbar`
- `KanbanBoard`
- `KanbanColumn`
- `TaskCard`
- `TaskForm`
- `TaskDetailsDrawer`
- `TaskFilters`
- `AssigneePicker`
- `PriorityBadge`
- `StatusBadge`
- `CommentList`
- `CommentComposer`

## 6. Interaction Rules
- Show confirmation before destructive actions.
- Optimistically update task movement only if rollback is implemented on API failure.
- Disable submit buttons while requests are pending.
- Preserve form values when server validation fails.
- Provide toast feedback for successful create/update/delete operations.
- Use clear empty states rather than blank screens.
- Keep filter state in URL query parameters where practical.
- Do not use color alone to communicate priority or status; include text labels.

## 7. Kanban Drag-and-Drop
Use dnd-kit:
1. Each column is a droppable container.
2. Each task card is sortable.
3. On drag end, determine destination column and index.
4. Send `PATCH /projects/:projectId/tasks/:taskId/move`.
5. Update cached board data optimistically.
6. Roll back and show an error if the request fails.
7. Re-fetch or reconcile board state after success.

## 8. Frontend State Strategy
| State | Recommended tool |
|---|---|
| Current user/session | AuthContext |
| Workspaces/projects/tasks from API | TanStack Query |
| Form input and validation | React Hook Form + Zod |
| Search/filter/page | URL search params |
| Open modal/drawer | Local React state |
| Drag interaction | dnd-kit state |

## 9. Responsive Breakpoints
Use Tailwind responsive utilities:
- Small: single-column cards, mobile drawer, horizontally scrollable board.
- Medium: two-column dashboard cards where space allows.
- Large: persistent sidebar and full Kanban board.

## 10. Accessibility Checklist
- Every input has a label.
- Buttons have accessible names.
- Dialogs manage focus and support Escape where appropriate.
- Keyboard focus is visible.
- Text and controls have sufficient contrast.
- Status and priority include text, not only color.
- Drag-and-drop has an accessible alternative, such as a status selector.

## 11. UX Acceptance Checklist
- User can navigate all pages without dead links.
- Protected pages redirect unauthenticated users to login.
- Unauthorized users see a useful forbidden state.
- Loading, empty, success, and error states exist.
- Board is usable on mobile.
- Task updates are reflected after refresh.
- Forms explain validation errors near the relevant fields.
