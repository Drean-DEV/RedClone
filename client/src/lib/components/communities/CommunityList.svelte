<script>
  import { useCommunityState } from "$lib/states/communityState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import {
    formatAuthor,
    formatRelativeTime,
    getInitial,
  } from "$lib/utils/formatters.js";

  let { searchQuery = "" } = $props();

  const communityState = useCommunityState();
  const authState = useAuthState();

  let deletingId = $state(null);
  let deleteError = $state("");

  let filteredCommunities = $derived.by(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return communityState.communities;
    return communityState.communities.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        (c.description || "").toLowerCase().includes(query),
    );
  });

  const handleDelete = async (id) => {
    deleteError = "";
    deletingId = id;
    try {
      await communityState.removeCommunity(id);
    } catch (error) {
      deleteError = error.message || "Failed to delete community.";
    } finally {
      deletingId = null;
    }
  };
</script>

{#if deleteError}
  <div
    role="alert"
    class="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
  >
    {deleteError}
  </div>
{/if}

{#if communityState.loading}
  <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
    {#each [1, 2, 3, 4] as idx (idx)}
      <div class="surface-card animate-pulse p-5">
        <div class="mb-3 flex items-center gap-3">
          <div class="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800"></div>
          <div class="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800"></div>
        </div>
        <div class="h-4 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
      </div>
    {/each}
  </div>
{:else if communityState.error}
  <div
    role="alert"
    class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
  >
    {communityState.error}
  </div>
{:else if communityState.communities.length === 0}
  <div class="surface-card px-6 py-12 text-center">
    <p class="text-base font-semibold text-slate-800 dark:text-slate-200">
      No communities yet
    </p>
    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
      {#if authState.user}
        Click "Create Community" above to launch the very first community.
      {:else}
        <a href="/auth/login" class="font-medium text-orange-600 hover:underline dark:text-orange-400">
          Log in
        </a>
        to create the first community.
      {/if}
    </p>
  </div>
{:else if filteredCommunities.length === 0}
  <div class="surface-card px-6 py-10 text-center">
    <p class="text-base font-semibold text-slate-800 dark:text-slate-200">
      No matching communities
    </p>
    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
      Try a different search term or create a new community.
    </p>
  </div>
{:else}
  <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
    {#each filteredCommunities as community (community.id)}
      <article
        class="surface-card flex flex-col justify-between p-5 transition hover:border-slate-300 dark:hover:border-slate-700"
      >
        <div>
          <div class="flex items-start justify-between gap-3">
            <a
              href="/communities/{community.id}"
              class="group flex min-w-0 items-center gap-3"
            >
              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-orange-500 to-rose-600 text-sm font-bold text-white shadow-xs"
              >
                {getInitial(community.name)}
              </div>
              <div class="min-w-0">
                <h2
                  class="truncate text-base font-bold text-slate-900 transition group-hover:text-orange-600 dark:text-slate-100 dark:group-hover:text-orange-400"
                >
                  {community.name}
                </h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  c/{community.name}
                </p>
              </div>
            </a>

            <span
              class="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {community.post_count || 0} {community.post_count === 1 ? "post" : "posts"}
            </span>
          </div>

          <p
            class="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
          >
            {community.description}
          </p>
        </div>

        <div
          class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400"
        >
          <span>
            Created by {formatAuthor(community.author_email)}
            {#if community.created_at}
              · {formatRelativeTime(community.created_at)}
            {/if}
          </span>

          {#if authState.user && Number(community.created_by) === Number(authState.user.id)}
            <button
              type="button"
              class="btn-danger"
              disabled={deletingId === community.id}
              onclick={() => handleDelete(community.id)}
            >
              {deletingId === community.id ? "Deleting..." : "Delete"}
            </button>
          {/if}
        </div>
      </article>
    {/each}
  </div>
{/if}
