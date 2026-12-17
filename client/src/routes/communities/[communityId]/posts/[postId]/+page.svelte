<script>
  import { untrack } from "svelte";
  import { page } from "$app/state";
  import { initPost, usePostState } from "$lib/states/postState.svelte.js";
  import { initComments } from "$lib/states/commentState.svelte.js";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import Post from "$lib/components/posts/Post.svelte";
  import CommentForm from "$lib/components/comments/CommentForm.svelte";
  import CommentList from "$lib/components/comments/CommentList.svelte";

  const authState = useAuthState();
  const postState = usePostState();

  let communityId = $derived(page.params.communityId);
  let postId = $derived(page.params.postId);

  let post = $derived(
    postState.posts[String(communityId)]?.find((p) => Number(p.id) === Number(postId)) || null,
  );

  $effect(() => {
    const cid = communityId;
    const pid = postId;
    const _userId = authState.user?.id;
    untrack(() => {
      initPost(pid, cid);
      initComments(pid, cid);
    });
  });
</script>

<svelte:head>
  <title>{post ? `${post.title} — RedClone` : "Post — RedClone"}</title>
</svelte:head>

<div class="mx-auto max-w-3xl space-y-6">
  <nav
    aria-label="Breadcrumb"
    class="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"
  >
    <a href="/communities" class="transition hover:text-orange-600 dark:hover:text-orange-400">
      Communities
    </a>
    <span aria-hidden="true">/</span>
    <a
      href="/communities/{communityId}"
      class="transition hover:text-orange-600 dark:hover:text-orange-400"
    >
      c/{post?.community_name || communityId}
    </a>
    <span aria-hidden="true">/</span>
    <span class="truncate text-slate-700 dark:text-slate-200">
      {post ? post.title : `Post #${postId}`}
    </span>
  </nav>

  <Post {communityId} {postId} />

  {#if post}
    <CommentForm {communityId} {postId} />
    <CommentList {communityId} {postId} />
  {/if}
</div>
