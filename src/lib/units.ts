export type PressureUnit = 'psi' | 'bar' | 'kpa';
export type WeightUnit = 'kg' | 'lb';

export interface UnitOption {
	value: string;
	short: string;
	label: string;
}

export const PSI_TO_BAR = 0.0689476;
export const PSI_TO_KPA = 6.894757;
export const LB_PER_KG = 2.2046226218;

export const PRESSURE_UNIT_KEY = 'pressureUnit';
export const WEIGHT_UNIT_KEY = 'weightUnit';

export const PRESSURE_UNIT_OPTIONS: UnitOption[] = [
	{ value: 'psi', short: 'psi', label: 'Pounds per square inch' },
	{ value: 'bar', short: 'bar', label: 'Bar' },
	{ value: 'kpa', short: 'kPa', label: 'Kilopascals' }
];

export const WEIGHT_UNIT_OPTIONS: UnitOption[] = [
	{ value: 'kg', short: 'kg', label: 'Kilograms' },
	{ value: 'lb', short: 'lb', label: 'Pounds' }
];

export function normalizePressureUnit(value: unknown): PressureUnit {
	return value === 'bar' || value === 'kpa' ? value : 'psi';
}

export function normalizeWeightUnit(value: unknown): WeightUnit {
	return value === 'lb' ? 'lb' : 'kg';
}

export function pressureUnitLabel(unit: PressureUnit): string {
	return unit === 'kpa' ? 'kPa' : unit;
}

export function convertPressure(psi: number, unit: PressureUnit): number {
	if (unit === 'bar') return psi * PSI_TO_BAR;
	if (unit === 'kpa') return psi * PSI_TO_KPA;
	return psi;
}

export function secondaryPressureUnit(unit: PressureUnit): PressureUnit {
	return unit === 'psi' ? 'bar' : 'psi';
}

export function kgToWeight(kg: number, unit: WeightUnit): number {
	return unit === 'lb' ? kg * LB_PER_KG : kg;
}

export function weightToKg(value: number, unit: WeightUnit): number {
	return unit === 'lb' ? value / LB_PER_KG : value;
}

/**
 * Weight in kilograms, null when blank, or NaN when invalid.
 */
export function parseWeightToKg(raw: unknown, unit: WeightUnit): number | null {
	const text = String(raw ?? '').trim();
	if (text === '') return null;
	const value = Number(text);
	if (!Number.isFinite(value)) return NaN;
	return weightToKg(value, unit);
}

export function formatWeightFromKg(kg: number, unit: WeightUnit): string {
	const value = kgToWeight(kg, unit);
	return String(Math.round(value * 100) / 100);
}

export function readPressureUnit(): PressureUnit {
	try {
		return normalizePressureUnit(globalThis.localStorage?.getItem(PRESSURE_UNIT_KEY));
	} catch (error) {
		return 'psi';
	}
}

export function savePressureUnit(unit: PressureUnit): void {
	try {
		globalThis.localStorage?.setItem(PRESSURE_UNIT_KEY, unit);
	} catch (error) {
		// Storage can be blocked. The unit still works for this page.
	}
}

export function readWeightUnit(): WeightUnit {
	try {
		return normalizeWeightUnit(globalThis.localStorage?.getItem(WEIGHT_UNIT_KEY));
	} catch (error) {
		return 'kg';
	}
}

export function saveWeightUnit(unit: WeightUnit): void {
	try {
		globalThis.localStorage?.setItem(WEIGHT_UNIT_KEY, unit);
	} catch (error) {
		// Storage can be blocked. The unit still works for this page.
	}
}
