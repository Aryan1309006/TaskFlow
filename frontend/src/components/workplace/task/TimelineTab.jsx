import { CalendarDays } from 'lucide-react';

function TimelineTab({ tasks = [], onTaskCreate }) {
  if (tasks.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center dark:border-slate-700">
        <CalendarDays size={28} className="mb-3 text-slate-300" />
        <p className="font-medium text-slate-700 dark:text-slate-200">
          No timeline tasks
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Tasks with dates will appear here.
        </p>
        <button
          type="button"
          onClick={() => onTaskCreate?.()}
          className="mt-4 text-sm font-medium text-violet-600"
        >
          Add Task
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div
          key={task.id ?? task._id}
          className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
        >
          <CalendarDays size={18} className="text-violet-500" />
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {task.title}
            </p>
            <p className="text-xs text-slate-500">
              {task.dueDate
                ? new Date(task.dueDate).toLocaleDateString()
                : 'No due date'}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default TimelineTab;
