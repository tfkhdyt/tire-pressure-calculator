import type { PageLoad } from './$types';

export const load = (() => {
	return {
		title: 'Bicycle Tire Pressure Calculator',
		description:
			'Calculate front and rear bicycle tire pressure from your weight, wheels, tires, surface conditions, and priority.',
		subtitle: 'Use Guided mode or the standard form to calculate front and rear tire pressure.'
	};
}) satisfies PageLoad;
