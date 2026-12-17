<script>
  import { untrack } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { useAuthState } from "$lib/states/authState.svelte.js";

  const authState = useAuthState();

  let action = $derived(page.params.action);
  let isRegister = $derived(action === "register");
  let registeredSuccess = $derived(
    !isRegister && page.url.searchParams.get("registered") === "1",
  );

  let email = $state("");
  let password = $state("");
  let confirmPassword = $state("");
  let errorMessage = $state("");
  let isSubmitting = $state(false);

  $effect(() => {
    const _currentAction = action;
    const prefilledEmail = page.url.searchParams.get("email");
    untrack(() => {
      errorMessage = "";
      password = "";
      confirmPassword = "";
      if (prefilledEmail) {
        email = prefilledEmail;
      }
    });
  });

  $effect(() => {
    if (authState.user) {
      goto("/");
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    errorMessage = "";

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      errorMessage = "Please enter both your email and password.";
      return;
    }

    if (isRegister) {
      if (password.length < 6) {
        errorMessage = "Password must be at least 6 characters long.";
        return;
      }
      if (password !== confirmPassword) {
        errorMessage = "Passwords do not match.";
        return;
      }
    }

    isSubmitting = true;
    try {
      if (isRegister) {
        await authState.register(trimmedEmail, password);
        await goto(
          `/auth/login?registered=1&email=${encodeURIComponent(trimmedEmail)}`,
        );
      } else {
        await authState.login(trimmedEmail, password);
        await goto("/");
      }
    } catch (error) {
      errorMessage =
        error.message ||
        (isRegister ? "Registration failed." : "Login failed.");
    } finally {
      isSubmitting = false;
    }
  };
</script>

<svelte:head>
  <title>{isRegister ? "Register" : "Login"} — RedClone</title>
</svelte:head>

<div class="mx-auto max-w-md py-6 sm:py-10">
  <div class="surface-card overflow-hidden">
    <div
      class="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50"
    >
      <a
        href="/auth/login"
        class="py-3.5 text-center text-sm font-semibold transition {!isRegister
          ? 'border-b-2 border-orange-600 bg-white text-orange-600 dark:bg-slate-900 dark:text-orange-400'
          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}"
      >
        Login
      </a>
      <a
        href="/auth/register"
        class="py-3.5 text-center text-sm font-semibold transition {isRegister
          ? 'border-b-2 border-orange-600 bg-white text-orange-600 dark:bg-slate-900 dark:text-orange-400'
          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}"
      >
        Register
      </a>
    </div>

    <div class="p-6 sm:p-7">
      <h1 class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
        {isRegister ? "Create your account" : "Welcome back"}
      </h1>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {isRegister
          ? "Join RedClone to create communities, post, comment, and vote."
          : "Sign in to continue participating in discussions."}
      </p>

      {#if registeredSuccess}
        <div
          role="status"
          class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          Account created successfully! You can now log in below.
        </div>
      {/if}

      {#if errorMessage}
        <div
          role="alert"
          class="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {errorMessage}
        </div>
      {/if}

      <form onsubmit={handleSubmit} class="mt-5 space-y-4">
        <div>
          <label
            for="auth-email"
            class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
          >
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            name="email"
            autocomplete="email"
            bind:value={email}
            placeholder="you@example.com"
            class="field-input"
            required
          />
        </div>

        <div>
          <label
            for="auth-password"
            class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            name="password"
            autocomplete={isRegister ? "new-password" : "current-password"}
            bind:value={password}
            placeholder={isRegister ? "At least 6 characters" : "Enter your password"}
            minlength={isRegister ? 6 : undefined}
            class="field-input"
            required
          />
        </div>

        {#if isRegister}
          <div>
            <label
              for="auth-confirm-password"
              class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
            >
              Confirm Password
            </label>
            <input
              id="auth-confirm-password"
              type="password"
              name="confirmPassword"
              autocomplete="new-password"
              bind:value={confirmPassword}
              placeholder="Re-enter your password"
              minlength="6"
              class="field-input"
              required
            />
          </div>
        {/if}

        <button
          type="submit"
          class="btn-primary mt-2 w-full py-2.5"
          disabled={isSubmitting}
        >
          {#if isSubmitting}
            {isRegister ? "Creating account..." : "Signing in..."}
          {:else}
            {isRegister ? "Create Account" : "Login"}
          {/if}
        </button>
      </form>

      <p class="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
        {#if isRegister}
          Already have an account?
          <a
            href="/auth/login"
            class="font-semibold text-orange-600 hover:underline dark:text-orange-400"
          >
            Login
          </a>
        {:else}
          New to RedClone?
          <a
            href="/auth/register"
            class="font-semibold text-orange-600 hover:underline dark:text-orange-400"
          >
            Register
          </a>
        {/if}
      </p>
    </div>
  </div>
</div>
