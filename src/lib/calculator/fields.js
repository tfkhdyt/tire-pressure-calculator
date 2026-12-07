/**
 * @typedef {object} SelectOption
 * @property {string} value
 * @property {string} label
 */

export const ALL_KEYS = [
	'totalWeight',
	'bikeType',
	'wheelSize',
	'rimInternalWidth',
	'tireWidthFront',
	'tireWidthRear',
	'tubeType',
	'surface',
	'priority',
	'unit'
];

export const FIELD_ORDER = ALL_KEYS;

export const NUMBER_RULES = {
	totalWeight: { min: 35, max: 160, label: 'Total weight' },
	tireWidthFront: { min: 23, max: 65, label: 'Front tire width' },
	tireWidthRear: { min: 23, max: 65, label: 'Rear tire width' },
	rimInternalWidth: { min: 13, max: 35, label: 'Rim internal width' }
};

export const REQUIRED_FIELDS = [
	{ key: 'totalWeight', label: 'Total weight (kg)' },
	{ key: 'bikeType', label: 'Bicycle type and posture' },
	{ key: 'wheelSize', label: 'Wheel size' },
	{ key: 'tubeType', label: 'Tube or tubeless system' },
	{ key: 'tireWidthFront', label: 'Front tire width (mm)' },
	{ key: 'tireWidthRear', label: 'Rear tire width (mm)' },
	{ key: 'surface', label: 'Road surface' },
	{ key: 'priority', label: 'Main priority' },
	{ key: 'unit', label: 'Display unit' }
];

export const BIKE_TYPES = [
	{ value: 'gravel', label: 'Gravel or endurance road (drop bar)' },
	{ value: 'road_aero', label: 'Race or aero road (drop bar)' },
	{ value: 'hybrid', label: 'Upright flat-bar (hybrid, city, or MTB)' },
	{ value: 'folding', label: 'Folding bicycle' }
];

export const WHEEL_SIZES = [
	{ value: '622', label: '700c / 29 in (622 mm)' },
	{ value: '584', label: '650b / 27.5 in (584 mm)' },
	{ value: '559', label: '26 in (559 mm)' },
	{ value: '507', label: '24 in (507 mm)' },
	{ value: '406', label: '20 in (406 mm)' },
	{ value: '349', label: '16 in (349 mm)' }
];

export const TUBE_TYPES = [
	{ value: 'butyl', label: 'Standard butyl inner tube' },
	{ value: 'tpu_gravel', label: 'Gravel TPU tube (32 mm to 47 mm)' },
	{ value: 'tpu_light', label: 'Ultra-light thin TPU tube (35 g or less)' },
	{ value: 'tubeless_hooked', label: 'Tubeless (hooked rim)' },
	{ value: 'tubeless_hookless', label: 'Tubeless (hookless rim)' }
];

export const SURFACES = [
	{ value: 'smooth_asphalt', label: 'Smooth asphalt' },
	{ value: 'cracked_asphalt', label: 'Asphalt with cracks and small holes' },
	{ value: 'deep_holes', label: 'Broken asphalt with deep sharp holes' },
	{ value: 'rough_gravel', label: 'Rough gravel or dirt road' }
];

export const PRIORITIES = [
	{ value: 'comfort', label: 'Maximum comfort on rough roads' },
	{ value: 'balanced', label: 'Balanced comfort, protection, and speed' },
	{ value: 'efficiency', label: 'Maximum speed or efficiency' },
	{ value: 'protection', label: 'Maximum rim and puncture protection' }
];

export const UNITS = [
	{ value: 'psi', label: 'psi' },
	{ value: 'bar', label: 'bar' },
	{ value: 'kpa', label: 'kPa' }
];

export const SELECT_OPTIONS = {
	bikeType: BIKE_TYPES,
	wheelSize: WHEEL_SIZES,
	tubeType: TUBE_TYPES,
	surface: SURFACES,
	priority: PRIORITIES,
	unit: UNITS
};

export const EMPTY_VALUES = {
	totalWeight: '',
	bikeType: '',
	wheelSize: '',
	rimInternalWidth: '',
	tireWidthFront: '',
	tireWidthRear: '',
	tubeType: '',
	surface: '',
	priority: '',
	unit: 'psi'
};

export const FIELD_META = {
	totalWeight: {
		label: 'Total weight (kg)',
		help: 'Total weight',
		tip: 'Higher total weight raises both front and rear pressure to support the load without bottoming out.',
		hint: 'Body + bicycle + water + bags (1 kg = 2.2 lbs)',
		min: 35,
		max: 160,
		step: 0.5,
		placeholder: '35 to 160',
		inputmode: 'decimal'
	},
	bikeType: {
		label: 'Bicycle type and posture',
		tip: 'Changes the front and rear weight split. Upright and folding bicycles put more weight on the rear wheel.'
	},
	wheelSize: {
		label: 'Wheel size',
		tip: 'Smaller wheels have a shorter contact patch, so they need slightly higher pressure than larger wheels.'
	},
	rimInternalWidth: {
		label: 'Rim internal width (mm)',
		help: 'Rim internal width',
		tip: 'Wider rims increase mounted tire width and air volume, which lowers target pressure. Blank estimates from tire width.',
		hint: 'Optional: leave blank to estimate from tire width',
		min: 13,
		max: 35,
		step: 0.5,
		placeholder: '13 to 35',
		inputmode: 'decimal'
	},
	tireWidthFront: {
		label: 'Tire width (mm)',
		help: 'Tire width',
		labelWhenSplit: 'Front tire width (mm)',
		tip: 'Wider tires hold more air volume and lower target pressure strongly. Narrower tires need higher pressure.',
		hint: '1 inch = 25.4 mm',
		min: 23,
		max: 65,
		step: 1,
		placeholder: '23 to 65',
		inputmode: 'numeric'
	},
	tireWidthRear: {
		label: 'Rear tire width (mm)',
		help: 'Rear tire width',
		tip: 'Wider rear tires hold more air volume and lower rear pressure strongly. Narrower tires need higher pressure.',
		min: 23,
		max: 65,
		step: 1,
		placeholder: '23 to 65',
		inputmode: 'numeric'
	},
	tubeType: {
		label: 'Tube or tubeless system',
		tip: 'Tubeless lowers pressure and removes tube pinch-flat risk. Gravel TPU lowers pressure slightly. Hookless rims have a maximum safe pressure of 72.5 psi.'
	},
	surface: {
		label: 'Road surface',
		tip: 'Rough gravel lowers pressure for grip. Smooth asphalt and deep sharp holes raise pressure for speed or pinch protection.'
	},
	priority: {
		label: 'Main priority',
		tip: 'Comfort lowers pressure to absorb bumps. Efficiency and protection raise pressure to reduce tire flex and rim hits.'
	},
	unit: {
		label: 'Display unit',
		tip: 'Changes the displayed unit (psi, bar, or kPa) without changing the calculated pressure.'
	}
};

/**
 * Reject a select value that is not one of the published options.
 * @param {string} key
 * @param {string} value
 * @returns {string}
 */
export function sanitizeValue(key, value) {
	if (key in NUMBER_RULES) {
		const trimmed = value.trim();
		if (trimmed === '') return '';
		return Number.isFinite(Number(trimmed)) ? trimmed : '';
	}

	const options = SELECT_OPTIONS[key];
	if (!options) return value;
	return options.some((option) => option.value === value) ? value : '';
}
