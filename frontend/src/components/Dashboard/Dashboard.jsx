import {
  Activity,
  ArrowRight,
  Building2,
  CalendarDays,
  CircleCheck,
  FolderKanban,
  ListTodo,
  Percent,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

const dashboardLinks = [
  {
    title: "Workplaces",
    number: 5,
    to: "/workspace/tasks",
    icon: Building2,
  },
  {
    title: "Projects",
    number: 12,
    to: "/workspace/projects",
    icon: FolderKanban,
  },
  {
    title: "Tasks",
    number: 48,
    to: "/workspace/team",
    icon: Users,
  },
  {
    title: "Completion",
    number: 92,
    to: "/workspace/team",
    icon: Percent,
  },
];

const recentActivity = [
  {
    id: "activity-1",
    title: "Task completed",
    detail: "Review homepage wireframes",
    person: "Alex Morgan",
    time: "10 minutes ago",
    icon: CircleCheck,
  },
  {
    id: "activity-2",
    title: "New task added",
    detail: "Create the onboarding flow",
    person: "Priya Sharma",
    time: "1 hour ago",
    icon: ListTodo,
  },
  {
    id: "activity-3",
    title: "Project updated",
    detail: "Website Redesign",
    person: "Jordan Davis",
    time: "Yesterday",
    icon: FolderKanban,
  },
];

const upcomingDeadlines = [
  {
    id: "deadline-1",
    title: "Finalize homepage copy",
    project: "Marketing Website",
    dueInDays: 1,
    time: "10:00 AM",
    priority: "High",
  },
  {
    id: "deadline-2",
    title: "Prepare sprint review",
    project: "Product App",
    dueInDays: 2,
    time: "2:30 PM",
    priority: "Medium",
  },
  {
    id: "deadline-3",
    title: "Update onboarding checklist",
    project: "Internal Tools",
    dueInDays: 5,
    time: "5:00 PM",
    priority: "Low",
  },
];

const formatDeadline = (daysFromToday) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);

  if (daysFromToday === 0) return `Today, ${dateLabel}`;
  if (daysFromToday === 1) return `Tomorrow, ${dateLabel}`;
  return dateLabel;
};

const priorityStyle = {
  High: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
  Medium: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  Low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const Box = ({ title, number, to, icon: Icon }) => (
  <Link
    to={to}
    className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700 sm:p-5"
  >
    <div className="flex items-start justify-between gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
        <Icon size={20} />
      </span>
      <ArrowRight
        size={18}
        aria-hidden="true"
        className="mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-violet-600 dark:group-hover:text-violet-400"
      />
    </div>
    <p className="mt-4 truncate text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
      {number}
      {title === "Completion" && "%"}
    </p>
    <h3 className="mt-1 truncate text-sm font-medium text-slate-600 dark:text-slate-400">
      {title}
    </h3>
  </Link>
);
const Dashboard = () => (
  <div className="mx-auto w-full max-w-7xl flex flex-col gap-10 pb-10">
    <header className="mb-8 mx-10 my-8">
      <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">
        Workspace
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
        Dashboard
      </h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Welcome back. Pick up where your team’s work happens.
      </p>
    </header>

    <section className=" px-10" aria-labelledby="dashboard-shortcuts ">
      <h2
        id="dashboard-shortcuts"
        className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100"
      >
        Quick access
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dashboardLinks.map(({ title, number, to, icon: Icon }) => (
          <Box key={title} title={title} number={number} to={to} icon={Icon} />
        ))}
      </div>
    </section>
    <section className="grid gap-4 px-10 lg:grid-cols-2">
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
        {recentActivity.length > 0 ? (
          <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
            {recentActivity.map(
              ({ id, title, detail, person, time, icon: Icon }) => (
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
              ),
            )}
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
      <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Upcoming deadlines
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Keep track of what’s due next
            </p>
          </div>
        </div>
        {upcomingDeadlines.length > 0 ? (
          <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingDeadlines.map(
              ({ id, title, project, dueInDays, time, priority }) => (
                <li
                  key={id}
                  className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                    <CalendarDays size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                      {title}
                    </p>
                    <p className="truncate text-sm text-slate-600 dark:text-slate-400">
                      {project}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
                      {formatDeadline(dueInDays)} · {time}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyle[priority]}`}
                  >
                    {priority}
                  </span>
                </li>
              ),
            )}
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
    </section>
  </div>
);

export default Dashboard;
