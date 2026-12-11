import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FolderKanban,
  ListTodo,
  MailPlus,
  MessageSquareText,
  Settings,
  Users,
  X,
} from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { workspaces } from "./Workspaces";

const tabs = ["Overview", "Projects", "Members", "Settings"];

const activityItems = [
  {
    id: "activity-1",
    icon: ListTodo,
    text: "Alex created a new task",
    context: "API Integration",
    time: "2m ago",
  },
  {
    id: "activity-2",
    icon: FolderKanban,
    text: "Sarah moved “Design UI” to In Progress",
    context: "",
    time: "5m ago",
  },
  {
    id: "activity-3",
    icon: MessageSquareText,
    text: "Mike commented on “Database Schema”",
    context: "",
    time: "10m ago",
  },
];

const projectItems = [
  { id: "website", name: "TaskFlow Website", progress: 78, color: "bg-amber-500" },
  { id: "api", name: "API Development", progress: 62, color: "bg-violet-500" },
  { id: "mobile", name: "Mobile App", progress: 45, color: "bg-rose-500" },
];

const teamMembers = [
  { id: "alex", name: "Alex Rivera", role: "Project lead", initials: "AR" },
  { id: "sarah", name: "Sarah Kim", role: "Product designer", initials: "SK" },
  { id: "mike", name: "Mike Patel", role: "Developer", initials: "MP" },
];

const statItems = (workspace) => [
  {
    label: "Projects",
    value: workspace.projects,
    change: "+12%",
    icon: FolderKanban,
    color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  {
    label: "Tasks",
    value: 24,
    change: "+8%",
    icon: ListTodo,
    color: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  },
  {
    label: "Members",
    value: workspace.members,
    change: "0%",
    icon: Users,
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  },
  {
    label: "Completion",
    value: "89%",
    change: "+6%",
    icon: CheckCircle2,
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
];

const ProjectList = () => (
  <div className="divide-y divide-slate-100 dark:divide-slate-800">
    {projectItems.map((project) => (
      <div key={project.id} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <FolderKanban size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
              {project.name}
            </p>
            <span className="shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {project.progress}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`${project.name} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={project.progress}
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          >
            <div
              className={`h-full rounded-full ${project.color}`}
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      </div>
    ))}
  </div>
);

const Workplace = () => {
  const { workspaceId } = useParams();
  const [activeTab, setActiveTab] = useState("Overview");
  const workspace = workspaces.find(({ id }) => id === workspaceId);

  if (!workspace) {
    return <Navigate to="/workspace/workspaces" replace />;
  }

  const stats = statItems(workspace);
  const WorkspaceIcon = workspace.icon;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            to="/workspace/workspaces"
            className="shrink-0 hover:text-violet-700 dark:hover:text-violet-300"
          >
            Workspaces
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="truncate font-medium text-slate-700 dark:text-slate-200">
            {workspace.name}
          </span>
        </div>
        <Link
          to="/workspace/workspaces"
          aria-label="Close workspace"
          className="grid size-8 shrink-0 place-items-center rounded-lg transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X size={17} />
        </Link>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`grid size-12 shrink-0 place-items-center rounded-xl ${workspace.iconStyle}`}
          >
            <WorkspaceIcon size={23} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight text-slate-950 dark:text-white">
              {workspace.name}
            </h1>
            <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-400">
              {workspace.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center -space-x-2" aria-label="Workspace members">
            {teamMembers.map((member, index) => (
              <span
                key={member.id}
                title={member.name}
                className={`grid size-8 place-items-center rounded-full border-2 border-white text-[10px] font-bold text-white dark:border-slate-950 ${
                  index === 0
                    ? "bg-violet-600"
                    : index === 1
                      ? "bg-sky-600"
                      : "bg-rose-600"
                }`}
              >
                {member.initials}
              </span>
            ))}
            <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-semibold text-slate-700 dark:border-slate-950 dark:bg-slate-800 dark:text-slate-200">
              +5
            </span>
          </div>
          <Link
            to="/workspace/team"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-xs font-semibold text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 sm:text-sm"
          >
            <MailPlus size={16} aria-hidden="true" />
            Invite Members
          </Link>
        </div>
      </header>

      <nav
        aria-label="Workspace sections"
        className="flex gap-5 overflow-x-auto border-b border-slate-200 dark:border-slate-800"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-current={activeTab === tab ? "page" : undefined}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 border-b-2 px-1 py-3 text-xs font-semibold transition sm:text-sm ${
              activeTab === tab
                ? "border-violet-600 text-violet-700 dark:text-violet-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {activeTab === "Overview" && (
        <>
          <section
            aria-label="Workspace statistics"
            className="grid grid-cols-2 gap-3 py-5 lg:grid-cols-4"
          >
            {stats.map(({ label, value, change, icon: Icon, color }) => (
              <article
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`grid size-8 place-items-center rounded-lg ${color}`}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {change}
                  </span>
                </div>
                <p className="mt-3 text-xl font-bold text-slate-950 dark:text-white">
                  {value}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {label}
                </p>
              </article>
            ))}
          </section>

          <div className="grid gap-4 pb-8 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Recent Activity
                </h2>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {activityItems.map(({ id, icon: Icon, text, context, time }) => (
                  <li key={id} className="flex items-start gap-3 py-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium leading-5 text-slate-800 dark:text-slate-200">
                        {text}
                        {context && (
                          <span className="text-slate-500 dark:text-slate-400">
                            {" "}
                            · {context}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {time}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Workspace Projects
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("Projects")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 dark:text-violet-300"
                >
                  View all
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
              <ProjectList />
            </section>
          </div>
        </>
      )}

      {activeTab === "Projects" && (
        <section className="my-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-5 text-base font-bold text-slate-900 dark:text-slate-100">
            Workspace Projects
          </h2>
          <ProjectList />
        </section>
      )}

      {activeTab === "Members" && (
        <section className="my-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Workspace Members
            </h2>
            <Link
              to="/workspace/team"
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 dark:text-violet-300"
            >
              Invite members
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <li
                key={member.id}
                className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
              >
                <span className="grid size-9 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                  {member.initials}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {member.name}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {member.role}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activeTab === "Settings" && (
        <section className="my-5 max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Settings size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-slate-100">
                Workspace settings
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Manage details for {workspace.name}.
              </p>
            </div>
          </div>
          <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-sm dark:border-slate-800 sm:grid-cols-2">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Name</dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                {workspace.name}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Description</dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                {workspace.description}
              </dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
};

export default Workplace;
