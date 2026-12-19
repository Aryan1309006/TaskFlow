import { Fragment, useEffect, useState } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { moveTaskToPosition } from '../utils/taskOrdering';
import Task from './Task';

function ProjectTasks() {
  const { workspaceId, projectId } = useParams();
  const [workspace, setWorkspace] = useState(null);
  const [project, setProject] = useState(null);
  const [projectTasks, setProjectTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moveError, setMoveError] = useState('');

  useEffect(() => {
    let active = true;
    const loadProjectTasks = async () => {
      try {
        setLoading(true);
        setError('');
        const [wsRes, projRes, tasksRes] = await Promise.all([
          api.workspaces.get(workspaceId),
          api.projects.get(projectId),
          api.tasks.listByProject(
            projectId,
            '?limit=100&sortBy=position&order=asc'
          ),
        ]);
        if (!active) return;
        setWorkspace(
          wsRes?.data?.workspace || wsRes?.workspace || wsRes?.data || null
        );
        setProject(
          projRes?.data?.project || projRes?.project || projRes?.data || null
        );
        const tList =
          tasksRes?.data?.tasks || tasksRes?.tasks || tasksRes?.data || [];
        setProjectTasks(Array.isArray(tList) ? tList : []);
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load project tasks.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadProjectTasks();
    return () => {
      active = false;
    };
  }, [workspaceId, projectId]);

  const handleTaskMove = async (taskId, { status, position }) => {
    const previousTasks = projectTasks;
    setMoveError('');
    setProjectTasks((currentTasks) =>
      moveTaskToPosition(currentTasks, taskId, status, position)
    );

    try {
      const response = await api.tasks.move(taskId, status, position);
      const movedTask =
        response?.data?.task || response?.task || response?.data;
      if (movedTask) {
        setProjectTasks((currentTasks) =>
          currentTasks.map((task) =>
            String(task.id ?? task._id) === taskId ? movedTask : task
          )
        );
      }
    } catch (err) {
      setProjectTasks(previousTasks);
      setMoveError(err.message || 'Failed to move task.');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (error || !workspace || !project) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
          {error || 'Project not found.'}
        </div>
      </div>
    );
  }

  return (
    <Fragment>
      {moveError && (
        <p
          role="alert"
          className="mx-auto max-w-7xl px-4 pt-4 text-sm text-rose-600"
        >
          {moveError}
        </p>
      )}
      <Task
        workspace={workspace}
        project={project}
        tasks={projectTasks}
        onTaskMove={handleTaskMove}
      />
      <Outlet
        context={{
          onTaskCreated: (task) =>
            setProjectTasks((currentTasks) => [...currentTasks, task]),
        }}
      />
    </Fragment>
  );
}

export default ProjectTasks;
