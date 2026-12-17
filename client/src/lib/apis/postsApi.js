import { getApiUrl } from "$lib/config.js";
import {
  authFetch,
  optionalAuthFetch,
  parseApiResponse,
} from "$lib/utils/fetchUtils.js";

export const getPosts = async (communityId) => {
  const response = await optionalAuthFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts`,
  );
  return await parseApiResponse(response);
};

export const getPost = async (postId, communityId) => {
  const response = await optionalAuthFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}`,
  );
  return await parseApiResponse(response);
};

export const addPost = async (post, communityId) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts`,
    {
      method: "POST",
      body: JSON.stringify(post),
    },
  );
  return await parseApiResponse(response);
};

export const deletePost = async (postId, communityId) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}`,
    {
      method: "DELETE",
    },
  );
  return await parseApiResponse(response);
};

export const upvotePost = async (postId, communityId) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}/upvote`,
    {
      method: "POST",
    },
  );
  return await parseApiResponse(response);
};

export const downvotePost = async (postId, communityId) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}/downvote`,
    {
      method: "POST",
    },
  );
  return await parseApiResponse(response);
};

export const getHomepage = async () => {
  const response = await optionalAuthFetch(`${getApiUrl()}/api/homepage`);
  return await parseApiResponse(response);
};
