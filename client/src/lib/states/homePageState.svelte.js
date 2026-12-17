import { browser } from "$app/environment";
import * as postsApi from "$lib/apis/postsApi.js";

const sameId = (a, b) => Number(a) === Number(b);

let homePageState = $state({
  posts: [],
  loading: false,
  error: "",
});

export const initHomePage = async () => {
  if (!browser) return;

  homePageState.loading = true;
  homePageState.error = "";
  try {
    homePageState.posts = await postsApi.getHomepage();
  } catch (error) {
    console.error("Error fetching homepage posts:", error);
    homePageState.error = error.message || "Failed to fetch homepage posts";
    homePageState.posts = [];
  } finally {
    homePageState.loading = false;
  }
};

export const syncHomePagePost = (updatedPost) => {
  const index = homePageState.posts.findIndex((p) => sameId(p.id, updatedPost.id));
  if (index !== -1) {
    homePageState.posts[index] = updatedPost;
  }
};

export const removeHomePagePost = (postId) => {
  homePageState.posts = homePageState.posts.filter((p) => !sameId(p.id, postId));
};

export const adjustHomePageCommentCount = (postId, delta) => {
  const index = homePageState.posts.findIndex((p) => sameId(p.id, postId));
  if (index !== -1) {
    homePageState.posts[index] = {
      ...homePageState.posts[index],
      comments: Math.max(0, (homePageState.posts[index].comments || 0) + delta),
    };
  }
};

export const useHomePageState = () => {
  return {
    get posts() {
      return homePageState.posts;
    },
    get loading() {
      return homePageState.loading;
    },
    get error() {
      return homePageState.error;
    },
    async upvotePost(postId, communityId) {
      const updatedPost = await postsApi.upvotePost(postId, communityId);
      syncHomePagePost(updatedPost);
      return updatedPost;
    },
    async downvotePost(postId, communityId) {
      const updatedPost = await postsApi.downvotePost(postId, communityId);
      syncHomePagePost(updatedPost);
      return updatedPost;
    },
  };
};
