import type { PageLoad } from './$types';

export const load = (() => {
	return {
		title: 'How and why this calculator works',
		description:
			'Why use this tire pressure calculator, how each input changes the result, and the exact formula behind the estimate.',
		subtitle: 'A transparent method for tire pressure, shown in full.'
	};
}) satisfies PageLoad;
