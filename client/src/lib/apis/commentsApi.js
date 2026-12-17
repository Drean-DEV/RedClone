import { getApiUrl } from "$lib/config.js";
import {
  authFetch,
  optionalAuthFetch,
  parseApiResponse,
} from "$lib/utils/fetchUtils.js";

export const getComments = async (postId, communityId) => {
  const response = await optionalAuthFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}/comments`,
  );
  return await parseApiResponse(response);
};

export const addComment = async (postId, communityId, comment) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}/comments`,
    {
      method: "POST",
      body: JSON.stringify(comment),
    },
  );
  return await parseApiResponse(response);
};

export const deleteComment = async (postId, communityId, commentId) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}/comments/${commentId}`,
    {
      method: "DELETE",
    },
  );
  return await parseApiResponse(response);
};

export const upvoteComment = async (postId, communityId, commentId) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}/comments/${commentId}/upvote`,
    {
      method: "POST",
    },
  );
  return await parseApiResponse(response);
};

export const downvoteComment = async (postId, communityId, commentId) => {
  const response = await authFetch(
    `${getApiUrl()}/api/communities/${communityId}/posts/${postId}/comments/${commentId}/downvote`,
    {
      method: "POST",
    },
  );
  return await parseApiResponse(response);
};
