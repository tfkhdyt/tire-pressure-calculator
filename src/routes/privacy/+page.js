import { ensureLocaleResources } from '#lib/i18n/locale.svelte.js';

export async function load() {
	await ensureLocaleResources('en', 'privacy');
	return {
		pageKey: 'privacy',
		i18nNamespace: 'privacy',
		showDesktopTheme: false,
		nav: [
			{ href: '/', label: 'calculator' },
			{ href: '/methodology', label: 'methodology' }
		]
	};
}
