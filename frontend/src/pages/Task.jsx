import { useState } from 'react';
import { ChevronDown, Plus, Search, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import BoardTab from '../components/workplace/task/BoardTab';
import ListTab from '../components/workplace/task/ListTab';
import TimelineTab from '../components/workplace/task/TimelineTab';
import FilesTab from '../components/workplace/task/FilesTab';
import SettingsTab from '../components/workplace/task/SettingsTab';

const demoTasks = [
  {
    id: '1',
    title: 'Implement authentication',
    status: 'todo',
    assignee: 'Alex',
    color: 'violet',
  },
  {
    id: '2',
    title: 'Design review',
    status: 'todo',
    assignee: 'Designe request',
    color: 'amber',
  },
  {
    id: '3',
    title: 'Design dashboard',
    status: 'in-progress',
    assignee: 'Sarah',
    color: 'rose',
  },
  {
    id: '4',
    title: 'Mobile responsive',
    status: 'in-progress',
    assignee: 'Unstified',
    color: 'violet',
  },
  {
    id: '5',
    title: 'Fix API',
    status: 'in-progress',
    assignee: 'Mike',
    color: 'emerald',
  },
  {
    id: '6',
    title: 'Update documentation',
    status: 'in-review',
    assignee: 'Jordan Davis',
    color: 'blue',
  },
  {
    id: '7',
    title: 'Final testing',
    status: 'done',
    assignee: 'QA team',
    color: 'emerald',
  },
];

const tabs = [
  { id: 'board', label: 'Board' },
  { id: 'list', label: 'List' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'files', label: 'Files' },
  { id: 'settings', label: 'Settings' },
];

function Task({
  tasks = demoTasks,
  workspace,
  project,
  pageTitle,
  onTaskCreate,
  onTaskMove,
  onTaskDelete,
}) {
  const [activeTab, setActiveTab] = useState('board');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const title = pageTitle ?? project?.name ?? 'TaskFlow Website';
  const workspaceId = workspace?._id || workspace?.id;

  const handleTaskCreate = (options = {}) => {
    if (onTaskCreate) {
      onTaskCreate(options);
      return;
    }

    const projectBoardPath =
      workspaceId && project
        ? `/app/${workspaceId}/projects/${project._id}`
        : '/app/tasks';

    navigate(
      project && workspaceId
        ? `${projectBoardPath}/tasks/new`
        : '/app/tasks/new',
      {
        state: {
          ...options,
          projectId: project?._id,
          returnTo: projectBoardPath,
        },
      }
    );
  };

  const filteredTasks = tasks.filter((task) =>
    `${task.title ?? ''} ${task.assignee?.name ?? task.assignee ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const tabProps = {
    tasks: filteredTasks,
    workspace,
    project,
    onTaskCreate: handleTaskCreate,
    onTaskMove,
    onTaskDelete,
  };

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        {workspaceId ? (
          <Link
            to={`/app/${workspaceId}`}
            className="hover:text-violet-700 dark:hover:text-violet-300"
          >
            {workspace.name}
          </Link>
        ) : (
          <span>
            {workspace ? workspace.name : pageTitle ? 'Workspace' : 'Projects'}
          </span>
        )}
        <span>/</span>
        <span className="font-medium text-slate-700 dark:text-slate-200">
          {title}
        </span>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="text-xl font-bold text-slate-950 dark:text-white">
          {title}
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Search tasks"
            onClick={() => document.getElementById('task-search')?.focus()}
            className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <Search size={17} />
          </button>

          <div className="hidden items-center -space-x-2 sm:flex">
            <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-violet-100 text-[10px] font-bold text-violet-700 dark:border-slate-950 dark:bg-violet-950 dark:text-violet-300">
              JP
            </span>
            <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-emerald-100 text-[10px] font-bold text-emerald-700 dark:border-slate-950 dark:bg-emerald-950 dark:text-emerald-300">
              SS
            </span>
          </div>

          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <UserPlus size={16} />
            <span className="hidden sm:inline">Invite</span>
            <ChevronDown size={14} />
          </button>

          <button
            type="button"
            onClick={() => handleTaskCreate({ status: 'todo' })}
            className="flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </header>

      <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800">
        <nav
          className="flex min-w-0 items-center gap-1 overflow-x-auto"
          aria-label="Task views"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-700 dark:text-violet-300'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <label className="relative hidden sm:block">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="task-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search"
            className="h-9 w-48 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-violet-400 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
      </div>

      <div className="py-5">
        {activeTab === 'board' && <BoardTab {...tabProps} />}
        {activeTab === 'list' && <ListTab {...tabProps} />}
        {activeTab === 'timeline' && <TimelineTab {...tabProps} />}
        {activeTab === 'files' && <FilesTab {...tabProps} />}
        {activeTab === 'settings' && <SettingsTab {...tabProps} />}
      </div>
    </div>
  );
}

export default Task;
