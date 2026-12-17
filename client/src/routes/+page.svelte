<script>
  import { untrack } from "svelte";
  import { initHomePage } from "$lib/states/homePageState.svelte.js";
  import {
    initCommunities,
    useCommunityState,
  } from "$lib/states/communityState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { getInitial } from "$lib/utils/formatters.js";
  import HomePageList from "$lib/components/homePage/HomePageList.svelte";

  const authState = useAuthState();
  const communityState = useCommunityState();

  let sortBy = $state("newest");
  let featuredCommunities = $derived(communityState.communities.slice(0, 6));

  $effect(() => {
    const _userId = authState.user?.id;
    untrack(() => {
      initHomePage();
      initCommunities();
    });
  });
</script>

<svelte:head>
  <title>Home — RedClone</title>
</svelte:head>

<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
  <div class="space-y-5 lg:col-span-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Home Feed
        </h1>
        <p class="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Latest discussions across all communities
        </p>
      </div>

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
    </div>

    <HomePageList {sortBy} />
  </div>

  <aside class="space-y-5 lg:col-span-4">
    <div class="surface-card overflow-hidden">
      <div class="h-12 bg-linear-to-r from-orange-600 via-orange-500 to-rose-500"></div>
      <div class="p-5">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">
          Welcome to RedClone
        </h2>
        <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Discover topic-based communities, share posts, vote on content, and join discussions.
        </p>
        <div class="mt-4 flex flex-col gap-2">
          <a href="/communities" class="btn-primary w-full">
            Explore Communities
          </a>
          {#if !authState.user}
            <a href="/auth/register" class="btn-secondary w-full">
              Create an Account
            </a>
          {/if}
        </div>
      </div>
    </div>

    <div class="surface-card p-5">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
          Communities
        </h2>
        <a
          href="/communities"
          class="text-xs font-semibold text-orange-600 hover:underline dark:text-orange-400"
        >
          View all
        </a>
      </div>

      {#if communityState.loading && featuredCommunities.length === 0}
        <div class="space-y-2.5">
          {#each [1, 2, 3] as idx (idx)}
            <div class="flex animate-pulse items-center gap-2.5 py-1">
              <div class="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800"></div>
              <div class="h-4 flex-1 rounded bg-slate-200 dark:bg-slate-800"></div>
            </div>
          {/each}
        </div>
      {:else if featuredCommunities.length === 0}
        <p class="text-xs text-slate-500 dark:text-slate-400">
          No communities created yet.
        </p>
      {:else}
        <ul class="divide-y divide-slate-100 dark:divide-slate-800">
          {#each featuredCommunities as community (community.id)}
            <li class="py-2 first:pt-0 last:pb-0">
              <a
                href="/communities/{community.id}"
                class="group flex items-center justify-between gap-3 rounded-lg py-1 transition"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <span
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-orange-500 to-rose-600 text-xs font-bold text-white"
                  >
                    {getInitial(community.name)}
                  </span>
                  <span
                    class="truncate text-sm font-medium text-slate-800 transition group-hover:text-orange-600 dark:text-slate-200 dark:group-hover:text-orange-400"
                  >
                    c/{community.name}
                  </span>
                </div>
                <span class="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                  {community.post_count || 0}
                </span>
              </a>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </aside>
</div>
