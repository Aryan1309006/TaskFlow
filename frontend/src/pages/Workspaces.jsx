import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Briefcase,
  Code2,
  LayoutGrid,
  Megaphone,
  Palette,
  Rocket,
  TableProperties,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const workspaces = [
  {
    id: 'personal',
    name: 'Personal Workspace',
    description: 'Just for you',
    projects: 3,
    members: 5,
    icon: Briefcase,
    iconStyle: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  },
  {
    id: 'development',
    name: 'Development Team',
    description: 'Build amazing things',
    projects: 5,
    members: 8,
    icon: Code2,
    iconStyle:
      'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  },
  {
    id: 'marketing',
    name: 'Marketing Team',
    description: 'Grow our brand',
    projects: 2,
    members: 4,
    icon: Megaphone,
    iconStyle:
      'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  },
  {
    id: 'design',
    name: 'Design Team',
    description: 'Create beautiful UI',
    projects: 4,
    members: 6,
    icon: Palette,
    iconStyle: 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
  },
  {
    id: 'product',
    name: 'Product Team',
    description: 'Ship great features',
    projects: 3,
    members: 7,
    icon: Rocket,
    iconStyle: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  },
  {
    id: 'sales',
    name: 'Sales Team',
    description: 'Close more deals',
    projects: 2,
    members: 5,
    icon: BarChart3,
    iconStyle:
      'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  },
];

const Workspaces = () => {
  const [view, setView] = useState('blocks');

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            My Workspaces
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage your workspaces and teams
          </p>
        </div>
        <Link
          to="/workspace/workspaces/new"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
        >
          Create workspace
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </header>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {workspaces.length} workspaces
        </p>
        <div
          role="group"
          aria-label="Workspace display mode"
          className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
        >
          <button
            type="button"
            aria-pressed={view === 'blocks'}
            onClick={() => setView('blocks')}
            className={`inline-flex h-8 items-center gap-2 rounded-md px-3 text-sm font-medium transition ${
              view === 'blocks'
                ? 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <LayoutGrid size={16} aria-hidden="true" />
            Blocks
          </button>
          <button
            type="button"
            aria-pressed={view === 'columns'}
            onClick={() => setView('columns')}
            className={`inline-flex h-8 items-center gap-2 rounded-md px-3 text-sm font-medium transition ${
              view === 'columns'
                ? 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <TableProperties size={16} aria-hidden="true" />
            Columns
          </button>
        </div>
      </div>

      {view === 'blocks' ? (
        <section
          aria-label="Workspaces in block view"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {workspaces.map(({ icon: Icon, ...workspace }) => (
            <article
              key={workspace.id}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-800"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-xl ${workspace.iconStyle}`}
                >
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {workspace.name}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {workspace.description}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                {workspace.projects} projects
                <span aria-hidden="true"> · </span>
                {workspace.members} members
              </p>
              <Link
                to={`/workspace/${workspace.id}`}
                aria-label={`Open ${workspace.name}`}
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-violet-700 transition hover:text-violet-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:text-violet-300 dark:hover:text-violet-200"
              >
                Open
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-150 text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Workspace
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Projects
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Members
                </th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {workspaces.map(({ icon: Icon, ...workspace }) => (
                <tr
                  key={workspace.id}
                  className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <th scope="row" className="px-5 py-4 font-normal">
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-xl ${workspace.iconStyle}`}
                      >
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                          {workspace.name}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {workspace.description}
                        </p>
                      </div>
                    </div>
                  </th>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {workspace.projects}
                  </td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {workspace.members}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      to={`/workspace/${workspace.id}`}
                      aria-label={`Open ${workspace.name}`}
                      className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:text-violet-900 dark:text-violet-300 dark:hover:text-violet-200"
                    >
                      Open
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Workspaces;
