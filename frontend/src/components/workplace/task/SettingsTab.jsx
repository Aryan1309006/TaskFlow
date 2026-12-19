import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';

function SettingsTab({ tasks = [], workspace, project }) {
  const navigate = useNavigate();
  const [isLeaving, setIsLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState('');

  const handleLeaveProject = async () => {
    if (!project?._id) return;
    if (
      !window.confirm(
        `Are you sure you want to leave "${project.name ?? 'this project'}"?`
      )
    ) {
      return;
    }

    setLeaveError('');
    setIsLeaving(true);
    try {
      await api.projects.leave(project._id);
      const workspaceId = workspace?._id || workspace?.id;
      navigate(workspaceId ? `/app/${workspaceId}` : '/app/projects');
    } catch (err) {
      setLeaveError(err?.message || 'Could not leave this project.');
    } finally {
      setIsLeaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Task settings
        </h2>
        {tasks.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No tasks are available to configure.
          </p>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            {tasks.length} task{tasks.length === 1 ? '' : 's'} available in this
            project view.
          </p>
        )}
      </div>

      {project?._id && (
        <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
            Danger zone
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Leave this project. You will no longer have access to its tasks
            unless re-added.
          </p>
          {leaveError && (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
              {leaveError}
            </p>
          )}
          <button
            type="button"
            disabled={isLeaving}
            onClick={handleLeaveProject}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
          >
            <LogOut size={14} aria-hidden="true" />
            {isLeaving ? 'Leaving...' : 'Leave project'}
          </button>
        </div>
      )}
    </div>
  );
}

export default SettingsTab;
