import type { PageLoad } from './$types';

export const load = (() => {
	return {
		title: 'Privacy policy',
		description:
			'What this bicycle tire pressure calculator stores on your device, and what it does not collect.',
		subtitle: 'Plain words about what stays on your device and what is never collected.'
	};
}) satisfies PageLoad;
