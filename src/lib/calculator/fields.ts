import { LB_PER_KG } from '#lib/units.js';
import type { WeightUnit } from '#lib/units.js';

export interface SelectOption {
	value: string;
	label: string;
}

export interface FieldLabel {
	key: string;
	label: string;
}

export interface NumberRule {
	min: number;
	max: number;
	label: string;
}

export type TireWidthUnit = 'mm' | 'in';
export type TireWidthMode = 'nominal' | 'measured';

export const ALL_KEYS = [
	'totalWeight',
	'bikeType',
	'wheelSize',
	'rimInternalWidth',
	'tireWidthFront',
	'measuredWidthFront',
	'tireWidthRear',
	'measuredWidthRear',
	'tubeType',
	'surface',
	'conditions',
	'priority'
];

export const FIELD_ORDER = ALL_KEYS;

export const MM_PER_INCH = 25.4;

export const TIRE_WIDTH_KEYS = [
	'tireWidthFront',
	'tireWidthRear',
	'measuredWidthFront',
	'measuredWidthRear'
];

export const TIRE_WIDTH_UNITS: SelectOption[] = [
	{ value: 'mm', label: 'Millimetres (mm)' },
	{ value: 'in', label: 'Inches (in)' }
];

export const TIRE_WIDTH_MODES: SelectOption[] = [
	{ value: 'nominal', label: 'Nominal width (tire sidewall)' },
	{ value: 'measured', label: 'Measured width (mounted casing)' }
];

export const NUMBER_RULES: Record<string, NumberRule> = {
	totalWeight: { min: 35, max: 160, label: 'Total weight' },
	tireWidthFront: { min: 23, max: 65, label: 'Front tire width' },
	tireWidthRear: { min: 23, max: 65, label: 'Rear tire width' },
	rimInternalWidth: { min: 13, max: 35, label: 'Rim internal width' },
	measuredWidthFront: { min: 20, max: 75, label: 'Front measured tire width' },
	measuredWidthRear: { min: 20, max: 75, label: 'Rear measured tire width' }
};

const BASE_REQUIRED_FIELDS: FieldLabel[] = [
	{ key: 'totalWeight', label: 'Total weight (kg)' },
	{ key: 'bikeType', label: 'Bicycle type and posture' },
	{ key: 'wheelSize', label: 'Wheel size' },
	{ key: 'tubeType', label: 'Tube or tubeless system' },
	{ key: 'surface', label: 'Road surface' },
	{ key: 'conditions', label: 'Conditions' },
	{ key: 'priority', label: 'Main priority' }
];

export function isTireWidthKey(key: string): boolean {
	return TIRE_WIDTH_KEYS.includes(key);
}

export function normalizeTireWidthUnit(value: unknown): TireWidthUnit {
	return value === 'in' ? 'in' : 'mm';
}

export function normalizeTireWidthMode(value: unknown): TireWidthMode {
	return value === 'measured' ? 'measured' : 'nominal';
}

/**
 * Infer the width input mode for saved setups and Share codes that predate it.
 * A measured width took priority in earlier versions, so keep that choice.
 */
export function inferTireWidthMode(values: Record<string, unknown> | undefined): TireWidthMode {
	if (!values || typeof values !== 'object') return 'nominal';
	const measured = ['measuredWidthFront', 'measuredWidthRear'].some(
		(key) => String(values[key] ?? '').trim() !== ''
	);
	return measured ? 'measured' : 'nominal';
}

export function tireWidthLabel(
	key: string,
	{ sameTireWidth = true, unit = 'mm' }: { sameTireWidth?: boolean; unit?: TireWidthUnit } = {}
): string {
	const suffix = '(' + unit + ')';
	if (key === 'tireWidthRear') return 'Rear tire width ' + suffix;
	if (key === 'measuredWidthRear') return 'Rear measured tire width ' + suffix;
	if (key === 'measuredWidthFront') {
		return (sameTireWidth ? 'Measured tire width' : 'Front measured tire width') + ' ' + suffix;
	}
	return (sameTireWidth ? 'Tire width' : 'Front tire width') + ' ' + suffix;
}

export function totalWeightLabel(weightUnit: WeightUnit = 'kg'): string {
	return 'Total weight (' + weightUnit + ')';
}

export function totalWeightHint(weightUnit: WeightUnit = 'kg'): string {
	return weightUnit === 'lb'
		? 'Body + bicycle + water + bags (1 lb = 0.45 kg)'
		: 'Body + bicycle + water + bags (1 kg = 2.2 lbs)';
}

/**
 * Display range, step, and placeholder for the Total weight field.
 * Pound limits round inward so every accepted value stays inside the kg range.
 */
