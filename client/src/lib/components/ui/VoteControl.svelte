<script>
  let {
    upvotes = 0,
    downvotes = 0,
    userVote = null,
    disabled = false,
    onUpvote,
    onDownvote,
  } = $props();

  let pending = $state(false);
  let score = $derived((upvotes || 0) - (downvotes || 0));

  const handleVote = async (action) => {
    if (disabled || pending || !action) return;
    pending = true;
    try {
      await action();
    } catch (error) {
      console.error("Vote failed:", error);
    } finally {
      pending = false;
    }
  };
</script>

<div
  class="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700/80 dark:bg-slate-800/80"
  title={`${upvotes || 0} upvotes · ${downvotes || 0} downvotes`}
>
  <button
    type="button"
    aria-label="Upvote"
    aria-pressed={userVote === "upvote"}
    disabled={disabled || pending}
    title={disabled ? "Log in to vote" : "Upvote"}
    onclick={() => handleVote(onUpvote)}
    class="inline-flex h-7 w-7 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 {userVote === 'upvote'
      ? 'bg-orange-500/15 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400'
      : 'text-slate-500 hover:bg-slate-200/80 hover:text-orange-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-orange-400'}"
  >
    <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fill-rule="evenodd"
        d="M10 3a.75.75 0 0 1 .55.24l5.25 5.75a.75.75 0 0 1-.55 1.26H12.5v6a.75.75 0 0 1-.75.75h-3.5a.75.75 0 0 1-.75-.75v-6H4.75a.75.75 0 0 1-.55-1.26l5.25-5.75A.75.75 0 0 1 10 3Z"
        clip-rule="evenodd"
      />
    </svg>
  </button>

  <span
    data-testid="vote-score"
    class="min-w-7 px-1 text-center text-xs font-semibold tabular-nums {userVote === 'upvote'
      ? 'text-orange-600 dark:text-orange-400'
      : userVote === 'downvote'
        ? 'text-indigo-600 dark:text-indigo-400'
        : 'text-slate-700 dark:text-slate-200'}"
  >
    {score}
  </span>

  <button
    type="button"
    aria-label="Downvote"
    aria-pressed={userVote === "downvote"}
    disabled={disabled || pending}
    title={disabled ? "Log in to vote" : "Downvote"}
    onclick={() => handleVote(onDownvote)}
    class="inline-flex h-7 w-7 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 {userVote === 'downvote'
      ? 'bg-indigo-500/15 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400'
      : 'text-slate-500 hover:bg-slate-200/80 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-indigo-400'}"
  >
    <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fill-rule="evenodd"
        d="M10 17a.75.75 0 0 1-.55-.24l-5.25-5.75a.75.75 0 0 1 .55-1.26H7.5v-6A.75.75 0 0 1 8.25 3h3.5a.75.75 0 0 1 .75.75v6h2.75a.75.75 0 0 1 .55 1.26l-5.25 5.75A.75.75 0 0 1 10 17Z"
        clip-rule="evenodd"
      />
    </svg>
  </button>
</div>
