import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Task from './Task';
import { api } from '../services/api';
import { moveTaskToPosition } from '../utils/taskOrdering';

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moveError, setMoveError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadTasks = async () => {
      try {
        setLoading(true);
        setError('');
        const [tasksRes, wsRes] = await Promise.all([
          api.tasks.mine('?limit=100&sortBy=position&order=asc'),
          api.workspaces.list(),
        ]);
        if (!active) return;
        const tList =
          tasksRes?.data?.tasks || tasksRes?.tasks || tasksRes?.data || [];
        const wsList =
          wsRes?.data?.workspaces || wsRes?.workspaces || wsRes?.data || [];
        setTasks(Array.isArray(tList) ? tList : []);
        setWorkspace(Array.isArray(wsList) ? wsList[0] || null : null);
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load tasks.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadTasks();
    return () => {
      active = false;
    };
  }, []);

  const handleTaskCreate = ({ status = 'todo' } = {}) => {
    navigate('/app/tasks/new', {
      state: { status, returnTo: '/app/tasks' },
    });
  };

  const handleTaskMove = async (taskId, { status, position }) => {
    const previousTasks = tasks;
    setTasks((currentTasks) =>
      moveTaskToPosition(currentTasks, taskId, status, position)
    );
    setMoveError('');
    try {
      const response = await api.tasks.move(taskId, status, position);
      const movedTask =
        response?.data?.task || response?.task || response?.data;
      if (movedTask) {
        setTasks((currentTasks) =>
          moveTaskToPosition(
            currentTasks,
            taskId,
            movedTask.status,
            movedTask.position
          )
        );
      }
    } catch (err) {
      setTasks(previousTasks);
      setMoveError(err.message || 'Failed to move task.');
    }
  };

  const handleTaskDelete = async (taskId) => {
    const previousTasks = tasks;
    setTasks((currentTasks) =>
      currentTasks.filter((task) => (task.id ?? task._id) !== taskId)
    );
    try {
      await api.tasks.remove(taskId);
    } catch {
      setTasks(previousTasks);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
          {error}
        </div>
      </div>
    );
  }

  return (
    <>
      {moveError && (
        <p
          role="alert"
          className="mx-auto max-w-7xl px-4 pt-4 text-sm text-rose-600"
        >
          {moveError}
        </p>
      )}
      <Task
        tasks={tasks}
        workspace={workspace}
        pageTitle="My Tasks"
        onTaskCreate={handleTaskCreate}
        onTaskMove={handleTaskMove}
        onTaskDelete={handleTaskDelete}
      />
      <Outlet
        context={{
          onTaskCreated: (task) =>
            setTasks((currentTasks) => [...currentTasks, task]),
        }}
      />
    </>
  );
};

export default TasksPage;
