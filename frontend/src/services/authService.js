import {
  ACCESS_TOKEN_STORAGE_KEY,
  api,
  postJson,
} from './api';

export const getAccessToken = () =>
  window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);

export const setAccessToken = (token) => {
  if (token) {
    window.sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
  } else {
    window.sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  }
};

export const clearAccessToken = () => {
  window.sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
};

export const authService = {
  login: async (credentials) => {
    const payload = await postJson('/auth/login', credentials);
    const token = payload?.data?.accessToken || payload?.accessToken || null;
    if (token) {
      setAccessToken(token);
    }
    return payload?.data || payload;
  },

  register: async (userData) => {
    const payload = await postJson('/auth/register', userData);
    const token = payload?.data?.accessToken || payload?.accessToken || null;
    if (token) {
      setAccessToken(token);
    }
    return payload?.data || payload;
  },

  logout: async () => {
    try {
      await api.auth.logout();
    } finally {
      clearAccessToken();
    }
  },

  getMe: async () => {
    const payload = await api.auth.me();
    return payload?.data?.user || payload?.data || payload?.user || payload;
  },

  forgotPassword: async (email) => {
    return postJson('/auth/forgot-password', { email });
  },

  resetPassword: async (token, password) => {
    return postJson(`/auth/reset-password/${token}`, { password });
  },
};
