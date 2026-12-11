import { Outlet } from "react-router-dom";
import Footer from "../Footer";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const WorkspaceLayout = ({ theme, onToggleTheme }) => {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-200">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <Navbar theme={theme} onToggleTheme={onToggleTheme} />

        <section className="flex-1">
          <Outlet />
        </section>
        <Footer />
      </main>
    </div>
  );
};

export default WorkspaceLayout;
