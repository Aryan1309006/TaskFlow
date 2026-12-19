import { useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  Building2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  User,
  Users,
  Bell,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from '../../assets/logo/task-flow-light.svg';
import logoDark from '../../assets/logo/task-flow-dark.svg';
import { useAuth } from '../../context/AuthContext';

const navigation = [
  { label: 'Dashboard', to: '/app', icon: LayoutDashboard, end: true },
  { label: 'Workspaces', to: '/app/workspaces', icon: Building2 },
  { label: 'Projects', to: '/app/projects', icon: FolderKanban },
  { label: 'My tasks', to: '/app/tasks', icon: CheckSquare },
  { label: 'Team', to: '/app/team', icon: Users },
  { label: 'Notification', to: '/app/notifications', icon: Bell },
];
const profileOptions = [
  { label: 'Profile', icon: User, to: '/app/profile' },
  { label: 'Settings', icon: Settings, to: '/app/settings' },
  { label: 'Sign out', icon: LogOut, action: 'logout' },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const displayName = user?.name || user?.email || 'Account';
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setLogoutError('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 self-start flex-col overflow-y-auto border-r border-slate-200 bg-white transition-colors md:flex dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6 dark:border-slate-800">
        <img className="dark:hidden" src={logo} alt="Task folw" />
        <img className="hidden dark:flex" src={logoDark} alt="Task Flow" />
      </div>

      <div className="p-4">
        <Link
          to="/app/workspaces/new"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create workspace
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="relative border-t border-slate-200 p-4 dark:border-slate-800">
        {isProfileMenuOpen && (
          <div
            id="sidebar-profile-menu"
            role="group"
            aria-label="Profile options"
            className="absolute bottom-full left-4 right-4 mb-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
          >
            {logoutError && (
              <p
                role="alert"
                className="mb-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
              >
                {logoutError}
              </p>
            )}
            {profileOptions.map(({ label, icon: Icon, to, action }) =>
              action === 'logout' ? (
                <button
                  key={label}
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60 dark:text-rose-300 dark:hover:bg-rose-950/50"
                >
                  <Icon size={17} />
                  {isSigningOut ? 'Signing out...' : label}
                </button>
              ) : (
                <Link
                  key={label}
                  to={to}
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Icon size={17} />
                  {label}
                </Link>
              )
            )}
          </div>
        )}
        <button
          type="button"
          aria-expanded={isProfileMenuOpen}
          aria-controls="sidebar-profile-menu"
          onClick={() => {
            setLogoutError('');
            setIsProfileMenuOpen((isOpen) => !isOpen);
          }}
          className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-violet-600 dark:hover:bg-slate-800"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
            {initials || 'U'}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {displayName}
            </span>
            <span className="block truncate text-xs text-slate-500">
              {user?.email || 'Signed in'}
            </span>
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={`shrink-0 text-slate-500 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