export function weightDisplayRule(weightUnit: WeightUnit = 'kg'): {
	min: number;
	max: number;
	step: number;
	placeholder: string;
} {
	const rule = NUMBER_RULES.totalWeight;
	if (weightUnit === 'lb') {
		const min = Math.ceil(rule.min * LB_PER_KG);
		const max = Math.floor(rule.max * LB_PER_KG);
		return { min, max, step: 0.5, placeholder: min + ' to ' + max };
	}
	return { min: rule.min, max: rule.max, step: 0.5, placeholder: rule.min + ' to ' + rule.max };
}

export function requiredFieldsFor(
	mode: TireWidthMode,
	unit: TireWidthUnit,
	sameTireWidth: boolean,
	weightUnit: WeightUnit = 'kg'
): FieldLabel[] {
	const frontKey = mode === 'measured' ? 'measuredWidthFront' : 'tireWidthFront';
	const rearKey = mode === 'measured' ? 'measuredWidthRear' : 'tireWidthRear';
	const fields: FieldLabel[] = [
		{ key: 'totalWeight', label: totalWeightLabel(weightUnit) },
		...BASE_REQUIRED_FIELDS.slice(1, 3)
	];
	fields.push({ key: frontKey, label: tireWidthLabel(frontKey, { sameTireWidth, unit }) });
	if (!sameTireWidth) {
		fields.push({ key: rearKey, label: tireWidthLabel(rearKey, { sameTireWidth, unit }) });
	}
	fields.push(...BASE_REQUIRED_FIELDS.slice(3));
	return fields;
}

/**
 * Display range and step for a tire width field in millimetres or inches.
 * Inch limits round inward so every accepted value stays inside the mm range.
 */
export function widthDisplayRule(
	key: string,
	unit: TireWidthUnit
): { min: number; max: number; step: number; placeholder: string } {
	const rule = NUMBER_RULES[key];
	const measured = key === 'measuredWidthFront' || key === 'measuredWidthRear';
	if (unit === 'in') {
		const min = Math.ceil((rule.min / MM_PER_INCH) * 100) / 100;
		const max = Math.floor((rule.max / MM_PER_INCH) * 100) / 100;
		return { min, max, step: 0.01, placeholder: min + ' to ' + max };
	}
	const step = measured ? 0.1 : 1;
	return {
		min: rule.min,
		max: rule.max,
		step,
		placeholder: rule.min + ' to ' + rule.max
	};
}

/**
 * Width in millimetres, null when blank, or NaN when invalid.
 */
export function parseTireWidthToMm(raw: unknown, unit: TireWidthUnit): number | null {
	const text = String(raw ?? '').trim();
	if (text === '') return null;
	const value = Number(text);
	if (!Number.isFinite(value)) return NaN;
	return unit === 'in' ? value * MM_PER_INCH : value;
}

export function formatTireWidthFromMm(mm: number, unit: TireWidthUnit): string {
	const value = unit === 'in' ? mm / MM_PER_INCH : mm;
	return String(Math.round(value * 100) / 100);
}

export const BIKE_TYPES: SelectOption[] = [
	{ value: 'gravel', label: 'Gravel or endurance road (drop bar)' },
	{ value: 'road_aero', label: 'Race or aero road (drop bar)' },
	{ value: 'hybrid', label: 'Upright flat-bar (hybrid, city, or MTB)' },
	{ value: 'folding', label: 'Folding bicycle' }
];

export const WHEEL_SIZES: SelectOption[] = [
	{ value: '622', label: '700c / 29 in (622 mm)' },
	{ value: '584', label: '650b / 27.5 in (584 mm)' },
	{ value: '559', label: '26 in (559 mm)' },
	{ value: '507', label: '24 in (507 mm)' },
	{ value: '406', label: '20 in (406 mm)' },
	{ value: '349', label: '16 in (349 mm)' }
];

export const TUBE_TYPES: SelectOption[] = [
	{ value: 'butyl', label: 'Standard butyl inner tube' },
	{ value: 'tpu', label: 'TPU inner tube' },
	{ value: 'tubeless_hooked', label: 'Tubeless (hooked rim)' },
	{ value: 'tubeless_hookless', label: 'Tubeless (hookless rim)' }
];

export const SURFACES: SelectOption[] = [
	{ value: 'smooth_asphalt', label: 'Smooth pavement' },
	{ value: 'cracked_asphalt', label: 'Worn pavement' },
	{ value: 'deep_holes', label: 'Poor pavement' },
	{ value: 'rough_gravel', label: 'Rough gravel or dirt road' }
];

export const CONDITIONS: SelectOption[] = [
	{ value: 'dry', label: 'Dry' },
	{ value: 'mixed', label: 'Mixed' },
	{ value: 'wet', label: 'Wet' }
];

export const PRIORITIES: SelectOption[] = [
	{ value: 'comfort', label: 'Maximum comfort on rough roads' },
	{ value: 'balanced', label: 'Balanced comfort, protection, and speed' },
	{ value: 'efficiency', label: 'Maximum speed or efficiency' }
];

