import { browser } from "$app/environment";
import * as communitiesApi from "$lib/apis/communitiesApi.js";

let communityState = $state([]);
let currentCommunity = $state(null);
let loading = $state(false);
let currentLoading = $state(false);
let error = $state("");

const sameId = (a, b) => Number(a) === Number(b);

export const initCommunities = async () => {
  if (!browser) return;

  loading = true;
  error = "";
  try {
    communityState = await communitiesApi.getCommunities();
  } catch (err) {
    error = err.message || "Failed to load communities";
  } finally {
    loading = false;
  }
};

export const initCommunity = async (id) => {
  if (!browser) return null;

  currentLoading = true;
  error = "";
  try {
    const community = await communitiesApi.getCommunity(id);
    currentCommunity = community;

    const index = communityState.findIndex((c) => sameId(c.id, id));
    if (index !== -1) {
      communityState[index] = community;
    } else {
      communityState = [community, ...communityState];
    }

    return community;
  } catch (err) {
    currentCommunity = null;
    error = err.message || "Failed to load community";
    return null;
  } finally {
    currentLoading = false;
  }
};

export const adjustCommunityPostCount = (communityId, delta) => {
  if (currentCommunity && sameId(currentCommunity.id, communityId)) {
    currentCommunity = {
      ...currentCommunity,
      post_count: Math.max(0, (currentCommunity.post_count || 0) + delta),
    };
  }

  const index = communityState.findIndex((c) => sameId(c.id, communityId));
  if (index !== -1) {
    communityState[index] = {
      ...communityState[index],
      post_count: Math.max(0, (communityState[index].post_count || 0) + delta),
    };
  }
};

export const useCommunityState = () => {
  return {
    get communities() {
      return communityState;
    },
    get current() {
      return currentCommunity;
    },
    get loading() {
      return loading;
    },
    get currentLoading() {
      return currentLoading;
    },
    get error() {
      return error;
    },
    async addCommunity(community) {
      const newCommunity = await communitiesApi.addCommunity(community);
      communityState = [newCommunity, ...communityState];
      return newCommunity;
    },
    async removeCommunity(id) {
      await communitiesApi.deleteCommunity(id);
      communityState = communityState.filter((c) => !sameId(c.id, id));
      if (currentCommunity && sameId(currentCommunity.id, id)) {
        currentCommunity = null;
      }
    },
    async getCommunity(id) {
      return await initCommunity(id);
    },
  };
};
