<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { CircleGauge, Menu, X } from '@lucide/svelte';
	import ThemeControl from '#lib/components/ThemeControl.svelte';
	import { initTheme } from '#lib/theme.svelte.js';
	import { closeTip } from '#lib/tooltip.svelte.js';
	import { registerServiceWorker } from '#lib/pwa.js';
	import '#lib/styles/base.css';

	let { children } = $props();

	let menuOpen = $state(false);
	let menuButton;
	let sidebar;

	function openMenu() {
		if (!sidebar) return;
		menuOpen = true;
		sidebar.showModal();
	}

	function closeMenu() {
		sidebar?.close();
	}

	function handleSidebarClose() {
		menuOpen = false;
		menuButton?.focus();
	}

	function handleSidebarClick(event) {
		if (event.target === sidebar) closeMenu();
	}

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
			<button
				type="button"
				class="menu-toggle"
				aria-expanded={menuOpen}
				aria-controls="mobile-menu"
				aria-haspopup="dialog"
				bind:this={menuButton}
				onclick={openMenu}
			>
				<span class="visually-hidden">Open menu</span>
				<Menu size={22} strokeWidth={2} />
			</button>
		</div>
		<nav class="header-nav" aria-label="Page links">
			{#each page.data.nav ?? [] as link}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>
	</header>

	<dialog
		id="mobile-menu"
		class="sidebar"
		bind:this={sidebar}
		onclose={handleSidebarClose}
		onclick={handleSidebarClick}
	>
		<div class="sidebar-top">
			<p class="sidebar-heading">Menu</p>
			<button type="button" class="sidebar-close" onclick={closeMenu}>
				<span class="visually-hidden">Close menu</span>
				<X size={22} strokeWidth={2} />
			</button>
		</div>
		<nav class="sidebar-nav" aria-label="Page links">
			{#each page.data.nav ?? [] as link}
				<a href={link.href} onclick={closeMenu}>{link.label}</a>
			{/each}
		</nav>
		<div class="sidebar-theme">
			<ThemeControl id="mobile-theme" class="mobile-theme" />
		</div>
	</dialog>

	<main id="main-content">
		{@render children()}
	</main>
</div>
