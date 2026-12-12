import { useLayoutEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import WorkspaceLayout from "./components/layout/WorkspaceLayout";
import { Login } from "./components/Auth/Login";
import { Register } from "./components/Auth/Register";
import Dashboard from "./pages/Dashboard";
import WorkplaceForm from "./components/workplace/WorkplaceForm";
import Workplace from "./components/workplace/Workplace";
import ProjectTasks from "./components/workplace/ProjectTasks";
import Projects from "./components/workplace/Projects";
import Workspaces from "./components/workplace/Workspaces";
import Task from "./components/workplace/Task";
import NotFound from "./components/NotFound";

const WorkspacePage = ({ title }) => (
  <div>
    <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
      {title}
    </h1>
    <p className="mt-2 text-sm text-slate-500">
      Your {title.toLowerCase()} will appear here.
    </p>
  </div>
);



const AppFooter = () => {
  const { pathname } = useLocation();
  return pathname.startsWith("/workspace") ? null : <Footer />;
};

const App = () => {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("taskflow-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage theme={theme} onToggleTheme={toggleTheme} />}
        />
        <Route
          path="/login"
          element={<Login theme={theme} onToggleTheme={toggleTheme} />}
        />

        <Route
          path="/workspaces/new"
          element={<Navigate to="/workspace/workspaces/new" replace />}
        />

        <Route
          path="/register"
          element={<Register theme={theme} onToggleTheme={toggleTheme} />}
        />


        <Route
          path="/workspace"
          element={
            <WorkspaceLayout theme={theme} onToggleTheme={toggleTheme} />
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="workspaces" element={<Workspaces />} />
          <Route path="workspaces/new" element={<WorkplaceForm />} />
          <Route path=":workspaceId" element={<Workplace />} />
          <Route path=":workspaceId/projects" element={<Projects />} />
          <Route
            path=":workspaceId/projects/:projectId"
            element={<ProjectTasks />}
          />
          <Route
            path=":workspaceId/projects/:projectId/tasks/:taskId"
            element={<Task />}
          />
          <Route
            path=":workspaceId/team"
            element={<WorkspacePage title="Team" />}
          />
          <Route
            path=":workspaceId/settings"
            element={<WorkspacePage title="Settings" />}
          />
          <Route path="tasks" element={<Task />} />
          <Route path="profile" element={<WorkspacePage title="Profile" />} />
          <Route
            path="notifications"
            element={<WorkspacePage title="Notifications" />}
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      <AppFooter />
    </BrowserRouter>
  );
};

export default App;
