import { browser } from "$app/environment";
import { useAuthState } from "$lib/states/authState.svelte.js";

const authState = useAuthState();

export const parseApiResponse = async (response) => {
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || `Request failed (${response.status})`,
    );
  }

  return data;
};

export const authFetch = async (url, options = {}) => {
  if (!browser) {
    throw new Error("Authenticated fetch can only be used in the browser");
  }

  const token = authState.token;
  if (!token) {
    throw new Error("Please log in to perform this action.");
  }

  const headers = {
    ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    authState.logout();
    window.location.href = "/auth/login";
    throw new Error("Session expired. Please log in again.");
  }

  return response;
};

export const optionalAuthFetch = async (url, options = {}) => {
  const headers = { ...options.headers };

  if (browser && authState.token) {
    headers.Authorization = `Bearer ${authState.token}`;
  }

  return await fetch(url, {
    ...options,
    headers,
  });
};
