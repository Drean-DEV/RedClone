<script>
  import "../app.css";
  import Navbar from "$lib/components/layout/Navbar.svelte";
  import Footer from "$lib/components/layout/Footer.svelte";

  let { children } = $props();
</script>

<div class="flex min-h-screen flex-col">
  <Navbar />

  <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
    {@render children()}
  </main>

  <Footer />
</div>
