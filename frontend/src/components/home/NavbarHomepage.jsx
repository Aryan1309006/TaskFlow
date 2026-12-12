import { useState } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "../ThemeToggle";
import logoLight from "../../assets/logo/task-flow-light.svg";
import logoDark from "../../assets/logo/task-flow-dark.svg";

const NavbarHomepage = ({ theme, onToggleTheme }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeNavbar = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-white/25 bg-white/70 p-4 backdrop-blur dark:border-slate-700/50 dark:bg-slate-950/80">
      <Link to="/" aria-label="TaskFlow home">
        <img
          src={logoLight}
          alt="TaskFlow logo"
          className="h-8 w-auto dark:hidden"
        />
        <img
          src={logoDark}
          alt="TaskFlow logo"
          className="hidden h-8 w-auto dark:block"
        />
      </Link>
      <ul
        id="menu"
        className={`fixed inset-0 z-[60] flex h-screen w-full flex-col items-center justify-center gap-8 bg-white/95 text-base font-medium transition-transform duration-300 max-md:backdrop-blur md:static md:z-auto md:h-auto md:w-auto md:translate-x-0 md:flex-row md:bg-transparent md:text-sm md:transition-none md:dark:bg-transparent dark:text-slate-100 max-md:dark:bg-slate-900/95 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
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
          <Link to="/workspace">Workspace</Link>
        </li>

        <li className="md:hidden">
          <Link
            to="/login"
            onClick={closeNavbar}
            className="rounded-lg border border-slate-300 px-5 py-2 dark:border-slate-700"
          >
            Login
          </Link>
        </li>
        <li className="md:hidden">
          <Link
            to="/register"
            onClick={closeNavbar}
            className="rounded-lg bg-violet-600 px-5 py-2 text-white hover:bg-violet-700"
          >
            Get started
          </Link>
        </li>
        <li className="md:hidden">
          <button
            id="close-menu"
            type="button"
            aria-label="Close navigation menu"
            onClick={closeNavbar}
            className="rounded-md bg-gray-800 p-2 font-medium text-white transition hover:bg-black dark:bg-slate-700 dark:hover:bg-slate-600"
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
        </li>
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
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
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
          to="/login"
          className="max-md:hidden px-5 py-2 rounded-lg border border-gray-300 dark:border-slate-700 dark:text-slate-100"
        >
          Sign In
        </Link>
        <Link
          to="/register"
          className="max-md:hidden px-5 py-2 text-white bg-violet-500 hover:bg-violet-700 transition rounded-lg"
        >
          Get started
        </Link>
      </div>
    </nav>
  );
};

export default NavbarHomepage;
