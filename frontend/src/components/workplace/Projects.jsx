import { useMemo, useState } from "react";
import { CalendarDays, FolderKanban, Plus, Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getMockProjects,
  saveMockProject,
  workplaceMockData,
} from "../../assets/data/workplaceMockData";
import { workspaces } from "./Workspaces";

const projectStatuses = [
  "planning",
  "active",
  "on-hold",
  "completed",
  "archived",
];

const statusStyles = {
  planning: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  active:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  "on-hold":
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  completed: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
};

function Projects() {
  const [projects, setProjects] = useState(getMockProjects);
  const [search, setSearch] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "planning",
    dueDate: "",
  });

  const demoWorkspace = workspaces.find(
    ({ name }) => name === workplaceMockData.workspace.name,
  );
  const projectWorkspaceId = demoWorkspace?.id ?? "development";

  const visibleProjects = useMemo(
    () =>
      projects.filter((project) =>
        `${project.name} ${project.description}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [projects, search],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = formData.name.trim();

    if (!name) {
      setFormError("Project name is required.");
      return;
    }

    if (name.length > 120 || formData.description.length > 2000) {
      setFormError("Project name or description exceeds the allowed length.");
      return;
    }

    const now = new Date().toISOString();
    const project = {
      _id: Date.now().toString(16).padStart(24, "0"),
      name,
      description: formData.description.trim(),
      workspace: workplaceMockData.workspace._id,
      owner: workplaceMockData.workspace.owner,
      status: formData.status,
      ...(formData.dueDate
        ? {
            dueDate: new Date(
              `${formData.dueDate}T00:00:00.000Z`,
            ).toISOString(),
          }
        : {}),
      createdAt: now,
      updatedAt: now,
    };

    saveMockProject(project);
    setProjects((currentProjects) => [...currentProjects, project]);
    setFormData({
      name: "",
      description: "",
      status: "planning",
      dueDate: "",
    });
    setFormError("");
    setIsAddDialogOpen(false);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse projects and open a project board to view its tasks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setIsAddDialogOpen(true);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          <Plus size={17} aria-hidden="true" />
          Add project
        </button>
      </header>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {visibleProjects.length}{" "}
          {visibleProjects.length === 1 ? "project" : "projects"}
        </p>
        <label className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="h-10 w-64 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-violet-400 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
      </div>

      {visibleProjects.length > 0 ? (
        <section
          aria-label="Projects"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {visibleProjects.map((project) => {
            const projectTasks = workplaceMockData.tasks.filter(
              (task) => task.project === project._id,
            );
            const completedTasks = projectTasks.filter(
              (task) => task.status === "done",
            ).length;
            const progress = projectTasks.length
              ? Math.round((completedTasks / projectTasks.length) * 100)
              : 0;

            return (
              <article
                key={project._id}
                className="flex min-h-56 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-800"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                    <FolderKanban size={20} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
                      {project.name}
                    </h2>
                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[project.status] ?? statusStyles.planning}`}
                    >
                      {project.status}
                    </span>
                  </div>
                </div>

                <p className="mt-4 line-clamp-2 min-h-10 text-sm text-slate-600 dark:text-slate-400">
                  {project.description || "No project description."}
                </p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {completedTasks} of {projectTasks.length} tasks complete
                    </span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <CalendarDays size={14} aria-hidden="true" />
                    {project.dueDate
                      ? new Date(project.dueDate).toLocaleDateString()
                      : "No due date"}
                  </span>
                  <Link
                    to={`/workspace/${projectWorkspaceId}/projects/${project._id}`}
                    className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 dark:bg-violet-950 dark:text-violet-300 dark:hover:bg-violet-900"
                  >
                    Open board
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 text-center dark:border-slate-700 dark:bg-slate-900">
          <FolderKanban size={30} className="mb-3 text-slate-300" />
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">
            {search ? "No matching projects" : "No projects yet"}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {search
              ? "Try another search term."
              : "Add a project to start organizing tasks."}
          </p>
        </div>
      )}

      {isAddDialogOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsAddDialogOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-project-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="add-project-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Add project
              </h2>
              <button
                type="button"
                onClick={() => setIsAddDialogOpen(false)}
                aria-label="Close dialog"
                className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Project name
                <input
                  required
                  maxLength={120}
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-400 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Description
                <textarea
                  maxLength={2000}
                  rows={3}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      description: event.target.value,
                    })
                  }
                  className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-violet-400 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Status
                  <select
                    value={formData.status}
                    onChange={(event) =>
                      setFormData({ ...formData, status: event.target.value })
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    {projectStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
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
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-rose-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddDialogOpen(false)}
                  className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  Create project
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Projects;
