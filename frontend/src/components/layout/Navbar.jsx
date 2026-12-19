import { Bell, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ThemeToggle';

const Navbar = ({ theme, onToggleTheme }) => {
  const { user } = useAuth();
  const displayName = user?.name || user?.email || 'Account';
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 transition-colors sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="relative w-full max-w-md">
        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          placeholder="Search tasks, projects..."
          aria-label="Search tasks and projects"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-indigo-900"
        />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <button
          type="button"
          aria-label="Notifications"
          className="grid size-10 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Bell size={19} />
        </button>
        <div className="hidden h-8 border-l border-slate-200 sm:block dark:border-slate-700" />
        <div
          title={displayName}
          aria-label={displayName}
          className="grid size-9 place-items-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700"
        >
          {initials || 'U'}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
