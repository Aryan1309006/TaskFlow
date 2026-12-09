import { ArrowRight, Video } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "../ThemeToggle";
import heroImage from "../../assets/Hero.png";
import logoLight from "../../assets/logo/task-flow-light.svg";
import logoDark from "../../assets/logo/task-flow-dark.svg";
const Hero = ({ theme, onToggleTheme }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeNavbar = () => {
    setMenuOpen(false);
  };

  return (
    <section
      style={{ fontFamily: "'Poppins', sans-serif" }}
      className="relative flex flex-col items-center text-slate-800 text-sm pb-16 mdLh-screen"
    >
      <style>
        {
          '@import url("https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap");'
        }
      </style>

      <nav className="flex items-center justify-between p-4 border-b border-white/25 w-full sticky top-0 z-50 bg-white/70 backdrop-blur dark:border-slate-700/50 dark:bg-slate-950/80">
        <Link
          to="/"
          aria-label="TaskFlow home"
        >
          <img src={logoLight} alt="TaskFlow logo" className="h-8 w-auto dark:hidden" />
          <img src={logoDark} alt="TaskFlow logo" className="hidden h-8 w-auto dark:block" />
        </Link>
        <ul
          id="menu"
          className={`max-md:absolute max-md:h-full max-md:z-50 max-md:w-full max-md:top-0 transition-all duration-300 max-md:backdrop-blur max-md:bg-white/70 max-md:text-base flex flex-col md:flex-row items-center justify-center gap-8 font-medium dark:text-slate-100 max-md:dark:bg-slate-900/95 ${
            menuOpen ? "max-md:left-0" : "max-md:-left-full"
          }`}
        >
          <li
            onClick={closeNavbar}
            className="hover:text-slate-500 dark:hover:text-slate-300"
          >
            <a href="/#features">Features</a>
          </li>
          <li
            onClick={closeNavbar}
            className="hover:text-slate-500 dark:hover:text-slate-300"
          >
            <a href="/#about">About</a>
          </li>
          <li
            onClick={closeNavbar}
            className="hover:text-slate-500 dark:hover:text-slate-300"
          >
            <Link to="/workspace/overview">Workspace</Link>
          </li>

          <button
            id="close-menu"
            type="button"
            onClick={closeNavbar}
            className="md:hidden rounded-md bg-gray-800 p-2 font-medium text-white transition hover:bg-black dark:bg-slate-700 dark:hover:bg-slate-600"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </ul>
        <ThemeToggle
          theme={theme}
          onToggle={onToggleTheme}
          className="lg:hidden"
        />

        <button
          id="open-menu"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="menu"
          aria-label="Open navigation menu"
          onClick={() => setMenuOpen(true)}
          className="md:hidden"
        >
          <svg
            className="size-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex gap-2">
        <ThemeToggle
          theme={theme}
          onToggle={onToggleTheme}
          className="max-lg:hidden"
        />

          <Link
            to="/workspace/overview"
            className="max-md:hidden px-5 py-2 rounded-lg border border-gray-300 dark:border-slate-700 dark:text-slate-100"
          >
            Login
          </Link>
          <Link
            to="/workspace/overview"
            className="max-md:hidden px-5 py-2 text-white bg-violet-500 hover:bg-violet-700 transition rounded-lg"
          >
            Get started
          </Link>
        </div>
      </nav>

      <div className="flex w-full flex-col-reverse items-center justify-between gap-20 px-4 mt-24 md:px-16 lg:flex-row lg:px-24 xl:px-32">
        <div className="lg:w-1/2">
          <h1 className="text-5xl md:text-[54px] md:leading-[4.7rem] font-semibold max-w-lg bg-gradient-to-r from-black to-slate-600 bg-clip-text text-transparent dark:from-white dark:to-slate-400">
            Plan. Organize. <span className="text-violet-600"> Achieve.</span>
          </h1>
          <p className="text-sm/7 max-w-md mt-3 text-slate-500 dark:text-slate-400">
            The ultimate projectmanagement platform for modern teams.
          </p>
          <div className="flex items-center gap-2   max-w-md  mt-6">
            <Link
              to="/workspace/overview"
              className="px-8 h-[46px] mr-1 flex items-center justify-center gap-2 text-white rounded-md bg-indigo-600 hover:bg-indigo-700 transition"
            >
              Start free trial <ArrowRight size={18} />
            </Link>
            <button className="px-8 h-[46px] mr-1 flex items-center justify-center border border-gray-200 rounded-md bg-gray-100 hover:bg-gray-200 transition flex gap-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
              <Video /> Watch demo
            </button>
          </div>
          
          <div className="flex items-center mt-9">
            <div className="flex -space-x-3.5 pr-3">
              <img
                src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200"
                alt="image"
                className="size-10 border-2 border-white rounded-full hover:-translate-y-px transition z-1 dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200"
                alt="image"
                className="size-10 border-2 border-white rounded-full hover:-translate-y-px transition z-[2] dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop"
                alt="image"
                className="size-10 border-2 border-white rounded-full hover:-translate-y-px transition z-[3] dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=60"
                alt="image"
                className="size-10 border-2 border-white rounded-full hover:-translate-y-px transition z-[4] dark:border-slate-950"
              />
              <img
                src="https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&auto=format&fit=crop&q=60"
                alt="image"
                className="size-10 border-2 border-white rounded-full hover:-translate-y-px transition z-[4] dark:border-slate-950"
              />
            </div>
            <div>
              
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Used by 1k+ Trams
              </p>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-0 z-[-1] rounded-lg bg-gradient-to-r from-[#661FFF] via-[#FF1994] to-[#2D73FF] blur-2xl opacity-50"></div>
          <img
            className="block h-auto w-full max-w-[560px]"
            src={heroImage}
            alt="Task management dashboard with a team"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
