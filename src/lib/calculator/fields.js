/**
 * @typedef {object} SelectOption
 * @property {string} value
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
	'priority'
];

export const FIELD_ORDER = ALL_KEYS;

export const NUMBER_RULES = {
	totalWeight: { min: 35, max: 160 },
	tireWidthFront: { min: 23, max: 65 },
	tireWidthRear: { min: 23, max: 65 },
	rimInternalWidth: { min: 13, max: 35 }
};

export const REQUIRED_FIELDS = [
	{ key: 'totalWeight' },
	{ key: 'bikeType' },
	{ key: 'wheelSize' },
	{ key: 'tubeType' },
	{ key: 'tireWidthFront' },
	{ key: 'tireWidthRear' },
	{ key: 'surface' },
	{ key: 'priority' }
];

export const BIKE_TYPES = [
	{ value: 'gravel' },
	{ value: 'road_aero' },
	{ value: 'hybrid' },
	{ value: 'folding' }
];

export const WHEEL_SIZES = [
	{ value: '622' },
	{ value: '584' },
	{ value: '559' },
	{ value: '507' },
	{ value: '406' },
	{ value: '349' }
];

export const TUBE_TYPES = [
	{ value: 'butyl' },
	{ value: 'tpu_gravel' },
	{ value: 'tpu_light' },
	{ value: 'tubeless_hooked' },
	{ value: 'tubeless_hookless' }
];

export const SURFACES = [
	{ value: 'smooth_asphalt' },
	{ value: 'cracked_asphalt' },
	{ value: 'deep_holes' },
	{ value: 'rough_gravel' }
];

export const PRIORITIES = [
	{ value: 'comfort' },
	{ value: 'balanced' },
	{ value: 'efficiency' },
	{ value: 'protection' }
];

export const SELECT_OPTIONS = {
	bikeType: BIKE_TYPES,
	wheelSize: WHEEL_SIZES,
	tubeType: TUBE_TYPES,
	surface: SURFACES,
	priority: PRIORITIES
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
	priority: ''
};

export const FIELD_META = {
	totalWeight: { min: 35, max: 160, step: 0.5, inputmode: 'decimal' },
	bikeType: {},
	wheelSize: {},
	rimInternalWidth: { min: 13, max: 35, step: 0.5, inputmode: 'decimal' },
	tireWidthFront: { min: 23, max: 65, step: 1, inputmode: 'numeric' },
	tireWidthRear: { min: 23, max: 65, step: 1, inputmode: 'numeric' },
	tubeType: {},
	surface: {},
	priority: {}
};

/**
 * Convert a decimal comma to the canonical decimal point used by storage.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeNumberInput(value) {
	const trimmed = String(value ?? '').trim();
	if (!trimmed.includes('.') && trimmed.includes(',')) return trimmed.replace(',', '.');
	return trimmed;
}

/**
 * Reject a select value that is not one of the published options.
 * @param {string} key
 * @param {string} value
 * @returns {string}
 */
export function sanitizeValue(key, value) {
	if (key in NUMBER_RULES) {
		const normalized = normalizeNumberInput(value);
		if (normalized === '') return '';
		return Number.isFinite(Number(normalized)) ? normalized : '';
	}

	const options = SELECT_OPTIONS[key];
	if (!options) return value;
	return options.some((option) => option.value === value) ? value : '';
}
