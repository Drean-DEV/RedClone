<script>
  import { untrack } from "svelte";
  import { page } from "$app/state";
  import {
    initCommunity,
    useCommunityState,
  } from "$lib/states/communityState.svelte.js";
  import { initPosts } from "$lib/states/postState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import Community from "$lib/components/communities/Community.svelte";
  import PostForm from "$lib/components/posts/PostForm.svelte";
  import PostList from "$lib/components/posts/PostList.svelte";

  const authState = useAuthState();
  const communityState = useCommunityState();

  let communityId = $derived(page.params.communityId);
  let community = $derived(
    communityState.current && Number(communityState.current.id) === Number(communityId)
      ? communityState.current
      : communityState.communities.find((c) => Number(c.id) === Number(communityId)),
  );

  let showCreateForm = $state(false);
  let sortBy = $state("newest");

  $effect(() => {
    const id = communityId;
    const _userId = authState.user?.id;
    untrack(() => {
      showCreateForm = false;
      initCommunity(id);
      initPosts(id);
    });
  });
</script>

<svelte:head>
  <title>{community ? `c/${community.name}` : "Community"} — RedClone</title>
</svelte:head>

<div class="space-y-6">
  <nav
    aria-label="Breadcrumb"
    class="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"
  >
    <a href="/communities" class="transition hover:text-orange-600 dark:hover:text-orange-400">
      Communities
    </a>
    <span aria-hidden="true">/</span>
    <span class="truncate text-slate-700 dark:text-slate-200">
      {community ? `c/${community.name}` : `#${communityId}`}
    </span>
  </nav>

  <Community {communityId} />

  {#if community}
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div
        role="group"
        aria-label="Sort posts"
        class="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
      >
        <button
          type="button"
          onclick={() => (sortBy = "newest")}
          class="rounded-md px-3 py-1 text-xs font-semibold transition {sortBy === 'newest'
            ? 'bg-orange-600 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'}"
        >
          Newest
        </button>
        <button
          type="button"
          onclick={() => (sortBy = "top")}
          class="rounded-md px-3 py-1 text-xs font-semibold transition {sortBy === 'top'
            ? 'bg-orange-600 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'}"
        >
          Top Voted
        </button>
      </div>

      {#if authState.user}
        <button
          type="button"
          onclick={() => (showCreateForm = !showCreateForm)}
          class={showCreateForm ? "btn-secondary" : "btn-primary"}
        >
          {showCreateForm ? "Close Form" : "Create Post"}
        </button>
      {:else}
        <a href="/auth/login" class="btn-secondary text-xs">
          Log in to Post
        </a>
      {/if}
    </div>

    {#if showCreateForm && authState.user}
      <PostForm
        {communityId}
        onCreated={() => (showCreateForm = false)}
        onCancel={() => (showCreateForm = false)}
      />
    {/if}

    <PostList {communityId} {sortBy} />
  {/if}
</div>
