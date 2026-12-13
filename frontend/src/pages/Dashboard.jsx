import { useEffect, useState } from 'react';
import {
  Building2,
  CircleCheck,
  FolderKanban,
  ListTodo,
  Percent,
} from 'lucide-react';
import { api } from '../services/api';
import DashboardDataCard from '../components/workplace/Dashboard/DashboardDataCard';
import UpcomingDeadlines from '../components/workplace/Dashboard/UpcomingDeadlines';
import CurrentActivity from '../components/workplace/Dashboard/CurrentActivity';

const formatRelativeTime = (timestamp) => {
  const minutesAgo = Math.max(
    0,
    Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000)
  );

  if (minutesAgo < 1) return 'just now';
  if (minutesAgo < 60) return `${minutesAgo} min ago`;
  const hoursAgo = Math.floor(minutesAgo / 60);
  if (hoursAgo < 24) return `${hoursAgo} hr ago`;
  const daysAgo = Math.floor(hoursAgo / 24);
  return `${daysAgo} day${daysAgo === 1 ? '' : 's'} ago`;
};

const getActivityTitle = (activity) => {
  switch (activity.action) {
    case 'task.created':
      return 'Task created';
    case 'task.updated':
      return 'Task updated';
    case 'task.moved':
      return 'Task status changed';
    case 'task.assignee_updated':
      return 'Task assignment changed';
    case 'task.deleted':
      return 'Task deleted';
    default:
      return 'Workspace activity';
  }
};

const Dashboard = () => {
  const [workspacesList, setWorkspacesList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [wsRes, tasksRes] = await Promise.all([
          api.workspaces.list(),
          api.tasks.mine('?limit=50'),
        ]);
        if (!active) return;
        const wsList = Array.isArray(wsRes?.data) ? wsRes.data : [];
        setWorkspacesList(wsList);
        const myTasks = tasksRes?.data?.tasks || [];
        setTasks(myTasks);

        if (wsList.length > 0) {
          const projRes = await api.projects.listByWorkspace(wsList[0]._id);
          if (!active) return;
          const projList = Array.isArray(projRes?.data) ? projRes.data : [];
          setProjects(projList);
          if (projList.length > 0) {
            const actRes = await api.projects.activities(
              projList[0]._id,
              '?limit=10'
            );
            if (!active) return;
            setActivities(actRes?.data?.activities || []);
          }
        }
      } catch {
        // Keep empty state if unauthenticated or offline
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const completedTasks = tasks.filter((task) => task.status === 'done').length;
  const completionRate = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;
  const projectNames = new Map(
    projects.map((project) => [project._id, project.name])
  );
  const firstWorkspace = workspacesList[0];
  const projectsPath = firstWorkspace
    ? `/workspace/${firstWorkspace._id}/projects`
    : '/workspace/workspaces';

  const dashboardLinks = [
    {
      title: 'Workspaces',
      number: workspacesList.length,
      to: '/workspace/workspaces',
      icon: Building2,
    },
    {
      title: 'Projects',
      number: projects.length,
      to: projectsPath,
      icon: FolderKanban,
    },
    {
      title: 'Tasks',
      number: tasks.length,
      to: '/workspace/tasks',
      icon: ListTodo,
    },
    {
      title: 'Completion',
      number: completionRate,
      to: projectsPath,
      icon: Percent,
    },
  ];

  const recentActivity = activities.map((activity) => ({
    id: activity._id,
    title: getActivityTitle(activity),
    detail:
      activity.task?.title ??
      activity.metadata?.title ??
      'A task in your workspace',
    person: activity.actor?.name ?? 'A team member',
    time: formatRelativeTime(activity.createdAt),
    icon: activity.action === 'task.moved' ? CircleCheck : ListTodo,
  }));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingDeadlines = tasks
    .filter(
      (task) =>
        task.status !== 'done' &&
        task.dueDate &&
        new Date(task.dueDate) >= today
    )
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5)
    .map((task) => ({
      id: task._id,
      title: task.title,
      project: projectNames.get(task.project) ?? 'Project',
      dueDate: task.dueDate,
      priority: task.priority,
    }));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 pb-10">
      <header className="relative mx-4 mt-8 overflow-hidden border-none bg-gradient-to-r from-white via-violet-50 to-purple-100 px-6 py-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950 sm:mx-8">
        {/* Decorative chart */}
        <svg
          className="pointer-events-none absolute -bottom-2 right-0 h-full w-1/2 opacity-80"
          viewBox="0 0 400 150"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M0 130 L55 90 L90 105 L140 65 L175 85 L225 40 L270 60 L315 20 L350 40 L400 0 L400 150 L0 150 Z"
            fill="url(#chartFill)"
          />

          <path
            d="M0 130 L55 90 L90 105 L140 65 L175 85 L225 40 L270 60 L315 20 L350 40 L400 0"
            stroke="#a78bfa"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Header content */}
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            Workspace
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Welcome back. Pick up where your team’s work happens.
          </p>
        </div>
      </header>

      <section className="px-4 sm:px-8" aria-labelledby="dashboard-shortcuts">
        <h2
          id="dashboard-shortcuts"
          className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          Quick access
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dashboardLinks.map(({ title, number, to, icon: Icon }) => (
            <DashboardDataCard
              key={title}
              title={title}
              number={number}
              to={to}
              icon={Icon}
            />
          ))}
        </div>
      </section>

      <section
        className="grid gap-4 px-4 sm:px-8 lg:grid-cols-2"
        aria-label="Workspace updates"
      >
        <UpcomingDeadlines deadlines={upcomingDeadlines} />
        <CurrentActivity activities={recentActivity} />
      </section>
    </div>
  );
};

export default Dashboard;
