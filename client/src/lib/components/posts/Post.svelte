<script>
  import { goto } from "$app/navigation";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { usePostState } from "$lib/states/postState.svelte.js";
  import { formatAuthor, formatRelativeTime } from "$lib/utils/formatters.js";
  import VoteControl from "$lib/components/ui/VoteControl.svelte";

  let { communityId, postId } = $props();

  const authState = useAuthState();
  const postState = usePostState();

  let post = $derived(
    postState.posts[String(communityId)]?.find((p) => Number(p.id) === Number(postId)) || null,
  );
  let deleting = $state(false);
  let deleteError = $state("");

  const handleDelete = async () => {
    if (!post) return;
    deleteError = "";
    deleting = true;
    try {
      await postState.deletePost(post.id, communityId);
      goto(`/communities/${communityId}`);
    } catch (error) {
      deleteError = error.message || "Failed to delete post.";
      deleting = false;
    }
  };
</script>

{#if post}
  <article class="surface-card p-6">
    <div
      class="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400"
    >
      <a
        href="/communities/{communityId}"
        class="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 font-semibold text-orange-700 transition hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-300 dark:hover:bg-orange-500/25"
      >
        c/{post.community_name || communityId}
      </a>
      <span aria-hidden="true">·</span>
      <span title={post.author_email || ""}>
        Posted by {formatAuthor(post.author_email)}
      </span>
      {#if post.created_at}
        <span aria-hidden="true">·</span>
        <time datetime={post.created_at}>
          {formatRelativeTime(post.created_at)}
        </time>
      {/if}
    </div>

    <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
      {post.title}
    </h1>

    <div
      class="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-slate-200"
    >
      {post.content}
    </div>

    {#if deleteError}
      <div
        role="alert"
        class="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
      >
        {deleteError}
      </div>
    {/if}

    <div
      class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800"
    >
      <div class="flex items-center gap-3">
        <VoteControl
          upvotes={post.upvotes}
          downvotes={post.downvotes}
          userVote={post.user_vote}
          disabled={!authState.user}
          onUpvote={() => postState.upvotePost(post.id, communityId)}
          onDownvote={() => postState.downvotePost(post.id, communityId)}
        />

        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
          {post.comments || 0} {post.comments === 1 ? "comment" : "comments"}
        </span>
      </div>

      {#if authState.user && Number(authState.user.id) === Number(post.created_by)}
        <button
          type="button"
          class="btn-danger"
          disabled={deleting}
          onclick={handleDelete}
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      {/if}
    </div>
  </article>
{:else if postState.postLoading}
  <div class="surface-card animate-pulse space-y-4 p-6">
    <div class="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800"></div>
    <div class="h-7 w-3/4 rounded bg-slate-200 dark:bg-slate-800"></div>
    <div class="space-y-2">
      <div class="h-4 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
      <div class="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800"></div>
    </div>
  </div>
{:else}
  <div class="surface-card p-8 text-center">
    <h1 class="text-xl font-bold text-slate-900 dark:text-white">
      Post not found
    </h1>
    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
      This post may have been deleted or does not exist.
    </p>
    <a href="/communities/{communityId}" class="btn-secondary mt-4">
      Back to Community
    </a>
  </div>
{/if}
