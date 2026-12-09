import {
  ArrowRight,
  Check,
  FolderKanban,
  ListChecks,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import Hero from "./Hero";

const features = [
  {
    icon: ListChecks,
    title: "Keep every task clear",
    description:
      "Turn big goals into organized tasks, assign ownership, and see what needs attention next.",
  },
  {
    icon: FolderKanban,
    title: "See the whole project",
    description:
      "Bring plans, progress, and deadlines together so the team always knows where things stand.",
  },
  {
    icon: UsersRound,
    title: "Move forward together",
    description:
      "Keep collaboration connected with shared updates and clear responsibilities across your team.",
  },
];

const HomePage = ({ theme, onToggleTheme }) => (
  <main>
    <Hero theme={theme} onToggleTheme={onToggleTheme} />

    <section
      id="features"
      className="bg-white px-6 py-20 transition-colors sm:py-24 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Everything in sync
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            Less busywork. More meaningful progress.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400">
            TaskFlow gives your team one clear place to plan work, share
            progress, and deliver great results.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-7 transition hover:-translate-y-1 hover:border-indigo-200 hover:bg-white hover:shadow-lg hover:shadow-indigo-950/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800 dark:hover:bg-slate-800"
            >
              <div className="grid size-12 place-items-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                <Icon size={22} />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-slate-100">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section
      id="about"
      className="bg-slate-50 px-6 py-20 transition-colors sm:py-24 dark:bg-slate-900"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Built for momentum
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            A calmer way to get work done.
          </h2>
          <p className="mt-4 max-w-xl leading-7 text-slate-600 dark:text-slate-400">
            Give everyone a shared view of priorities and progress. Spend less
            time chasing updates and more time doing work that matters.
          </p>
          <Link
            to="/workspace/overview"
            className="mt-7 inline-flex items-center gap-2 font-semibold text-indigo-700 transition hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200"
          >
            Explore your workspace
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="rounded-3xl border border-indigo-100 bg-white p-7 shadow-xl shadow-indigo-950/5 sm:p-9 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            A little more clarity, every day
          </p>
          <ul className="mt-6 space-y-5">
            {[
              "Know what matters most today",
              "Keep ownership and deadlines visible",
              "Celebrate progress as a team",
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-slate-600 dark:text-slate-300"
              >
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <Check size={15} strokeWidth={3} />
                </span>
                <span className="text-sm leading-6">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>

    <section className="bg-indigo-700 px-6 py-16 text-white sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">
            Ready to make progress?
          </h2>
          <p className="mt-3 max-w-xl text-indigo-100">
            Bring your plans and people together in TaskFlow.
          </p>
        </div>
        <Link
          to="/workspace/overview"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
        >
          Open TaskFlow
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>

  </main>
);

export default HomePage;
