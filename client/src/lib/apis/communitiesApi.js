import { getApiUrl } from "$lib/config.js";
import { authFetch, parseApiResponse } from "$lib/utils/fetchUtils.js";

const getBaseUrl = () => `${getApiUrl()}/api/communities`;

export const getCommunities = async () => {
  const response = await fetch(getBaseUrl());
  return await parseApiResponse(response);
};

export const getCommunity = async (id) => {
  const response = await fetch(`${getBaseUrl()}/${id}`);
  return await parseApiResponse(response);
};

export const addCommunity = async (community) => {
  const response = await authFetch(getBaseUrl(), {
    method: "POST",
    body: JSON.stringify(community),
  });

  return await parseApiResponse(response);
};

export const deleteCommunity = async (id) => {
  const response = await authFetch(`${getBaseUrl()}/${id}`, {
    method: "DELETE",
  });

  return await parseApiResponse(response);
};
