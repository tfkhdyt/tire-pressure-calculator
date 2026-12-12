<script>
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import ThemeControl from '#lib/components/ThemeControl.svelte';
	import LanguageControl from '#lib/components/LanguageControl.svelte';
	import { initTheme } from '#lib/theme.svelte.js';
	import { closeTip } from '#lib/tooltip.svelte.js';
	import { registerServiceWorker } from '#lib/pwa.js';
	import { LL } from '#lib/i18n/i18n-svelte.js';
	import { detectAndActivateLocale } from '#lib/i18n/locale.svelte.js';
	import { localizedHref } from '#lib/i18n/url.js';
	import '#lib/styles/base.css';

	let { children } = $props();
	const currentPage = $derived($LL.pages[page.data.pageKey] ?? $LL.pages.calculator);

	onMount(() => {
		initTheme();
		registerServiceWorker();
	});

	afterNavigate(() => {
		void detectAndActivateLocale(page.url, page.data.i18nNamespace);
	});
</script>

<svelte:head>
	<title>{currentPage.title()}</title>
	<meta name="description" content={currentPage.description()} />
</svelte:head>

<svelte:window
	onclick={closeTip}
	onkeydown={(event) => {
		if (event.key === 'Escape') closeTip();
	}}
/>

<a class="skip-link" href="#main-content">{$LL.common.skipToMain()}</a>

<div class="container">
	<header>
		<div class="header-text">
			<h1>{currentPage.title()}</h1>
			<p class="subtitle">{currentPage.subtitle()}</p>
		</div>
		<LanguageControl />
		{#if page.data.showDesktopTheme}
			<ThemeControl id="desktop-theme" class="desktop-theme" />
		{/if}
		<nav class="header-nav" aria-label={$LL.common.pageLinks()}>
			{#each page.data.nav ?? [] as link}
				<a href={localizedHref(link.href, page.url)}>{$LL.nav[link.label]()}</a>
			{/each}
		</nav>
	</header>

	<main id="main-content">
		{@render children()}
	</main>

	<footer class="page-footer">
		<nav class="footer-nav" aria-label={$LL.common.pageLinks()}>
			{#each page.data.nav ?? [] as link}
				<a href={localizedHref(link.href, page.url)}>{$LL.nav[link.label]()}</a>
			{/each}
		</nav>
		<ThemeControl id="mobile-theme" class="mobile-theme" />
	</footer>
</div>
