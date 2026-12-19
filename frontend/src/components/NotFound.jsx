import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
      404
    </p>
    <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
      Page not found
    </h1>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
      The page you are looking for does not exist or has been moved.
    </p>
    <Link
      to="/"
      className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
    >
      Back to Home
    </Link>
  </div>
);

export default NotFound;
