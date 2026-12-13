import { useState } from 'react';
import { ListTodo, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  getMockProjects,
  saveMockTask,
  workplaceMockData,
} from '../../../assets/data/workplaceMockData';

const taskStatuses = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'in-review', label: 'In Review' },
  { value: 'done', label: 'Done' },
];

const taskPriorities = ['low', 'medium', 'high', 'urgent'];
const createTaskId = () => Date.now().toString(16).padStart(24, '0');

const AddTask = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const projects = getMockProjects().filter(
    (project) => project.workspace === workplaceMockData.workspace._id
  );
  const initialProjectId =
    projects.find((project) => project._id === location.state?.projectId)
      ?._id ??
    projects[0]?._id ??
    '';
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: initialProjectId,
    status: location.state?.status ?? 'todo',
    priority: 'medium',
    dueDate: '',
  });
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const title = formData.title.trim();
    const project = projects.find((item) => item._id === formData.projectId);

    if (!title) {
      setFormError('Task title is required.');
      return;
    }

    if (!project) {
      setFormError('Select a project for this task.');
      return;
    }

    if (title.length > 160 || formData.description.length > 5000) {
      setFormError('Task title or description exceeds the allowed length.');
      return;
    }

    const now = new Date().toISOString();
    saveMockTask({
      _id: createTaskId(),
      title,
      description: formData.description.trim(),
      workspace: workplaceMockData.workspace._id,
      project: project._id,
      assignee: null,
      status: formData.status,
      priority: formData.priority,
      position: 0,
      dueDate: formData.dueDate
        ? new Date(`${formData.dueDate}T00:00:00.000Z`).toISOString()
        : null,
      completedAt: formData.status === 'done' ? now : null,
      attachments: [],
      createdAt: now,
      updatedAt: now,
    });

    navigate(location.state?.returnTo ?? '/workspace/tasks');
  };

  const closeDialog = () => {
    navigate(location.state?.returnTo ?? '/workspace/tasks');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-task-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-7"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              <ListTodo size={21} aria-hidden="true" />
            </span>
            <div>
              <h1
                id="create-task-title"
                className="text-xl font-bold text-slate-950 dark:text-white"
              >
                Create task
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Add a task to one of your projects.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close dialog"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Task title
            <input
              required
              maxLength={160}
              autoFocus
              value={formData.title}
              onChange={(event) =>
                setFormData({ ...formData, title: event.target.value })
              }
              placeholder="What needs to be done?"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-400 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Description
            <textarea
              maxLength={5000}
              rows={4}
              value={formData.description}
              onChange={(event) =>
                setFormData({ ...formData, description: event.target.value })
              }
              placeholder="Add details about this task"
              className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-violet-400 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Project
              <select
                required
                value={formData.projectId}
                onChange={(event) =>
                  setFormData({ ...formData, projectId: event.target.value })
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {projects.length === 0 && (
                  <option value="">No projects available</option>
                )}
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Status
              <select
                value={formData.status}
                onChange={(event) =>
                  setFormData({ ...formData, status: event.target.value })
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {taskStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Priority
              <select
                value={formData.priority}
                onChange={(event) =>
                  setFormData({ ...formData, priority: event.target.value })
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm capitalize dark:border-slate-700 dark:bg-slate-950"
              >
                {taskPriorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Due date
              <input
                type="date"
                value={formData.dueDate}
                onChange={(event) =>
                  setFormData({ ...formData, dueDate: event.target.value })
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-rose-600">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <Link
              to={location.state?.returnTo ?? '/workspace/tasks'}
              className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={projects.length === 0}
              className="h-10 rounded-lg bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Create task
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AddTask;
