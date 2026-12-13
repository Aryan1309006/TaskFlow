import { CheckSquare } from 'lucide-react';

const statusLabels = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  'in-review': 'Review',
  done: 'Done',
};

function ListTab({ tasks = [], onTaskCreate }) {
  if (tasks.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center dark:border-slate-700">
        <CheckSquare size={28} className="mb-3 text-slate-300" />
        <p className="font-medium text-slate-700 dark:text-slate-200">
          No tasks found
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Create a task or change your search.
        </p>
        <button
          type="button"
          onClick={() => onTaskCreate?.({ status: 'todo' })}
          className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white"
        >
          Add Task
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="grid grid-cols-[minmax(240px,1fr)_140px_180px] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        <span>Task</span>
        <span>Status</span>
        <span>Assignee</span>
      </div>
      {tasks.map((task) => (
        <div
          key={task.id ?? task._id}
          className="grid grid-cols-[minmax(240px,1fr)_140px_180px] items-center border-t border-slate-100 px-4 py-3 text-sm dark:border-slate-800"
        >
          <span className="font-medium text-slate-800 dark:text-slate-100">
            {task.title}
          </span>
          <span className="text-slate-500">
            {statusLabels[task.status] ?? task.status}
          </span>
          <span className="truncate text-slate-500">
            {typeof task.assignee === 'object'
              ? task.assignee?.name
              : task.assignee || 'Unassigned'}
          </span>
        </div>
      ))}
    </div>
  );
}

export default ListTab;
