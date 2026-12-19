import { useLayoutEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import Footer from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import HomePage from './pages/HomePage';
import WorkspaceLayout from './components/layout/WorkspaceLayout';
import { Login } from './components/Auth/Login';
import { Register } from './components/Auth/Register';
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/Auth/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import WorkplaceForm from './pages/WorkplaceForm';
import Workplace from './pages/Workplace';
import ProjectTasks from './pages/ProjectTasks';
import Workspaces from './pages/Workspaces';
import Task from './pages/Task';
import Settings from './pages/Settings';
import NotFound from './components/NotFound';
import ProjectsPage from './pages/ProjectsPage';
import TasksPage from './pages/TasksPage';
import AddTask from './components/workplace/task/AddTask';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Team from './pages/Team';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import InvitationPage from './pages/InvitationPage';

const AppFooter = () => {
  const { pathname } = useLocation();
  return pathname.startsWith('/app') ? null : <Footer />;
};

const App = () => {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem('taskflow-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <AuthProvider>
      <WorkspaceProvider>
        <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage theme={theme} onToggleTheme={toggleTheme} />}
        />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login theme={theme} onToggleTheme={toggleTheme} />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/workspaces/new"
          element={<Navigate to="/app/workspaces/new" replace />}
        />

        <Route
          path="/settings/profile"
          element={<Navigate to="/app/settings/profile" replace />}
        />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register theme={theme} onToggleTheme={toggleTheme} />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPassword />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <PublicOnlyRoute>
              <ResetPassword />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/invitations/:token"
          element={
            <ProtectedRoute>
              <InvitationPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <WorkspaceLayout theme={theme} onToggleTheme={toggleTheme} />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="workspaces" element={<Workspaces />} />
          <Route path="workspaces/new" element={<WorkplaceForm />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="tasks" element={<TasksPage />}>
            <Route path="new" element={<AddTask />} />
          </Route>
          <Route path=":workspaceId" element={<Workplace />} />
          <Route path=":workspaceId/projects" element={<ProjectsPage />} />
          <Route
            path=":workspaceId/projects/:projectId"
            element={<ProjectTasks />}
          >
            <Route path="tasks/new" element={<AddTask />} />
          </Route>
          <Route
            path=":workspaceId/projects/:projectId/tasks/:taskId"
            element={<Task />}
          />
          <Route path="team" element={<Team />} />
          <Route path="settings" element={<Settings />} />
          <Route path=":workspaceId/team" element={<Team />} />
          <Route path=":workspaceId/settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings/profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      <AppFooter />
        </BrowserRouter>
      </WorkspaceProvider>
    </AuthProvider>
  );
};

export default App;
