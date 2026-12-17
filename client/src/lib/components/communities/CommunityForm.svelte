<script>
  import { useCommunityState } from "$lib/states/communityState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";

  let { onCreated = null, onCancel = null } = $props();

  const authState = useAuthState();
  const communityState = useCommunityState();

  let errorMessage = $state("");
  let isSubmitting = $state(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    errorMessage = "";

    const formData = new FormData(e.target);
    const name = String(formData.get("name") || "").trim();
    const description = String(formData.get("description") || "").trim();

    if (!name || !description) {
      errorMessage = "Please fill in both community name and description.";
      return;
    }

    isSubmitting = true;
    try {
      const created = await communityState.addCommunity({ name, description });
      e.target.reset();
      if (onCreated) onCreated(created);
    } catch (error) {
      errorMessage = error.message || "Could not create community.";
    } finally {
      isSubmitting = false;
    }
  };
</script>

{#if authState.user}
  <div class="surface-card p-6">
    <div class="mb-4 flex items-center justify-between">
      <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">
        New Community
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
          for="community-name"
          class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          Community Name
        </label>
        <input
          id="community-name"
          class="field-input"
          type="text"
          name="name"
          placeholder="Community Name"
          maxlength="80"
          required
        />
      </div>

      <div>
        <label
          for="community-description"
          class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          Description
        </label>
        <textarea
          id="community-description"
          class="field-input min-h-24 resize-y"
          name="description"
          placeholder="Description"
          maxlength="400"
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
          {isSubmitting ? "Creating..." : "Submit"}
        </button>
      </div>
    </form>
  </div>
{/if}
