import { ensureLocaleResources } from '#lib/i18n/locale.svelte.js';

export async function load() {
	await ensureLocaleResources('en', 'methodology');
	return {
		pageKey: 'methodology',
		i18nNamespace: 'methodology',
		showDesktopTheme: false,
		nav: [
			{ href: '/', label: 'calculator' },
			{ href: '/privacy', label: 'privacy' }
		]
	};
}
