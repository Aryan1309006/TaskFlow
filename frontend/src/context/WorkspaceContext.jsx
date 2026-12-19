/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
/* eslint-disable react-refresh/only-export-components */
import { api } from '../services/api';
/* eslint-disable react-refresh/only-export-components */
import { useAuth } from './AuthContext';

const ACTIVE_WORKSPACE_KEY = 'taskflow-active-workspace';
const WorkspaceContext = createContext(null);

export const WorkspaceProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(() =>
    window.localStorage.getItem(ACTIVE_WORKSPACE_KEY)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeWorkspaceError, setActiveWorkspaceError] = useState('');

  const refreshWorkspaces = useCallback(async () => {
    if (!isAuthenticated) {
      setWorkspaces([]);
      setIsLoading(false);
      setActiveWorkspaceError('');
      return [];
    }

    setIsLoading(true);
    setError('');
    try {
      const payload = await api.workspaces.list();
      const list = payload?.data?.workspaces || payload?.data || payload || [];
      const normalized = Array.isArray(list) ? list : [];
      setWorkspaces(normalized);

      if (activeWorkspaceId) {
        const exists = normalized.some((w) => w._id === activeWorkspaceId);
        setActiveWorkspaceError(
          exists
            ? ''
            : 'Your saved workspace is unavailable. Select a workspace to continue.'
        );
      } else if (normalized.length > 0) {
        const firstId = normalized[0]._id;
        setActiveWorkspaceId(firstId);
        window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, firstId);
        setActiveWorkspaceError('');
      } else {
        setActiveWorkspaceError('');
      }
      return normalized;
    } catch (err) {
      setError(err.message || 'Failed to load workspaces.');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, activeWorkspaceId]);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      return undefined;
    }

    api.workspaces
      .list()
      .then((payload) => {
        if (!active) return;
        const list =
          payload?.data?.workspaces || payload?.data || payload || [];
        const normalized = Array.isArray(list) ? list : [];
        setWorkspaces(normalized);
        setError('');
        if (activeWorkspaceId) {
          const exists = normalized.some((w) => w._id === activeWorkspaceId);
          setActiveWorkspaceError(
            exists
              ? ''
              : 'Your saved workspace is unavailable. Select a workspace to continue.'
          );
        } else if (normalized.length > 0) {
          const firstId = normalized[0]._id;
          setActiveWorkspaceId(firstId);
          window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, firstId);
          setActiveWorkspaceError('');
        } else {
          setActiveWorkspaceError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Failed to load workspaces.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, activeWorkspaceId]);

  const setActiveWorkspace = useCallback((workspaceOrId) => {
    const id =
      typeof workspaceOrId === 'string' ? workspaceOrId : workspaceOrId?._id;
    if (id) {
      setActiveWorkspaceId(id);
      window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, id);
      setActiveWorkspaceError('');
    } else {
      setActiveWorkspaceId(null);
      window.localStorage.removeItem(ACTIVE_WORKSPACE_KEY);
      setActiveWorkspaceError('');
    }
  }, []);

  const activeWorkspace = useMemo(
    () =>
      workspaces.find((workspace) => workspace._id === activeWorkspaceId) ||
      (!activeWorkspaceId ? workspaces[0] : null),
    [workspaces, activeWorkspaceId]
  );

  const createWorkspace = useCallback(
    async (data) => {
      const payload = await api.workspaces.create(data);
      const created = payload?.data?.workspace || payload?.data || payload;
      await refreshWorkspaces();
      if (created?._id) {
        setActiveWorkspace(created._id);
      }
      return created;
    },
    [refreshWorkspaces, setActiveWorkspace]
  );

  const updateWorkspace = useCallback(
    async (id, data) => {
      const payload = await api.workspaces.update(id, data);
      await refreshWorkspaces();
      return payload?.data?.workspace || payload?.data || payload;
    },
    [refreshWorkspaces]
  );

  const removeWorkspace = useCallback(
    async (id) => {
      await api.workspaces.remove(id);
      await refreshWorkspaces();
    },
    [refreshWorkspaces]
  );

  const value = useMemo(
    () => ({
      workspaces,
      activeWorkspace,
      activeWorkspaceId,
      setActiveWorkspace,
      isLoading,
      error,
      activeWorkspaceError,
      refreshWorkspaces,
      createWorkspace,
      updateWorkspace,
      removeWorkspace,
    }),
    [
      workspaces,
      activeWorkspace,
      activeWorkspaceId,
      setActiveWorkspace,
      isLoading,
      error,
      activeWorkspaceError,
      refreshWorkspaces,
      createWorkspace,
      updateWorkspace,
      removeWorkspace,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
