function SettingsTab({ tasks = [] }) {
  return (
    <div className="max-w-2xl rounded-xl border border-slate-200 p-5 dark:border-slate-800">
      <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Task settings</h2>
      {tasks.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No tasks are available to configure.</p>
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          {tasks.length} task{tasks.length === 1 ? "" : "s"} available in this project view.
        </p>
      )}
    </div>
  );
}

export default SettingsTab;
