<script>
  import { untrack } from "svelte";
  import {
    initCommunities,
    useCommunityState,
  } from "$lib/states/communityState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import CommunityForm from "$lib/components/communities/CommunityForm.svelte";
  import CommunityList from "$lib/components/communities/CommunityList.svelte";

  const authState = useAuthState();
  const communityState = useCommunityState();

  let showCreateForm = $state(false);
  let searchQuery = $state("");

  $effect(() => {
    untrack(() => {
      initCommunities();
    });
  });
</script>

<svelte:head>
  <title>Communities — RedClone</title>
</svelte:head>

<div class="space-y-6">
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Communities
        {#if !communityState.loading}
          <span class="ml-1.5 text-base font-medium text-slate-500 dark:text-slate-400">
            ({communityState.communities.length})
          </span>
        {/if}
      </h1>
      <p class="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
        Browse topic hubs or start a new space for discussion.
      </p>
    </div>

    {#if authState.user}
      <button
        type="button"
        onclick={() => (showCreateForm = !showCreateForm)}
        class={showCreateForm ? "btn-secondary" : "btn-primary"}
      >
        {showCreateForm ? "Close Form" : "Create Community"}
      </button>
    {:else}
      <a href="/auth/login" class="btn-secondary">
        Log in to Create
      </a>
    {/if}
  </div>

  {#if showCreateForm && authState.user}
    <CommunityForm
      onCreated={() => (showCreateForm = false)}
      onCancel={() => (showCreateForm = false)}
    />
  {/if}

  {#if communityState.communities.length > 0}
    <div class="relative">
      <svg
        class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
          clip-rule="evenodd"
        />
      </svg>
      <input
        type="search"
        bind:value={searchQuery}
        placeholder="Filter communities by name or description..."
        aria-label="Filter communities"
        class="field-input pl-10"
      />
    </div>
  {/if}

  <CommunityList {searchQuery} />
</div>
