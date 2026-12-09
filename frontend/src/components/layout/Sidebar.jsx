import {
  CheckSquare,
  FolderKanban,
  Home,
  Plus,
  Settings,
  Users,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigation = [
  { label: "Overview", to: "/workspace/overview", icon: Home },
  { label: "My tasks", to: "/workspace/tasks", icon: CheckSquare },
  { label: "Projects", to: "/workspace/projects", icon: FolderKanban },
  { label: "Team", to: "/workspace/team", icon: Users },
  { label: "Settings", to: "/workspace/settings", icon: Settings },
];

const Sidebar = () => (
  <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-colors md:flex dark:border-slate-800 dark:bg-slate-900">
    <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6 dark:border-slate-800">
      <div className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
        T
      </div>
      <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        TaskFlow
      </span>
    </div>

    <div className="p-4">
      <button
        type="button"
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
      >
        <Plus size={18} />
        Create new
      </button>
    </div>

    <nav className="flex-1 space-y-1 px-3 py-2">
      {navigation.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>

    <div className="border-t border-slate-200 p-4 dark:border-slate-800">
      <div className="flex items-center gap-3 rounded-lg p-2">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
          JD
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
            Jordan Davis
          </p>
          <p className="truncate text-xs text-slate-500">Workspace member</p>
        </div>
      </div>
    </div>
  </aside>
);

export default Sidebar;
