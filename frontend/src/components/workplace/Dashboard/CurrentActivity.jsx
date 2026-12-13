import { Activity } from 'lucide-react';

const CurrentActivity = ({ activities = [] }) => {
  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex items-center gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Your Activity
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Recent updates from your workspace
          </p>
        </div>
      </div>
      {activities.length > 0 ? (
        <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
          {activities.map(({ id, title, detail, person, time, icon: Icon }) => (
            <li
              key={id}
              className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
            >
              <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {title}
                </p>
                <p className="truncate text-sm text-slate-600 dark:text-slate-400">
                  {detail}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
                  {person} · {time}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 flex min-h-40 flex-col items-center justify-center rounded-xl bg-slate-50 px-5 text-center dark:bg-slate-800/60">
          <Activity
            size={24}
            aria-hidden="true"
            className="text-slate-400 dark:text-slate-500"
          />
          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
            No recent activity
          </p>
          <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
            Workspace updates will appear here as your team gets to work.
          </p>
        </div>
      )}
    </article>
  );
};

export default CurrentActivity;
