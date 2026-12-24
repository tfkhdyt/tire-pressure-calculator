import type { LayoutLoad } from './$types';

export const prerender = true;

export const load = (() => {
	return {
		nav: [
			{ href: '/', label: 'Home' },
			{ href: '/calculator', label: 'Calculator' },
			{ href: '/methodology', label: 'How and why this calculator works' },
			{ href: '/privacy', label: 'Privacy policy' }
		]
	};
}) satisfies LayoutLoad;
