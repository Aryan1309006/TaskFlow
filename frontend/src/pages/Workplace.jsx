import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Code2,
  ChevronRight,
  FolderKanban,
  ListTodo,
  LogOut,
  MailPlus,
  MessageSquareText,
  Palette,
  Rocket,
  Settings,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';

const tabs = ['Overview', 'Projects', 'Members', 'Settings'];
const workspaceIcons = {
  briefcase: Briefcase,
  users: UsersRound,
  rocket: Rocket,
  code: Code2,
  palette: Palette,
  building: Building2,
};

const getActivityPresentation = (activity) => {
  const taskTitle = activity.task?.title ?? activity.metadata?.title;
  const actorName = activity.actor?.name ?? 'A team member';

  switch (activity.action) {
    case 'task.created':
      return {
        icon: ListTodo,
        text: `${actorName} created a task`,
        context: taskTitle,
      };
    case 'task.moved':
      return {
        icon: FolderKanban,
        text: `${actorName} moved a task to ${activity.metadata?.toStatus ?? 'another status'}`,
        context: taskTitle,
      };
    case 'task.updated':
      return {
        icon: ListTodo,
        text: `${actorName} updated a task`,
        context: taskTitle,
      };
    default:
      return {
        icon: MessageSquareText,
        text: `${actorName} updated the project`,
        context: taskTitle,
      };
  }
};

