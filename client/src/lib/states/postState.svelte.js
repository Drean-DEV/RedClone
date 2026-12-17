import { browser } from "$app/environment";
import * as postsApi from "$lib/apis/postsApi.js";
import { adjustCommunityPostCount } from "$lib/states/communityState.svelte.js";
import {
  adjustHomePageCommentCount,
  removeHomePagePost,
  syncHomePagePost,
} from "$lib/states/homePageState.svelte.js";

const keyOf = (id) => String(id);
const sameId = (a, b) => Number(a) === Number(b);

let postState = $state({});
let loadingByCommunity = $state({});
let postLoading = $state(false);
let error = $state("");

export const initPosts = async (communityId) => {
  if (!browser) return;

  const key = keyOf(communityId);
  loadingByCommunity[key] = true;
  error = "";
  try {
    postState[key] = await postsApi.getPosts(communityId);
  } catch (err) {
    error = err.message || "Failed to load posts";
    postState[key] = [];
  } finally {
    loadingByCommunity[key] = false;
  }
};

export const initPost = async (postId, communityId) => {
  if (!browser) return null;

  const key = keyOf(communityId);
  postLoading = true;
  error = "";
  try {
    const fetchedPost = await postsApi.getPost(postId, communityId);

    if (!postState[key]) {
      postState[key] = [];
    }

    const index = postState[key].findIndex((p) => sameId(p.id, postId));
    if (index !== -1) {
      postState[key][index] = fetchedPost;
    } else {
      postState[key] = [fetchedPost, ...postState[key]];
    }

    return fetchedPost;
  } catch (err) {
    error = err.message || "Post not found";
    return null;
  } finally {
    postLoading = false;
  }
};

const replacePostInState = (communityId, updatedPost) => {
  const key = keyOf(communityId);
  if (!postState[key]) {
    postState[key] = [updatedPost];
    return;
  }

  const index = postState[key].findIndex((p) => sameId(p.id, updatedPost.id));
  if (index !== -1) {
    postState[key][index] = updatedPost;
  } else {
    postState[key] = [updatedPost, ...postState[key]];
  }
};

export const adjustPostCommentCount = (postId, communityId, delta) => {
  const key = keyOf(communityId);
  if (postState[key]) {
    const index = postState[key].findIndex((p) => sameId(p.id, postId));
    if (index !== -1) {
      postState[key][index] = {
        ...postState[key][index],
        comments: Math.max(0, (postState[key][index].comments || 0) + delta),
      };
    }
  }
  adjustHomePageCommentCount(postId, delta);
};

export const usePostState = () => {
  return {
    get posts() {
      return postState;
    },
    get loadingByCommunity() {
      return loadingByCommunity;
    },
    get postLoading() {
      return postLoading;
    },
    get error() {
      return error;
    },

    async addPost(post, communityId) {
      const key = keyOf(communityId);
      const newPost = await postsApi.addPost(post, communityId);
      if (!postState[key]) {
        postState[key] = [];
      }
      postState[key] = [newPost, ...postState[key]];
      adjustCommunityPostCount(communityId, 1);
      return newPost;
    },

    async deletePost(postId, communityId) {
      const key = keyOf(communityId);
      await postsApi.deletePost(postId, communityId);
      if (postState[key]) {
        postState[key] = postState[key].filter((p) => !sameId(p.id, postId));
      }
      adjustCommunityPostCount(communityId, -1);
      removeHomePagePost(postId);
    },

    async getPost(postId, communityId) {
      return await initPost(postId, communityId);
    },

    async upvotePost(postId, communityId) {
      const updatedPost = await postsApi.upvotePost(postId, communityId);
      replacePostInState(communityId, updatedPost);
      syncHomePagePost(updatedPost);
      return updatedPost;
    },

    async downvotePost(postId, communityId) {
      const updatedPost = await postsApi.downvotePost(postId, communityId);
      replacePostInState(communityId, updatedPost);
      syncHomePagePost(updatedPost);
      return updatedPost;
    },
  };
};
