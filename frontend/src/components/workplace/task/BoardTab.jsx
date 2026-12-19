import { GripVertical, Plus, Trash2 } from 'lucide-react';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'in-review', title: 'Review' },
  { id: 'done', title: 'Done' },
];

const avatarStyles = {
  violet: 'bg-violet-100 text-violet-700',
  rose: 'bg-rose-100 text-rose-700',
  amber: 'bg-amber-100 text-amber-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  blue: 'bg-blue-100 text-blue-700',
};

function EmptyTaskState({ onTaskCreate }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 px-4 text-center dark:border-slate-700">
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
        No tasks yet
      </p>
      <button
        type="button"
        onClick={() => onTaskCreate?.({ status: 'todo' })}
        className="mt-2 text-xs font-medium text-violet-600 hover:text-violet-700"
      >
        + Add Task
      </button>
    </div>
  );
}

function BoardTab({ tasks = [], onTaskCreate, onTaskMove, onTaskDelete }) {
  const handleDragStart = (event, taskId) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('taskId', String(taskId));
    event.dataTransfer.setData('text/plain', String(taskId));
  };

  const handleDrop = (event, status, position) => {
    event.preventDefault();
    const taskId =
      event.dataTransfer.getData('taskId') ||
      event.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const destinationTasks = tasks.filter(
      (task) => task.status === status && String(task.id ?? task._id) !== taskId
    );
    const dropPosition =
      position === undefined ? destinationTasks.length : position;
    onTaskMove?.(taskId, {
      status,
      position: Math.max(0, Math.min(dropPosition, destinationTasks.length)),
    });
  };

  const handleDropOnTask = (event, status, targetTaskId) => {
    event.preventDefault();
    event.stopPropagation();
    const draggedTaskId =
      event.dataTransfer.getData('taskId') ||
      event.dataTransfer.getData('text/plain');
    if (!draggedTaskId || draggedTaskId === String(targetTaskId)) return;

    const destinationTasks = tasks.filter(
      (task) =>
        task.status === status && String(task.id ?? task._id) !== draggedTaskId
    );
    const targetIndex = destinationTasks.findIndex(
      (task) => String(task.id ?? task._id) === String(targetTaskId)
    );
    const bounds = event.currentTarget.getBoundingClientRect();
    const dropAfter = event.clientY > bounds.top + bounds.height / 2;
    const position =
      targetIndex < 0
        ? destinationTasks.length
        : targetIndex + (dropAfter ? 1 : 0);

    handleDrop(event, status, position);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.id);

        return (
          <section
            key={column.id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => handleDrop(event, column.id)}
            className="min-h-96 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {column.title}
                <span className="grid size-5 place-items-center rounded-full bg-slate-200 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {columnTasks.length}
                </span>
              </h2>
            </div>

            {columnTasks.length === 0 ? (
              <EmptyTaskState
                onTaskCreate={() => onTaskCreate?.({ status: column.id })}
              />
            ) : (
              columnTasks.map((task) => {
                const taskId = task.id ?? task._id;
                const assigneeName =
                  typeof task.assignee === 'object'
                    ? task.assignee?.name
                    : task.assignee;

                return (
                  <article
                    key={taskId}
                    draggable
                    onDragStart={(event) => handleDragStart(event, taskId)}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = 'move';
                    }}
                    onDrop={(event) =>
                      handleDropOnTask(event, column.id, taskId)
                    }
                    className="mb-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex items-start gap-2">
                      <GripVertical
                        size={15}
                        className="mt-0.5 shrink-0 cursor-grab text-slate-300"
                      />
                      <p className="min-w-0 flex-1 text-sm font-medium text-slate-800 dark:text-slate-100">
                        {task.title}
                      </p>
                      <button
                        type="button"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => onTaskDelete?.(taskId)}
                        className="text-slate-300 transition hover:text-rose-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {assigneeName && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span
                          className={`grid size-6 place-items-center rounded-full text-[9px] font-bold ${avatarStyles[task.color] ?? avatarStyles.violet}`}
                        >
                          {assigneeName
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                        <span className="truncate">{assigneeName}</span>
                      </div>
                    )}
                  </article>
                );
              })
            )}

            <button
              type="button"
              onClick={() => onTaskCreate?.({ status: column.id })}
              className="mt-1 flex w-full items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-violet-600 dark:hover:bg-slate-800"
            >
              <Plus size={14} />
              Add Task
            </button>
          </section>
        );
      })}
    </div>
  );
}

export default BoardTab;
