const workspaceId = '66b1a2c3d4e5f67890123450';
const ownerId = '66b1a2c3d4e5f67890123451';

const users = [
  {
    _id: ownerId,
    name: 'Jordan Davis',
    email: 'jordan.davis@example.com',
    avatar: '',
  },
  {
    _id: '66b1a2c3d4e5f67890123452',
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    avatar: '',
  },
  {
    _id: '66b1a2c3d4e5f67890123453',
    name: 'Sarah Kim',
    email: 'sarah.kim@example.com',
    avatar: '',
  },
  {
    _id: '66b1a2c3d4e5f67890123454',
    name: 'Mike Patel',
    email: 'mike.patel@example.com',
    avatar: '',
  },
];

const projects = [
  {
    _id: '66b1a2c3d4e5f67890123501',
    name: 'TaskFlow Website',
    description: 'Build and launch the TaskFlow product website.',
    workspace: workspaceId,
    owner: ownerId,
    status: 'active',
    dueDate: '2026-12-28T00:00:00.000Z',
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-12-12T10:15:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123502',
    name: 'API Development',
    description: 'Deliver the workspace and task management API.',
    workspace: workspaceId,
    owner: ownerId,
    status: 'active',
    dueDate: '2027-01-10T00:00:00.000Z',
    createdAt: '2026-11-05T09:00:00.000Z',
    updatedAt: '2026-12-11T14:30:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123503',
    name: 'Mobile Experience',
    description: 'Improve the responsive experience for mobile users.',
    workspace: workspaceId,
    owner: ownerId,
    status: 'planning',
    dueDate: '2027-01-20T00:00:00.000Z',
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-10T11:00:00.000Z',
  },
];

const tasks = [
  {
    _id: '66b1a2c3d4e5f67890123601',
    title: 'Implement authentication',
    description: 'Complete sign-in and account registration flows.',
    workspace: workspaceId,
    project: projects[0]._id,
    assignee: users[1],
    reporter: users[0],
    status: 'todo',
    priority: 'high',
    labels: ['auth', 'frontend'],
    position: 0,
    dueDate: '2026-12-18T00:00:00.000Z',
    completedAt: null,
    attachments: [],
    createdAt: '2026-12-02T09:00:00.000Z',
    updatedAt: '2026-12-08T12:00:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123602',
    title: 'Design dashboard',
    description: 'Finalize the overview page layout and components.',
    workspace: workspaceId,
    project: projects[0]._id,
    assignee: users[2],
    reporter: users[0],
    status: 'in-progress',
    priority: 'medium',
    labels: ['design'],
    position: 0,
    dueDate: '2026-12-20T00:00:00.000Z',
    completedAt: null,
    attachments: [],
    createdAt: '2026-12-03T10:00:00.000Z',
    updatedAt: '2026-12-11T15:00:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123603',
    title: 'Add task filtering API',
    description: 'Support status, priority, assignee, and search filters.',
    workspace: workspaceId,
    project: projects[1]._id,
    assignee: users[3],
    reporter: users[0],
    status: 'in-review',
    priority: 'urgent',
    labels: ['api', 'tasks'],
    position: 0,
    dueDate: '2026-12-15T00:00:00.000Z',
    completedAt: null,
    attachments: [],
    createdAt: '2026-12-04T08:30:00.000Z',
    updatedAt: '2026-12-12T09:15:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123604',
    title: 'Create workspace settings',
    description: 'Allow workspace admins to update workspace details.',
    workspace: workspaceId,
    project: projects[1]._id,
    assignee: users[1],
    reporter: users[0],
    status: 'done',
    priority: 'low',
    labels: ['workspace'],
    position: 0,
    dueDate: '2026-12-10T00:00:00.000Z',
    completedAt: '2026-12-09T16:00:00.000Z',
    attachments: [],
    createdAt: '2026-12-01T08:30:00.000Z',
    updatedAt: '2026-12-09T16:00:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123605',
    title: 'Review mobile navigation',
    description: 'Check navigation behavior on small screens.',
    workspace: workspaceId,
    project: projects[2]._id,
    assignee: null,
    reporter: users[2],
    status: 'todo',
    priority: 'medium',
    labels: ['mobile', 'ux'],
    position: 1,
    dueDate: null,
    completedAt: null,
    attachments: [],
    createdAt: '2026-12-07T13:00:00.000Z',
    updatedAt: '2026-12-07T13:00:00.000Z',
  },
];

