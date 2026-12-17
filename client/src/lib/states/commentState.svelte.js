import { browser } from "$app/environment";
import * as commentsApi from "$lib/apis/commentsApi.js";
import { adjustPostCommentCount } from "$lib/states/postState.svelte.js";

const keyOf = (id) => String(id);
const sameId = (a, b) => Number(a) === Number(b);

let commentState = $state({});
let loadingByPost = $state({});
let error = $state("");

export const initComments = async (postId, communityId) => {
  if (!browser) return;

  const key = keyOf(postId);
  loadingByPost[key] = true;
  error = "";
  try {
    commentState[key] = await commentsApi.getComments(postId, communityId);
  } catch (err) {
    error = err.message || "Failed to load comments";
    commentState[key] = [];
  } finally {
    loadingByPost[key] = false;
  }
};

export const useCommentState = () => {
  return {
    get comments() {
      return commentState;
    },
    get loadingByPost() {
      return loadingByPost;
    },
    get error() {
      return error;
    },

    async addComment(postId, communityId, comment) {
      const key = keyOf(postId);
      const newComment = await commentsApi.addComment(
        postId,
        communityId,
        comment,
      );
      if (!commentState[key]) {
        commentState[key] = [];
      }
      commentState[key] = [...commentState[key], newComment];
      adjustPostCommentCount(postId, communityId, 1);
      return newComment;
    },

    async deleteComment(postId, communityId, commentId) {
      const key = keyOf(postId);
      await commentsApi.deleteComment(postId, communityId, commentId);
      if (commentState[key]) {
        commentState[key] = commentState[key].filter(
          (c) => !sameId(c.id, commentId),
        );
      }
      adjustPostCommentCount(postId, communityId, -1);
    },

    async upvoteComment(postId, communityId, commentId) {
      const key = keyOf(postId);
      const updatedComment = await commentsApi.upvoteComment(
        postId,
        communityId,
        commentId,
      );
      if (commentState[key]) {
        const index = commentState[key].findIndex((c) => sameId(c.id, commentId));
        if (index !== -1) {
          commentState[key][index] = updatedComment;
        }
      }
      return updatedComment;
    },

    async downvoteComment(postId, communityId, commentId) {
      const key = keyOf(postId);
      const updatedComment = await commentsApi.downvoteComment(
        postId,
        communityId,
        commentId,
      );
      if (commentState[key]) {
        const index = commentState[key].findIndex((c) => sameId(c.id, commentId));
        if (index !== -1) {
          commentState[key][index] = updatedComment;
        }
      }
      return updatedComment;
    },
  };
};
