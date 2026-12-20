<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { CircleGauge } from '@lucide/svelte';
	import ThemeControl from '#lib/components/ThemeControl.svelte';
	import { initTheme } from '#lib/theme.svelte.js';
	import { closeTip } from '#lib/tooltip.svelte.js';
	import { registerServiceWorker } from '#lib/pwa.js';
	import '#lib/styles/base.css';

	let { children } = $props();

	onMount(() => {
		initTheme();
		registerServiceWorker();
	});
</script>

<svelte:head>
	<title>{page.data.title}</title>
	<meta name="description" content={page.data.description} />
</svelte:head>

<svelte:window
	onclick={closeTip}
	onkeydown={(event) => {
		if (event.key === 'Escape') closeTip();
	}}
/>

<a class="skip-link" href="#main-content">Skip to main content</a>

<div class="container">
	<header class="site-header">
		<div class="header-top">
			<div class="header-brand">
				<span class="header-mark" aria-hidden="true">
					<CircleGauge size={24} strokeWidth={1.75} />
				</span>
				<div class="header-text">
					<h1>{page.data.title}</h1>
					<p class="subtitle">{page.data.subtitle}</p>
				</div>
			</div>
			<ThemeControl id="desktop-theme" class="desktop-theme" />
		</div>
		<nav class="header-nav" aria-label="Page links">
			{#each page.data.nav ?? [] as link}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>
	</header>

	<main id="main-content">
		{@render children()}
	</main>

	<footer class="page-footer">
		<nav class="footer-nav" aria-label="Page links">
			{#each page.data.nav ?? [] as link}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>
		<ThemeControl id="mobile-theme" class="mobile-theme" />
	</footer>
</div>
