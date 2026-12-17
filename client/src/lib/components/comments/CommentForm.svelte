<script>
  import { useCommentState } from "$lib/states/commentState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";

  let { communityId, postId } = $props();

  const authState = useAuthState();
  const commentState = useCommentState();

  let errorMessage = $state("");
  let isSubmitting = $state(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    errorMessage = "";

    const formData = new FormData(e.target);
    const content = String(formData.get("content") || "").trim();

    if (!content) {
      errorMessage = "Comment cannot be empty.";
      return;
    }

    isSubmitting = true;
    try {
      await commentState.addComment(postId, communityId, { content });
      e.target.reset();
    } catch (error) {
      errorMessage = error.message || "Could not post comment.";
    } finally {
      isSubmitting = false;
    }
  };
</script>

{#if authState.user}
  <div class="surface-card p-5">
    <form onsubmit={handleSubmit} class="space-y-3">
      <label
        for="comment-content"
        class="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
      >
        Add a Comment
      </label>

      {#if errorMessage}
        <div
          role="alert"
          class="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {errorMessage}
        </div>
      {/if}

      <textarea
        id="comment-content"
        class="field-input min-h-24 resize-y"
        name="content"
        placeholder="Write a comment..."
        required
      ></textarea>

      <div class="flex justify-end">
        <button type="submit" class="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Commenting..." : "Comment"}
        </button>
      </div>
    </form>
  </div>
{:else}
  <div
    class="surface-card flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm text-slate-600 dark:text-slate-300"
  >
    <span>Log in or create an account to join the conversation.</span>
    <div class="flex items-center gap-2">
      <a href="/auth/login" class="btn-secondary">Login</a>
      <a href="/auth/register" class="btn-primary">Register</a>
    </div>
  </div>
{/if}