const statItems = (projects, tasks, members) => {
  const completedTasks = tasks.filter((task) => task.status === 'done').length;
  const completion = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  return [
    {
      label: 'Projects',
      value: projects.length,
      change: '+12%',
      icon: FolderKanban,
      color: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    },
    {
      label: 'Tasks',
      value: tasks.length,
      change: '+8%',
      icon: ListTodo,
      color:
        'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
    },
    {
      label: 'Members',
      value: members.length,
      change: '0%',
      icon: Users,
      color:
        'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    },
    {
      label: 'Completion',
      value: `${completion}%`,
      change: '+6%',
      icon: CheckCircle2,
      color:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    },
  ];
};

const ProjectList = ({ projects, tasks, workspaceId }) => (
  <div className="divide-y divide-slate-100 dark:divide-slate-800">
    {projects.map((project) => {
      const projectTasks = tasks.filter((task) => task.project === project._id);
      const doneTasks = projectTasks.filter(
        (task) => task.status === 'done'
      ).length;
      const progress = projectTasks.length
        ? Math.round((doneTasks / projectTasks.length) * 100)
        : 0;

      return (
        <div
          key={project._id}
          className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <FolderKanban size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <Link
                to={`/app/${workspaceId}/projects/${project._id}`}
                className="truncate text-sm font-medium text-slate-800 hover:text-violet-700 dark:text-slate-100 dark:hover:text-violet-300"
              >
                {project.name}
              </Link>
              <span className="shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {progress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${project.name} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <div
                className="h-full rounded-full bg-violet-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

const Workplace = () => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [isLeaving, setIsLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState('');
  const [workspace, setWorkspace] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadWorkplace = async () => {
      try {
        setLoading(true);
        setError('');
        const [wsRes, projRes, memRes] = await Promise.all([
          api.workspaces.get(workspaceId),
          api.projects.listByWorkspace(workspaceId),
          api.workspaces.members(workspaceId),
        ]);
        const ws = wsRes?.data?.workspace || wsRes?.workspace || wsRes?.data;
        const projList =
          projRes?.data?.projects || projRes?.projects || projRes?.data || [];
        const memList =
          memRes?.data?.members || memRes?.members || memRes?.data || [];

        if (!active) return;
        setWorkspace(ws || null);
        setProjects(Array.isArray(projList) ? projList : []);
        setMembers(Array.isArray(memList) ? memList : []);

        if (Array.isArray(projList) && projList.length > 0) {
          const firstProjectId = projList[0]._id || projList[0].id;
          const [taskRes, actRes] = await Promise.allSettled([
            api.tasks.listByProject(firstProjectId, '?limit=50'),
            api.projects.activities(firstProjectId, '?limit=10'),
          ]);
          if (active) {
            if (taskRes.status === 'fulfilled') {
              const tList =
                taskRes.value?.data?.tasks ||
                taskRes.value?.tasks ||
                taskRes.value?.data ||
                [];
              setTasks(Array.isArray(tList) ? tList : []);
            }
            if (actRes.status === 'fulfilled') {
              const aList =
                actRes.value?.data?.activities ||
                actRes.value?.activities ||
                actRes.value?.data ||
                [];
              setActivities(Array.isArray(aList) ? aList : []);
            }
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load workspace.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadWorkplace();
    return () => {
      active = false;
    };
  }, [workspaceId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (error || !workspace) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
          {error || 'Workspace not found.'}
        </div>
      </div>
    );
  }

  const stats = statItems(projects, tasks, members);
  const WorkspaceIcon = workspaceIcons[workspace.icon] || Briefcase;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            to="/app/workspaces"
            className="shrink-0 hover:text-violet-700 dark:hover:text-violet-300"
          >
            Workspaces
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="truncate font-medium text-slate-700 dark:text-slate-200">
            {workspace.name}
          </span>
        </div>
        <Link
          to="/app/workspaces"
          aria-label="Close workspace"
          className="grid size-8 shrink-0 place-items-center rounded-lg transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X size={17} />
        </Link>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`grid size-12 shrink-0 place-items-center rounded-xl ${workspace.iconStyle}`}
          >
            <WorkspaceIcon size={23} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight text-slate-950 dark:text-white">
              {workspace.name}
            </h1>
            <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-400">
              {workspace.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="flex items-center -space-x-2"
            aria-label="Workspace members"
          >
            {members.slice(0, 3).map((membership, index) => {
              const member = membership.user;
              const initials = member.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2);

              return (
                <span
                  key={membership._id}
                  title={member.name}
                  className={`grid size-8 place-items-center rounded-full border-2 border-white text-[10px] font-bold text-white dark:border-slate-950 ${
                    index === 0
                      ? 'bg-violet-600'
                      : index === 1
                        ? 'bg-sky-600'
                        : 'bg-rose-600'
                  }`}
                >
                  {initials}
                </span>
              );
            })}
            {members.length > 3 && (
              <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-semibold text-slate-700 dark:border-slate-950 dark:bg-slate-800 dark:text-slate-200">
                +{members.length - 3}
              </span>
            )}
          </div>
          <Link
            to={`/app/${workspaceId}/team`}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-xs font-semibold text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 sm:text-sm"
          >
            <MailPlus size={16} aria-hidden="true" />
            Invite Members
          </Link>
        </div>
      </header>

      <nav
        aria-label="Workspace sections"
        className="flex gap-5 overflow-x-auto border-b border-slate-200 dark:border-slate-800"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-current={activeTab === tab ? 'page' : undefined}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 border-b-2 px-1 py-3 text-xs font-semibold transition sm:text-sm ${
              activeTab === tab
                ? 'border-violet-600 text-violet-700 dark:text-violet-300'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {activeTab === 'Overview' && (
        <>
          <section
            aria-label="Workspace statistics"
            className="grid grid-cols-2 gap-3 py-5 lg:grid-cols-4"
          >
            {stats.map(({ label, value, change, icon: Icon, color }) => (
              <article
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`grid size-8 place-items-center rounded-lg ${color}`}
                  >
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {change}
                  </span>
                </div>
                <p className="mt-3 text-xl font-bold text-slate-950 dark:text-white">
                  {value}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {label}
                </p>
              </article>
            ))}
          </section>

          <div className="grid gap-4 pb-8 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Recent Activity
                </h2>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {activities.map((activity) => {
                  const {
                    icon: Icon,
                    text,
                    context,
                  } = getActivityPresentation(activity);

                  return (
                    <li
                      key={activity._id}
                      className="flex items-start gap-3 py-3"
                    >
                      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium leading-5 text-slate-800 dark:text-slate-200">
                          {text}
                          {context && (
                            <span className="text-slate-500 dark:text-slate-400">
                              {' '}
                              · {context}
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {new Date(activity.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Workspace Projects
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('Projects')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 dark:text-violet-300"
                >
                  View all
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
              <ProjectList
                projects={projects}
                tasks={tasks}
                workspaceId={workspaceId}
              />
            </section>
          </div>
        </>
      )}

      {activeTab === 'Projects' && (
        <section className="my-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-5 text-base font-bold text-slate-900 dark:text-slate-100">
            Workspace Projects
          </h2>
          <ProjectList
            projects={projects}
            tasks={tasks}
            workspaceId={workspaceId}
          />
        </section>
      )}

      {activeTab === 'Members' && (
        <section className="my-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Workspace Members
            </h2>
            <Link
              to={`/app/${workspaceId}/team`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 dark:text-violet-300"
            >
              Invite members
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((membership) => {
              const member = membership.user;
              const initials = member.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2);

              return (
                <li
                  key={membership._id}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                    {initials}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {member.name}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      {membership.role}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {activeTab === 'Settings' && (
        <section className="my-5 max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Settings size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-slate-100">
                Workspace settings
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Manage details for {workspace.name}.
              </p>
            </div>
          </div>
          <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-sm dark:border-slate-800 sm:grid-cols-2">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Name</dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                {workspace.name}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">
                Description
              </dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                {workspace.description}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              Danger zone
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Leave this workspace. You will lose access to its projects and
              tasks unless re-invited.
            </p>
            {leaveError && (
              <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                {leaveError}
              </p>
            )}
            <button
              type="button"
              disabled={isLeaving}
              onClick={async () => {
                if (
                  !window.confirm(
                    `Are you sure you want to leave "${workspace.name}"?`
                  )
                ) {
                  return;
                }
                setLeaveError('');
                setIsLeaving(true);
                try {
                  await api.workspaces.leave(workspaceId);
                  navigate('/app/workspaces');
                } catch (err) {
                  setLeaveError(
                    err?.message || 'Could not leave this workspace.'
                  );
                } finally {
                  setIsLeaving(false);
                }
              }}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
            >
              <LogOut size={14} aria-hidden="true" />
              {isLeaving ? 'Leaving...' : 'Leave workspace'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Workplace;
