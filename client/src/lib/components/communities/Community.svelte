<script>
  import { goto } from "$app/navigation";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { useCommunityState } from "$lib/states/communityState.svelte.js";
  import {
    formatAuthor,
    formatRelativeTime,
    getInitial,
  } from "$lib/utils/formatters.js";

  let { communityId } = $props();

  const authState = useAuthState();
  const communityState = useCommunityState();

  let community = $derived(
    communityState.current && Number(communityState.current.id) === Number(communityId)
      ? communityState.current
      : communityState.communities.find((c) => Number(c.id) === Number(communityId)),
  );

  let deleting = $state(false);
  let deleteError = $state("");

  const handleDelete = async () => {
    if (!community) return;
    deleteError = "";
    deleting = true;
    try {
      await communityState.removeCommunity(community.id);
      goto("/communities");
    } catch (error) {
      deleteError = error.message || "Failed to delete community.";
      deleting = false;
    }
  };
</script>

{#if community}
  <section class="surface-card overflow-hidden">
    <div class="h-20 bg-linear-to-r from-orange-600 via-orange-500 to-rose-500"></div>
    <div class="px-6 pb-6">
      <div class="-mt-8 mb-3 flex flex-wrap items-end justify-between gap-4">
        <div class="flex items-end gap-3.5">
          <div
            class="flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-slate-900 text-xl font-bold text-white shadow-sm dark:border-slate-900 dark:bg-orange-600"
          >
            {getInitial(community.name)}
          </div>
          <div class="pb-0.5">
            <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {community.name}
            </h1>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400">
              c/{community.name}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2.5">
          <span
            class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            {community.post_count || 0} {community.post_count === 1 ? "post" : "posts"}
          </span>

          {#if authState.user && Number(authState.user.id) === Number(community.created_by)}
            <button
              type="button"
              class="btn-danger"
              disabled={deleting}
              onclick={handleDelete}
            >
              {deleting ? "Deleting..." : "Delete Community"}
            </button>
          {/if}
        </div>
      </div>

      {#if deleteError}
        <div
          role="alert"
          class="mb-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {deleteError}
        </div>
      {/if}

      <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {community.description}
      </p>

      {#if community.author_email || community.created_at}
        <p class="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Created by {formatAuthor(community.author_email)}
          {#if community.created_at}
            · {formatRelativeTime(community.created_at)}
          {/if}
        </p>
      {/if}
    </div>
  </section>
{:else if communityState.currentLoading}
  <div class="surface-card animate-pulse overflow-hidden">
    <div class="h-20 bg-slate-200 dark:bg-slate-800"></div>
    <div class="space-y-3 p-6">
      <div class="h-6 w-48 rounded bg-slate-200 dark:bg-slate-800"></div>
      <div class="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800"></div>
    </div>
  </div>
{:else}
  <div class="surface-card p-8 text-center">
    <h1 class="text-xl font-bold text-slate-900 dark:text-white">
      Community not found
    </h1>
    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
      This community may have been removed or doesn't exist.
    </p>
    <a href="/communities" class="btn-secondary mt-4">Back to Communities</a>
  </div>
{/if}
