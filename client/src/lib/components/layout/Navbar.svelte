<script>
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { useThemeState } from "$lib/states/themeState.svelte.js";
  import { formatAuthor, getInitial } from "$lib/utils/formatters.js";

  const authState = useAuthState();
  const themeState = useThemeState();

  let mobileMenuOpen = $state(false);
  let pathname = $derived(page.url.pathname);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    authState.logout();
    mobileMenuOpen = false;
    goto("/");
  };

  const closeMenu = () => {
    mobileMenuOpen = false;
  };
</script>

<header
  class="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-950/85"
>
  <div class="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
    <div class="flex items-center gap-6">
      <a
        href="/"
        onclick={closeMenu}
        class="group flex items-center gap-2.5 focus:outline-none"
      >
        <span
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-orange-500 to-rose-600 shadow-xs transition group-hover:scale-105"
        >
          <svg class="h-6 w-6" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="37" r="15" fill="#FFFFFF" />
            <circle cx="26.5" cy="36" r="2.8" fill="#EA580C" />
            <circle cx="37.5" cy="36" r="2.8" fill="#EA580C" />
            <path
              d="M25.5 43.5c2 2 4.2 2.8 6.5 2.8s4.5-.8 6.5-2.8"
              stroke="#EA580C"
              stroke-width="2.6"
              stroke-linecap="round"
            />
            <path
              d="M32 22l4-8.5 7.5 1.8"
              stroke="#FFFFFF"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="45.5" cy="16" r="3.2" fill="#FFFFFF" />
          </svg>
        </span>
        <span class="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          Red<span class="text-orange-600 dark:text-orange-500">Clone</span>
        </span>
      </a>

      <nav aria-label="Main navigation" class="hidden items-center gap-1 sm:flex">
        <a
          href="/"
          aria-current={isActive("/") ? "page" : undefined}
          class="rounded-lg px-3 py-1.5 text-sm font-medium transition {isActive('/')
            ? 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
        >
          Home
        </a>
        <a
          href="/communities"
          aria-current={isActive("/communities") ? "page" : undefined}
          class="rounded-lg px-3 py-1.5 text-sm font-medium transition {isActive('/communities')
            ? 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
        >
          Communities
        </a>
      </nav>
    </div>

    <div class="flex items-center gap-2">
      <button
        type="button"
        onclick={() => themeState.toggle()}
        aria-label={themeState.isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={themeState.isDark ? "Switch to light mode" : "Switch to dark mode"}
        class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        {#if themeState.isDark}
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2ZM10 15a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15ZM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM15.657 5.404a.75.75 0 1 0-1.06-1.06l-1.061 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM6.464 14.596a.75.75 0 1 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM18 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 18 10ZM5 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 5 10ZM14.596 15.657a.75.75 0 0 0 1.06-1.06l-1.06-1.061a.75.75 0 1 0-1.06 1.06l1.06 1.06ZM5.404 6.464a.75.75 0 0 0 1.06-1.06l-1.06-1.06a.75.75 0 1 0-1.061 1.06l1.06 1.06Z"
            />
          </svg>
        {:else}
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fill-rule="evenodd"
              d="M7.455 2.004a.75.75 0 0 1 .26.77 7 7 0 0 0 9.958 7.967.75.75 0 0 1 1.067.853A8.5 8.5 0 1 1 6.647 1.921a.75.75 0 0 1 .808.083Z"
              clip-rule="evenodd"
            />
          </svg>
        {/if}
      </button>

      <div class="hidden items-center gap-2 sm:flex">
        {#if authState.user}
          <div
            class="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pr-3 pl-1.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title={authState.user.email}
          >
            <span
              class="flex h-6 w-6 items-center justify-center rounded-full bg-orange-600 text-[11px] font-bold text-white"
            >
              {getInitial(authState.user.email)}
            </span>
            <span class="max-w-36 truncate">{formatAuthor(authState.user.email)}</span>
          </div>
          <button type="button" onclick={handleLogout} class="btn-secondary py-1.5 text-xs">
            Logout
          </button>
        {:else}
          <a href="/auth/login" class="btn-ghost text-sm">Login</a>
          <a href="/auth/register" class="btn-primary py-1.5 text-sm">Register</a>
        {/if}
      </div>

      <button
        type="button"
        onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={mobileMenuOpen}
        class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 sm:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {#if mobileMenuOpen}
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
            />
          </svg>
        {:else}
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fill-rule="evenodd"
              d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Zm0 5.25a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z"
              clip-rule="evenodd"
            />
          </svg>
        {/if}
      </button>
    </div>
  </div>

  {#if mobileMenuOpen}
    <div
      class="border-t border-slate-200 bg-white px-4 py-3 sm:hidden dark:border-slate-800 dark:bg-slate-950"
    >
      <nav class="flex flex-col gap-1">
        <a
          href="/"
          onclick={closeMenu}
          class="rounded-lg px-3 py-2 text-sm font-medium {isActive('/')
            ? 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'}"
        >
          Home
        </a>
        <a
          href="/communities"
          onclick={closeMenu}
          class="rounded-lg px-3 py-2 text-sm font-medium {isActive('/communities')
            ? 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'}"
        >
          Communities
        </a>
      </nav>

      <div class="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
        {#if authState.user}
          <div class="flex items-center justify-between gap-3">
            <div class="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-600 text-xs font-bold text-white"
              >
                {getInitial(authState.user.email)}
              </span>
              <span class="truncate">{formatAuthor(authState.user.email)}</span>
            </div>
            <button type="button" onclick={handleLogout} class="btn-secondary py-1.5 text-xs">
              Logout
            </button>
          </div>
        {:else}
          <div class="flex items-center gap-2">
            <a href="/auth/login" onclick={closeMenu} class="btn-secondary flex-1">Login</a>
            <a href="/auth/register" onclick={closeMenu} class="btn-primary flex-1">Register</a>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</header>
