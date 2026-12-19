import { Link, Outlet } from 'react-router-dom';
import Footer from '../Footer';
import { useWorkspace } from '../../context/WorkspaceContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const WorkspaceLayout = ({ theme, onToggleTheme }) => {
  const { activeWorkspaceError } = useWorkspace();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-200">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <Navbar theme={theme} onToggleTheme={onToggleTheme} />

        {activeWorkspaceError && (
          <div
            role="alert"
            className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200 sm:px-6 lg:px-8"
          >
            {activeWorkspaceError}{' '}
            <Link to="/app/workspaces" className="font-semibold underline">
              Choose a workspace
            </Link>
          </div>
        )}

        <section className="flex-1">
          <Outlet />
        </section>
        <Footer />
      </main>
    </div>
  );
};

export default WorkspaceLayout;
