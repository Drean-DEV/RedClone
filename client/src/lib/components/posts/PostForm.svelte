<script>
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { usePostState } from "$lib/states/postState.svelte.js";

  let { communityId, onCreated = null, onCancel = null } = $props();

  const authState = useAuthState();
  const postState = usePostState();

  let errorMessage = $state("");
  let isSubmitting = $state(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    errorMessage = "";

    const formData = new FormData(e.target);
    const title = String(formData.get("title") || "").trim();
    const content = String(formData.get("content") || "").trim();

    if (!title || !content) {
      errorMessage = "Please enter both a title and post content.";
      return;
    }

    isSubmitting = true;
    try {
      const created = await postState.addPost({ title, content }, communityId);
      e.target.reset();
      if (onCreated) onCreated(created);
    } catch (error) {
      errorMessage = error.message || "Could not create post.";
    } finally {
      isSubmitting = false;
    }
  };
</script>

{#if authState.user}
  <div class="surface-card p-6">
    <div class="mb-4 flex items-center justify-between">
      <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">
        Create a Post
      </h2>
      {#if onCancel}
        <button
          type="button"
          onclick={onCancel}
          class="text-xs font-medium text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        >
          Close
        </button>
      {/if}
    </div>

    {#if errorMessage}
      <div
        role="alert"
        class="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
      >
        {errorMessage}
      </div>
    {/if}

    <form class="space-y-4" onsubmit={handleSubmit}>
      <div>
        <label
          for="post-title"
          class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          Title
        </label>
        <input
          id="post-title"
          class="field-input"
          type="text"
          name="title"
          placeholder="Title"
          maxlength="200"
          required
        />
      </div>

      <div>
        <label
          for="post-content"
          class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          Content
        </label>
        <textarea
          id="post-content"
          class="field-input min-h-28 resize-y"
          name="content"
          placeholder="Content"
          required
        ></textarea>
      </div>

      <div class="flex items-center justify-end gap-2.5 pt-1">
        {#if onCancel}
          <button type="button" class="btn-secondary" onclick={onCancel}>
            Cancel
          </button>
        {/if}
        <button type="submit" class="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  </div>
{/if}
