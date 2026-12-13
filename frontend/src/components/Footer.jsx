import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="border-t border-slate-800 bg-slate-900 px-6 py-10 text-slate-300 transition-colors sm:px-8 dark:bg-slate-950">
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              T
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">
              TaskFlow
            </span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            A calmer way to plan, collaborate, and make meaningful progress.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6"
        >
          <Link
            to="/#features"
            className="text-sm text-slate-300 transition hover:text-indigo-300"
          >
            Features
          </Link>
          <Link
            to="/#about"
            className="text-sm text-slate-300 transition hover:text-indigo-300"
          >
            About
          </Link>
          <Link
            to="/workspace"
            className="text-sm text-slate-300 transition hover:text-indigo-300"
          >
            Workspace
          </Link>
        </nav>
      </div>

      <div className="mt-8 border-t border-slate-700 pt-5 text-xs text-slate-400">
        Copyright {new Date().getFullYear()} TaskFlow. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
