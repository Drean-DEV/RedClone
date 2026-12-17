<script>
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>{page.status} — RedClone</title>
</svelte:head>

<div class="mx-auto max-w-lg py-12">
  <div class="surface-card p-8 text-center">
    <p class="text-sm font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
      Error {page.status}
    </p>
    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
      {page.status === 404 ? "Page not found" : "Something went wrong"}
    </h1>
    <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
      {page.error?.message || "The page you are looking for does not exist or may have moved."}
    </p>
    <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
      <a href="/" class="btn-primary">Go Home</a>
      <a href="/communities" class="btn-secondary">Browse Communities</a>
    </div>
  </div>
</div>
