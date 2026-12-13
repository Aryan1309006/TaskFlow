import { FolderOpen } from 'lucide-react';

function FilesTab({ tasks = [] }) {
  if (tasks.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center dark:border-slate-700">
        <FolderOpen size={28} className="mb-3 text-slate-300" />
        <p className="font-medium text-slate-700 dark:text-slate-200">
          No task files
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Files attached to tasks will appear here.
        </p>
      </div>
    );
  }

  const files = tasks.flatMap((task) =>
    (task.attachments ?? []).map((file, index) => ({
      id: `${task.id ?? task._id}-${index}`,
      name: file.fileName ?? file.name ?? 'Attachment',
      taskTitle: task.title,
    }))
  );

  if (files.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center dark:border-slate-700">
        <FolderOpen size={28} className="mb-3 text-slate-300" />
        <p className="font-medium text-slate-700 dark:text-slate-200">
          No task files
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Files attached to tasks will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {files.map((file) => (
        <div
          key={file.id}
          className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
        >
          <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
            {file.name}
          </p>
          <p className="mt-1 text-xs text-slate-500">{file.taskTitle}</p>
        </div>
      ))}
    </div>
  );
}

export default FilesTab;
