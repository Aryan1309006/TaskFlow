const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ACCESS_TOKEN_KEY = "taskflow-access-token";

export const apiRequest = (path, options = {}) => {
  const headers = new Headers(options.headers || {});
  const accessToken = window.sessionStorage.getItem(ACCESS_TOKEN_KEY);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
};

export const readApiResponse = async (response) => {
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    const error = new Error(payload.message || "The request failed.");
    error.status = response.status;
    throw error;
  }
  return payload;
};

export const ACCESS_TOKEN_STORAGE_KEY = ACCESS_TOKEN_KEY;
