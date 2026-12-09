import { useLayoutEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Footer from "./components/Footer";
import HomePage from "./components/home/HomePage";
import WorkspaceLayout from "./components/layout/WorkspaceLayout";
import { Login } from "./components/Auth/Login";
import { Register } from "./components/Auth/Register";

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
          path="/register"
          element={<Register theme={theme} onToggleTheme={toggleTheme} />}
        />

        <Route
          path="/workspace"
          element={
            <WorkspaceLayout theme={theme} onToggleTheme={toggleTheme} />
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route
            path="overview"
            element={<WorkspacePage title="Overview" />}
          />
          <Route path="tasks" element={<WorkspacePage title="My tasks" />} />
          <Route path="projects" element={<WorkspacePage title="Projects" />} />
          <Route path="team" element={<WorkspacePage title="Team" />} />
          <Route path="settings" element={<WorkspacePage title="Settings" />} />
        </Route>
      </Routes>
      <Footer />
    </BrowserRouter>
  );
};

export default App;