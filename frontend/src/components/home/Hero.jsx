import { ArrowRight, Sparkles, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '../../assets/Hero.png';

const Hero = () => {
  return (
    <section
      style={{ fontFamily: "'Poppins', sans-serif" }}
      className="relative overflow-hidden flex min-h-[calc(100vh-4rem)] flex-col items-center pb-20 text-sm text-slate-800 md:min-h-[92vh] dark:bg-slate-950"
    >
      <style>
        {
          '@import url("https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap");'
        }
      </style>

      {/* Subtle background glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/15 via-violet-500/15 to-sky-400/15 blur-3xl dark:from-indigo-500/20 dark:via-violet-500/15 dark:to-sky-400/10" />

      <div className="mx-auto flex w-full max-w-7xl flex-col-reverse items-center justify-between gap-14 px-6 mt-24 md:px-12 lg:mt-28 lg:flex-row lg:gap-16 lg:px-16">
        <div className="lg:w-1/2">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Sparkles size={14} />
            <span>Built for modern product teams</span>
          </div>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl md:text-[56px] md:leading-[1.15] max-w-xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-600 bg-clip-text text-transparent dark:from-white dark:via-slate-100 dark:to-slate-400">
            Plan. Organize.{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
              Achieve.
            </span>
          </h1>

          <p className="mt-4 max-w-md text-base leading-7 text-slate-600 dark:text-slate-400">
            The all-in-one project management platform to align workspaces,
            track sprints, and ship faster without the clutter.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/register"
              className="inline-flex h-[46px] items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 font-medium text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              Get started free <ArrowRight size={18} />
            </Link>
            <button
              type="button"
              className="inline-flex h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-5 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Video size={18} /> Watch demo
            </button>
          </div>

          <div className="mt-9 flex items-center gap-4">
            <div className="flex -space-x-3">
              <img
                src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200"
                alt="Team member"
                className="size-10 rounded-full border-2 border-white object-cover transition hover:-translate-y-0.5 dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200"
                alt="Team member"
                className="size-10 rounded-full border-2 border-white object-cover transition hover:-translate-y-0.5 dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop"
                alt="Team member"
                className="size-10 rounded-full border-2 border-white object-cover transition hover:-translate-y-0.5 dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=60"
                alt="Team member"
                className="size-10 rounded-full border-2 border-white object-cover transition hover:-translate-y-0.5 dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&auto=format&fit=crop&q=60"
                alt="Team member"
                className="size-10 rounded-full border-2 border-white object-cover transition hover:-translate-y-0.5 dark:border-slate-950"
              />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Trusted by 1,000+ teams
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                4.9/5 average rating across product teams
              </p>
            </div>
          </div>
        </div>

        <div className="relative lg:w-1/2 flex justify-center">
          <div className="absolute -inset-2 z-[-1] rounded-2xl bg-gradient-to-r from-[#661FFF] via-[#FF1994] to-[#2D73FF] opacity-35 blur-2xl" />
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 p-2 shadow-2xl shadow-indigo-950/10 backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
            <img
              className="block h-auto w-full max-w-[560px] rounded-xl"
              src={heroImage}
              alt="Task management dashboard with a team"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
