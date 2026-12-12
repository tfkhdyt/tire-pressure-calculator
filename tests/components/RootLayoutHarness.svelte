<script>
	import Layout from '../../src/routes/+layout.svelte';
	import { page } from '$app/state';

	page.url = new URL('https://example.test/');
	page.data = {
		pageKey: 'calculator',
		showDesktopTheme: true,
		nav: [
			{ href: '/methodology', label: 'methodology' },
			{ href: '/privacy', label: 'privacy' }
		]
	};
</script>

<Layout>
	<p>Calculator content</p>
</Layout>
