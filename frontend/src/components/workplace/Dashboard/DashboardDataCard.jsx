import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const DashboardDataCard = ({ title, number, to, icon: Icon }) => (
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
      {title === 'Completion' && '%'}
    </p>
    <h3 className="mt-1 truncate text-sm font-medium text-slate-600 dark:text-slate-400">
      {title}
    </h3>
  </Link>
);
export default DashboardDataCard;