export const SELECT_OPTIONS: Record<string, SelectOption[]> = {
	bikeType: BIKE_TYPES,
	wheelSize: WHEEL_SIZES,
	tubeType: TUBE_TYPES,
	surface: SURFACES,
	conditions: CONDITIONS,
	priority: PRIORITIES,
	tireWidthUnit: TIRE_WIDTH_UNITS,
	tireWidthMode: TIRE_WIDTH_MODES
};

export const EMPTY_VALUES: Record<string, string> = {
	totalWeight: '',
	bikeType: '',
	wheelSize: '',
	rimInternalWidth: '',
	tireWidthFront: '',
	measuredWidthFront: '',
	tireWidthRear: '',
	measuredWidthRear: '',
	tubeType: '',
	surface: '',
	conditions: 'mixed',
	priority: ''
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
		tip: 'Wider rims increase mounted tire width and air volume, which lowers target pressure. Blank estimates from tire width. Not used for a wheel with a measured tire width.',
		hint: 'Optional: leave blank to estimate from tire width',
		min: 13,
		max: 35,
		step: 0.5,
		placeholder: '13 to 35',
		inputmode: 'decimal'
	},
	tireWidthMode: {
		label: 'Tire width input',
		tip: 'Choose Nominal width to read the number on the tire sidewall. Choose Measured width to use the widest point of the mounted casing. Only the selected input is shown and used.'
	},
	tireWidthUnit: {
		label: 'Tire width unit',
		tip: 'Choose millimetres or inches for the tire width inputs. The estimate uses millimetres.'
	},
	tireWidthFront: {
		label: 'Tire width (mm)',
		help: 'Tire width',
		labelWhenSplit: 'Front tire width (mm)',
		tip: 'Nominal width from the tire sidewall. Wider tires hold more air volume and lower target pressure strongly. Narrower tires need higher pressure.',
		hint: 'Nominal sidewall width. 1 in = 25.4 mm',
		min: 23,
		max: 65,
		step: 1,
		placeholder: '23 to 65',
		inputmode: 'numeric'
	},
	measuredWidthFront: {
		label: 'Measured tire width (mm)',
		help: 'Measured front tire width',
		labelWhenSplit: 'Front measured tire width (mm)',
		tip: 'Actual casing width after mounting. The rim width no longer changes the result. Measure the widest part of the mounted casing.',
		hint: 'Measure the widest part of the mounted casing',
		min: 20,
		max: 75,
		step: 0.1,
		placeholder: '20 to 75',
		inputmode: 'decimal'
	},
	tireWidthRear: {
		label: 'Rear tire width (mm)',
		help: 'Rear tire width',
		tip: 'Nominal width from the rear tire sidewall. Wider rear tires hold more air volume and lower rear pressure strongly. Narrower tires need higher pressure.',
		hint: 'Nominal sidewall width. 1 in = 25.4 mm',
		min: 23,
		max: 65,
		step: 1,
		placeholder: '23 to 65',
		inputmode: 'numeric'
	},
	measuredWidthRear: {
		label: 'Rear measured tire width (mm)',
		help: 'Rear measured tire width',
		tip: 'Actual rear casing width after mounting. The rim width no longer changes the result. Measure the widest part of the mounted casing.',
		hint: 'Measure the widest part of the mounted casing',
		min: 20,
		max: 75,
		step: 0.1,
		placeholder: '20 to 75',
		inputmode: 'decimal'
	},
	tubeType: {
		label: 'Tube or tubeless system',
		tip: 'Tubeless lowers pressure and removes tube pinch-flat risk. TPU lowers pressure slightly. Hookless rims have a maximum safe pressure of 72.5 psi.'
	},
	surface: {
		label: 'Road surface',
		tip: 'Rough gravel lowers pressure for grip. Smooth pavement and poor pavement raise pressure for speed or pinch protection.'
	},
	conditions: {
		label: 'Conditions',
		help: 'Surface conditions',
		tip: 'Wet and mixed conditions lower target pressure for more grip. They do not change the minimum safe pressure.'
	},
	priority: {
		label: 'Main priority',
		tip: 'Comfort lowers pressure to absorb bumps. Efficiency raises pressure to reduce tire flex and rim hits. Balanced sits between them.'
	}
} as const;

/**
 * Reject a select value that is not one of the published options.
 */
export function sanitizeValue(key: string, value: string): string {
	if (key in NUMBER_RULES) {
		const trimmed = value.trim();
		if (trimmed === '') return '';
		return Number.isFinite(Number(trimmed)) ? trimmed : '';
	}

	const options = SELECT_OPTIONS[key];
	if (!options) return value;
	return options.some((option) => option.value === value) ? value : '';
}
