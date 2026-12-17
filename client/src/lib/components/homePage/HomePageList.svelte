<script>
  import { useHomePageState } from "$lib/states/homePageState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { formatAuthor, formatRelativeTime } from "$lib/utils/formatters.js";
  import VoteControl from "$lib/components/ui/VoteControl.svelte";

  let { sortBy = "newest" } = $props();

  const homeState = useHomePageState();
  const authState = useAuthState();

  let sortedPosts = $derived.by(() => {
    const list = [...homeState.posts];
    if (sortBy === "top") {
      list.sort((a, b) => {
        const scoreDiff =
          ((b.upvotes || 0) - (b.downvotes || 0)) -
          ((a.upvotes || 0) - (a.downvotes || 0));
        if (scoreDiff !== 0) return scoreDiff;
        return new Date(b.created_at) - new Date(a.created_at);
      });
    }
    return list;
  });
</script>

{#if homeState.loading}
  <div class="space-y-4">
    {#each [1, 2, 3] as idx (idx)}
      <div class="surface-card animate-pulse p-5">
        <div class="mb-3 h-3.5 w-48 rounded bg-slate-200 dark:bg-slate-800"></div>
        <div class="mb-2 h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-4 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
      </div>
    {/each}
  </div>
{:else if homeState.error}
  <div
    role="alert"
    class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
  >
    {homeState.error}
  </div>
{:else if sortedPosts.length === 0}
  <div class="surface-card px-6 py-12 text-center">
    <p class="text-base font-semibold text-slate-800 dark:text-slate-200">
      No posts yet
    </p>
    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
      Join or create a community to start the first discussion.
    </p>
    <a href="/communities" class="btn-primary mt-5">
      Explore Communities
    </a>
  </div>
{:else}
  <div class="space-y-4">
    {#each sortedPosts as post (post.id)}
      <article
        class="surface-card p-5 transition hover:border-slate-300 dark:hover:border-slate-700"
      >
        <div
          class="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400"
        >
          <a
            href="/communities/{post.community_id}"
            class="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 font-semibold text-orange-700 transition hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-300 dark:hover:bg-orange-500/25"
          >
            c/{post.community_name || post.community_id}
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

        <a
          href="/communities/{post.community_id}/posts/{post.id}"
          class="group block"
        >
          <h2
            class="text-lg font-bold tracking-tight text-slate-900 transition group-hover:text-orange-600 dark:text-slate-100 dark:group-hover:text-orange-400"
          >
            {post.title}
          </h2>
          <p
            class="mt-1.5 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300"
          >
            {post.content}
          </p>
        </a>

        <div class="mt-4 flex flex-wrap items-center gap-3">
          <VoteControl
            upvotes={post.upvotes}
            downvotes={post.downvotes}
            userVote={post.user_vote}
            disabled={!authState.user}
            onUpvote={() => homeState.upvotePost(post.id, post.community_id)}
            onDownvote={() => homeState.downvotePost(post.id, post.community_id)}
          />

          <a
            href="/communities/{post.community_id}/posts/{post.id}"
            class="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100/80 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200/80 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 4.014 1 5.426v5.148c0 1.413.993 2.67 2.43 2.902 1.168.188 2.352.327 3.55.414.28.02.521.18.642.413l1.713 3.293a.75.75 0 0 0 1.33 0l1.713-3.293a.783.783 0 0 1 .642-.413 41.102 41.102 0 0 0 3.55-.414c1.437-.231 2.43-1.49 2.43-2.902V5.426c0-1.413-.993-2.67-2.43-2.902A41.289 41.289 0 0 0 10 2Z"
                clip-rule="evenodd"
              />
            </svg>
            <span>
              {post.comments || 0} {post.comments === 1 ? "comment" : "comments"}
            </span>
          </a>
        </div>
      </article>
    {/each}
  </div>
{/if}