const members = users.map((user, index) => ({
  _id: `66b1a2c3d4e5f6789012370${index + 1}`,
  workspace: workspaceId,
  user,
  role: index === 0 ? 'admin' : index === 1 ? 'manager' : 'member',
  joinedAt: `2026-11-0${index + 1}T09:00:00.000Z`,
  createdAt: `2026-11-0${index + 1}T09:00:00.000Z`,
  updatedAt: `2026-11-0${index + 1}T09:00:00.000Z`,
}));

const activities = [
  {
    _id: '66b1a2c3d4e5f67890123801',
    workspace: workspaceId,
    project: projects[1]._id,
    task: tasks[2],
    actor: users[3],
    action: 'task.moved',
    metadata: {
      fromStatus: 'in-progress',
      toStatus: 'in-review',
      position: 0,
    },
    createdAt: '2026-12-12T09:15:00.000Z',
    updatedAt: '2026-12-12T09:15:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123802',
    workspace: workspaceId,
    project: projects[0]._id,
    task: tasks[1],
    actor: users[2],
    action: 'task.updated',
    metadata: { fields: ['description', 'dueDate'] },
    createdAt: '2026-12-12T08:45:00.000Z',
    updatedAt: '2026-12-12T08:45:00.000Z',
  },
  {
    _id: '66b1a2c3d4e5f67890123803',
    workspace: workspaceId,
    project: projects[1]._id,
    task: tasks[3],
    actor: users[1],
    action: 'task.created',
    metadata: { title: tasks[3].title },
    createdAt: '2026-12-11T16:00:00.000Z',
    updatedAt: '2026-12-11T16:00:00.000Z',
  },
];

const PROJECT_STORAGE_KEY = 'taskflow-demo-projects';
const TASK_STORAGE_KEY = 'taskflow-demo-tasks';

export const getMockProjects = () => {
  const savedProjects = window.localStorage.getItem(PROJECT_STORAGE_KEY);
  return savedProjects ? [...projects, ...JSON.parse(savedProjects)] : projects;
};

export const saveMockProject = (project) => {
  const savedProjects = window.localStorage.getItem(PROJECT_STORAGE_KEY);
  const storedProjects = savedProjects ? JSON.parse(savedProjects) : [];
  window.localStorage.setItem(
    PROJECT_STORAGE_KEY,
    JSON.stringify([...storedProjects, project])
  );
};

export const getMockTasks = () => {
  const savedTasks = window.localStorage.getItem(TASK_STORAGE_KEY);
  return savedTasks ? [...tasks, ...JSON.parse(savedTasks)] : tasks;
};

export const saveMockTask = (task) => {
  const savedTasks = window.localStorage.getItem(TASK_STORAGE_KEY);
  const storedTasks = savedTasks ? JSON.parse(savedTasks) : [];
  window.localStorage.setItem(
    TASK_STORAGE_KEY,
    JSON.stringify([...storedTasks, task])
  );
};

export const workplaceMockData = {
  workspace: {
    _id: workspaceId,
    name: 'Development Team',
    description: 'Build amazing things together.',
    icon: 'code',
    color: '#6D4AFF',
    visibility: 'private',
    status: 'active',
    owner: ownerId,
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-12-12T10:15:00.000Z',
  },
  members,
  projects,
  tasks,
  activities,
};
