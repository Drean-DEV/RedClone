<script>
  import { useCommentState } from "$lib/states/commentState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { formatAuthor, formatRelativeTime } from "$lib/utils/formatters.js";
  import VoteControl from "$lib/components/ui/VoteControl.svelte";

  let { communityId, postId } = $props();

  const authState = useAuthState();
  const commentState = useCommentState();

  let comments = $derived(commentState.comments[String(postId)] || []);
  let isLoading = $derived(commentState.loadingByPost[String(postId)] ?? false);
  let deletingId = $state(null);
  let deleteError = $state("");

  const handleDelete = async (commentId) => {
    deleteError = "";
    deletingId = commentId;
    try {
      await commentState.deleteComment(postId, communityId, commentId);
    } catch (error) {
      deleteError = error.message || "Failed to delete comment.";
    } finally {
      deletingId = null;
    }
  };
</script>

<section class="space-y-4">
  <h2 class="text-base font-bold text-slate-900 dark:text-white">
    Comments
    <span class="ml-1 text-sm font-medium text-slate-500 dark:text-slate-400">
      ({comments.length})
    </span>
  </h2>

  {#if deleteError}
    <div
      role="alert"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
    >
      {deleteError}
    </div>
  {/if}

  {#if isLoading}
    <div class="space-y-3">
      {#each [1, 2] as idx (idx)}
        <div class="surface-card animate-pulse p-4">
          <div class="mb-2 h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div class="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800"></div>
        </div>
      {/each}
    </div>
  {:else if comments.length === 0}
    <div class="surface-card px-6 py-8 text-center">
      <p class="text-sm text-slate-500 dark:text-slate-400">
        No comments yet. Be the first to share your thoughts!
      </p>
    </div>
  {:else}
    <div class="space-y-3">
      {#each comments as comment (comment.id)}
        <article
          class="surface-card border-l-4 border-l-slate-300 p-4 dark:border-l-slate-700"
        >
          <div
            class="mb-2 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400"
          >
            <span
              class="font-semibold text-slate-700 dark:text-slate-200"
              title={comment.author_email || ""}
            >
              {formatAuthor(comment.author_email)}
            </span>
            {#if comment.created_at}
              <span aria-hidden="true">·</span>
              <time datetime={comment.created_at}>
                {formatRelativeTime(comment.created_at)}
              </time>
            {/if}
          </div>

          <p
            class="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200"
          >
            {comment.content}
          </p>

          <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
            <VoteControl
              upvotes={comment.upvotes}
              downvotes={comment.downvotes}
              userVote={comment.user_vote}
              disabled={!authState.user}
              onUpvote={() =>
                commentState.upvoteComment(postId, communityId, comment.id)}
              onDownvote={() =>
                commentState.downvoteComment(postId, communityId, comment.id)}
            />

            {#if authState.user && Number(authState.user.id) === Number(comment.created_by)}
              <button
                type="button"
                class="btn-danger"
                disabled={deletingId === comment.id}
                onclick={() => handleDelete(comment.id)}
              >
                {deletingId === comment.id ? "Deleting..." : "Delete"}
              </button>
            {/if}
          </div>
        </article>
      {/each}
    </div>
  {/if}
</section>
