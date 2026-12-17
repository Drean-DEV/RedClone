import { getApiUrl } from "$lib/config.js";

export const login = async (credentials) => {
  return await fetch(`${getApiUrl()}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
};

export const register = async (user) => {
  return await fetch(`${getApiUrl()}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(user),
  });
};
