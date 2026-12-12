import { CalendarDays } from "lucide-react";

const priorityStyles = {
  urgent: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
  high: "bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300",
  medium: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const formatDeadline = (dueDate) => {
  const date = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDay = new Date(date);
  targetDay.setHours(0, 0, 0, 0);

  const daysUntil = Math.round(
    (targetDay.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
  );
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);

  if (daysUntil === 0) return `Today, ${dateLabel}`;
  if (daysUntil === 1) return `Tomorrow, ${dateLabel}`;
  return dateLabel;
};

const UpcomingDeadlines = ({ deadlines = [] }) => (
  <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
    <div>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        Upcoming deadlines
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Keep track of what’s due next
      </p>
    </div>

    {deadlines.length > 0 ? (
      <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
        {deadlines.map(({ id, title, project, dueDate, priority }) => (
          <li
            key={id}
            className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
              <CalendarDays size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                {title}
              </p>
              <p className="truncate text-sm text-slate-600 dark:text-slate-400">
                {project}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
                {formatDeadline(dueDate)}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${priorityStyles[priority] ?? priorityStyles.medium}`}
            >
              {priority}
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <div className="mt-6 flex min-h-40 flex-col items-center justify-center rounded-xl bg-slate-50 px-5 text-center dark:bg-slate-800/60">
        <CalendarDays
          size={24}
          aria-hidden="true"
          className="text-slate-400 dark:text-slate-500"
        />
        <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
          No upcoming deadlines
        </p>
        <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
          Tasks with due dates will show up here.
        </p>
      </div>
    )}
  </article>
);

export default UpcomingDeadlines;
