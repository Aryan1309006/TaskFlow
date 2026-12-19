const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ACCESS_TOKEN_KEY = 'taskflow-access-token';

let refreshPromise = null;

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const payload = await res.json().catch(() => null);
        const newToken =
          payload?.data?.accessToken || payload?.accessToken || null;
        if (newToken) {
          window.sessionStorage.setItem(ACCESS_TOKEN_KEY, newToken);
        }
        return newToken;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

export const apiRequest = async (path, options = {}, hasRetried = false) => {
  const headers = new Headers(options.headers || {});
  const accessToken = window.sessionStorage.getItem(ACCESS_TOKEN_KEY);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (
    response.status === 401 &&
    !hasRetried &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh')
  ) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiRequest(path, options, true);
    }
  }

  return response;
};

export const readApiResponse = async (response) => {
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok) {
    const error = new Error(payload.message || 'The request failed.');
    error.status = response.status;
    throw error;
  }
  return payload;
};

export const ACCESS_TOKEN_STORAGE_KEY = ACCESS_TOKEN_KEY;

export const getJson = async (path) => {
  const res = await apiRequest(path, { method: 'GET' });
  return readApiResponse(res);
};

export const postJson = async (path, body) => {
  const res = await apiRequest(path, {
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
  return readApiResponse(res);
};

export const patchJson = async (path, body) => {
  const res = await apiRequest(path, {
    method: 'PATCH',
    body: body ? JSON.stringify(body) : undefined,
  });
  return readApiResponse(res);
};

export const deleteJson = async (path) => {
  const res = await apiRequest(path, { method: 'DELETE' });
  return readApiResponse(res);
};

export const api = {
  auth: {
    me: () => getJson('/auth/me'),
    logout: () => postJson('/auth/logout'),
    refresh: () => postJson('/auth/refresh'),
  },
  users: {
    updateMe: (data) => patchJson('/users/me', data),
    updatePassword: (data) => patchJson('/users/me/password', data),
    uploadAvatar: async (file) => {
      const formData = new FormData();
      formData.append('avatar', file);
      const headers = new Headers();
      const accessToken = window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`);
      }
      const res = await fetch(`${API_BASE_URL}/users/me/avatar`, {
        method: 'POST',
        headers,
        body: formData,
        credentials: 'include',
      });
      return readApiResponse(res);
    },
  },
  workspaces: {
    list: () => getJson('/workspaces'),
    get: (id) => getJson(`/workspaces/${id}`),
    create: (data) => postJson('/workspaces', data),
    update: (id, data) => patchJson(`/workspaces/${id}`, data),
    remove: (id) => deleteJson(`/workspaces/${id}`),
    members: (id) => getJson(`/workspaces/${id}/members`),
    updateMemberRole: (workspaceId, userId, role) =>
      patchJson(`/workspaces/${workspaceId}/members/${userId}`, { role }),
    removeMember: (workspaceId, userId) =>
      deleteJson(`/workspaces/${workspaceId}/members/${userId}`),
    leave: (id) => postJson(`/workspaces/${id}/leave`, {}),
    invite: (workspaceId, data) =>
      postJson(`/workspaces/${workspaceId}/invitations`, data),
  },
  projects: {
    listByWorkspace: (workspaceId) =>
      getJson(`/workspaces/${workspaceId}/projects`),
    get: (id) => getJson(`/projects/${id}`),
    create: (workspaceId, data) =>
      postJson(`/workspaces/${workspaceId}/projects`, data),
    update: (id, data) => patchJson(`/projects/${id}`, data),
    remove: (id) => deleteJson(`/projects/${id}`),
    leave: (id) => postJson(`/projects/${id}/leave`, {}),
    members: (id) => getJson(`/projects/${id}/members`),
    activities: (id, params = '') =>
      getJson(`/projects/${id}/activities${params}`),
  },
  tasks: {
    listByProject: (projectId, params = '') =>
      getJson(`/projects/${projectId}/tasks${params}`),
    mine: (params = '') => getJson(`/tasks/mine${params}`),
    get: (id) => getJson(`/tasks/${id}`),
    create: (projectId, data) => postJson(`/projects/${projectId}/tasks`, data),
    update: (id, data) => patchJson(`/tasks/${id}`, data),
    remove: (id) => deleteJson(`/tasks/${id}`),
    move: (id, status, position) =>
      patchJson(`/tasks/${id}/move`, { status, position }),
    assign: (id, assignee) => patchJson(`/tasks/${id}/assignee`, { assignee }),
    comments: (id) => getJson(`/tasks/${id}/comments`),
    addComment: (id, content) => postJson(`/tasks/${id}/comments`, { content }),
    updateComment: (commentId, content) =>
      patchJson(`/comments/${commentId}`, { content }),
    deleteComment: (commentId) => deleteJson(`/comments/${commentId}`),
  },
  invitations: {
    validate: (token) => getJson(`/invitations/${token}`),
    accept: (token) => postJson(`/invitations/${token}/accept`, {}),
    decline: (token) => postJson(`/invitations/${token}/decline`, {}),
  },
  notifications: {
    list: (params = '') => getJson(`/notifications${params}`),
    markRead: (id) => patchJson(`/notifications/${id}/read`),
    markAllRead: () => patchJson('/notifications/read-all'),
    remove: (id) => deleteJson(`/notifications/${id}`),
  },
  analytics: {
    overview: (query) => getJson(`/analytics/overview?${query}`),
    tasksByStatus: (query) => getJson(`/analytics/tasks-by-status?${query}`),
    tasksByPriority: (query) =>
      getJson(`/analytics/tasks-by-priority?${query}`),
    completionTrend: (query) =>
      getJson(`/analytics/completion-trend?${query}`),
    teamWorkload: (query) => getJson(`/analytics/team-workload?${query}`),
  },
};
