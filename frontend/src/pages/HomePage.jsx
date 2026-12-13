import {
  ArrowRight,
  Check,
  FolderKanban,
  Layers,
  ListChecks,
  ShieldCheck,
  UsersRound,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Hero from '../components/home/Hero';
import NavbarHomepage from '../components/home/NavbarHomepage';

const stats = [
  { label: 'Active teams', value: '1,000+' },
  { label: 'Tasks completed', value: '250K+' },
  { label: 'Uptime SLA', value: '99.9%' },
  { label: 'Customer rating', value: '4.9/5' },
];

const features = [
  {
    icon: ListChecks,
    title: 'Keep every task clear',
    description:
      'Turn big goals into organized tasks, assign ownership, and see what needs attention next.',
  },
  {
    icon: FolderKanban,
    title: 'See the whole project',
    description:
      'Bring plans, progress, and deadlines together so the team always knows where things stand.',
  },
  {
    icon: UsersRound,
    title: 'Move forward together',
    description:
      'Keep collaboration connected with shared updates and clear responsibilities across your team.',
  },
  {
    icon: Layers,
    title: 'Multi-workspace ready',
    description:
      'Separate client work, departments, or product lines into dedicated workspaces with ease.',
  },
  {
    icon: Zap,
    title: 'Fast, focused workflows',
    description:
      'Keyboard-friendly navigation and instant status updates keep your momentum going.',
  },
  {
    icon: ShieldCheck,
    title: 'Built for reliability',
    description:
      'Role-based access and structured project views keep your team aligned and secure.',
  },
];

const HomePage = ({ theme, onToggleTheme }) => (
  <main className="bg-white dark:bg-slate-950">
    <NavbarHomepage theme={theme} onToggleTheme={onToggleTheme} />
    <Hero />

    {/* Stats Strip */}
    <section className="border-y border-slate-200/80 bg-slate-50/70 px-6 py-10 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 text-center md:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label}>
            <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {value}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {label}
            </p>
          </div>
        ))}
      </div>
    </section>

    {/* Features */}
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

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-7 transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:bg-white hover:shadow-xl hover:shadow-indigo-950/5 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-indigo-700 dark:hover:bg-slate-900"
            >
              <div className="grid size-12 place-items-center rounded-xl bg-indigo-100 text-indigo-700 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950 dark:text-indigo-300 dark:group-hover:bg-indigo-600 dark:group-hover:text-white">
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

    {/* About / Momentum */}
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
          <ul className="mt-6 space-y-3">
            {[
              'Know what matters most today',
              'Keep ownership and deadlines visible',
              'Celebrate progress as a team',
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-slate-700 dark:text-slate-300"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <Check size={14} strokeWidth={3} />
                </span>
                <span className="text-sm font-medium">{item}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/workspace"
            className="mt-8 inline-flex items-center gap-2 font-semibold text-indigo-700 transition hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Explore your workspace
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="rounded-3xl border border-indigo-100 bg-white p-7 shadow-xl shadow-indigo-950/5 sm:p-8 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-700">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Active Sprint
              </p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                Q4 Product Launch
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              On Track
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {[
              {
                title: 'Design system & dark mode',
                status: 'Done',
                pct: '100%',
              },
              {
                title: 'Workspace routing & permissions',
                status: 'In Review',
                pct: '80%',
              },
              {
                title: 'Team notifications feed',
                status: 'In Progress',
                pct: '55%',
              },
            ].map((task) => (
              <div
                key={task.title}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-700/70 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {task.title}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {task.status}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                    style={{ width: task.pct }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Bottom CTA */}
    <section className="px-6 py-16 sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 px-8 py-12 text-white shadow-xl shadow-indigo-950/15 sm:flex-row sm:items-center sm:px-12">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">
            Ready to make progress?
          </h2>
          <p className="mt-3 max-w-xl text-indigo-100">
            Bring your plans and people together in TaskFlow. Start in seconds.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
          >
            Get started free
            <ArrowRight size={18} />
          </Link>
          <Link
            to="/workspace"
            className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
          >
            Open TaskFlow
          </Link>
        </div>
      </div>
    </section>
  </main>
);

export default HomePage;
