import {
	PSI_TO_BAR,
	PSI_TO_KPA,
	convertPressure,
	kgToWeight,
	secondaryPressureUnit
} from '#lib/units.js';
import type { PressureUnit, WeightUnit } from '#lib/units.js';

export type BikeType = 'gravel' | 'road_aero' | 'hybrid' | 'folding';
export type Priority = 'comfort' | 'balanced' | 'efficiency';
export type Surface = 'cracked_asphalt' | 'smooth_asphalt' | 'deep_holes' | 'rough_gravel';
export type Conditions = 'dry' | 'mixed' | 'wet';
export type TubeType = 'butyl' | 'tpu' | 'tubeless_hooked' | 'tubeless_hookless';
export type WidthSource = 'measured' | 'estimated' | 'given';

export interface CalculatorInput {
	/** Total weight in kg. */
	totalWeight: number;
	/** Bicycle type. */
	bikeType: BikeType;
	/** Bead seat diameter in mm. */
	wheelSize: number;
	/** Rim internal width in mm, or null when blank. */
	rimInternalWidth: number | null;
	/** Nominal front tire width in mm. */
	tireWidthFront: number;
	/** Nominal rear tire width in mm. */
	tireWidthRear: number;
	/** Measured front tire width in mm, or null when blank. */
	measuredWidthFront: number | null;
	/** Measured rear tire width in mm, or null when blank. */
	measuredWidthRear: number | null;
	/** Tube or tubeless system. */
	tubeType: TubeType;
	/** Road surface. */
	surface: Surface;
	/** Surface conditions. */
	conditions: Conditions;
	/** Main priority. */
	priority: Priority;
}

export interface CalculationDetails {
	frontShare: number;
	rearShare: number;
	baseFront: number;
	baseRear: number;
	priorityFactor: number;
	surfaceFactor: number;
	conditionFactor: number;
	sharedFactor: number;
	preTubeFront: number;
	preTubeRear: number;
	tubeFactor: number;
	postTubeFront: number;
	postTubeRear: number;
	floorFactor: number;
}

export interface CalculatorResult {
	targetFront: number;
	targetRear: number;
	rangeFrontLow: number;
	rangeFrontHigh: number;
	rangeRearLow: number;
	rangeRearHigh: number;
	floorFront: number;
	floorRear: number;
	effWidthFront: string;
	effWidthRear: string;
	widthSourceFront: WidthSource;
	widthSourceRear: WidthSource;
	frontLoad: string;
	rearLoad: string;
	hooklessCapped: boolean;
	details: CalculationDetails;
}

export const BIKE_FRONT_SPLIT: Record<BikeType, number> = {
	gravel: 0.44,
	road_aero: 0.47,
	hybrid: 0.38,
	folding: 0.36
};

export const PRIORITY_FACTOR: Record<Priority, number> = {
	comfort: 1.0,
	balanced: 1.07,
	efficiency: 1.14
};

export const SURFACE_FACTOR: Record<Surface, number> = {
	cracked_asphalt: 1.0,
	smooth_asphalt: 1.06,
	deep_holes: 1.08,
	rough_gravel: 0.94
};

export const CONDITION_FACTOR: Record<Conditions, number> = {
	dry: 1.0,
	mixed: 0.95,
	wet: 0.9
};

export const TUBE_FACTOR: Record<TubeType, number> = {
	butyl: 1.0,
	tpu: 0.97,
	tubeless_hooked: 0.91,
	tubeless_hookless: 0.91
};

export const FLOOR_FACTOR: Record<'tubeless' | 'tubed', number> = {
	tubeless: 0.9,
	tubed: 1.0
};

const HOOKLESS_CAP = 72;

/**
 * Keep a value inside a range.
 */
export function clamp(val: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, val));
}

/**
 * Build one pressure range around a rounded target.
 */
function buildRange(target: number, floor: number, cap: number) {
	const band = Math.max(1, Math.round(target * 0.05));
	const highRaw = target + band;
	const high = Math.min(cap, highRaw);
	const low = Math.min(target, Math.max(floor, target - band));
	return { low, high, capped: high < highRaw };
}

/**
 * Estimate the pressure for both wheels.
 */
export function calculate(p: CalculatorInput): CalculatorResult {
	const staticFrontShare = BIKE_FRONT_SPLIT[p.bikeType];
	const effFrontShare = 0.5 + 0.5 * (staticFrontShare - 0.5);
	const effRearShare = 1 - effFrontShare;

	const frontLoadEff = p.totalWeight * effFrontShare;
	const rearLoadEff = p.totalWeight * effRearShare;

	const rim = p.rimInternalWidth;
	const rimEstimated = rim === null;
	const rimFront = rim === null ? clamp(p.tireWidthFront * 0.55, 15, 32) : rim;
	const rimRear = rim === null ? clamp(p.tireWidthRear * 0.55, 15, 32) : rim;

	const measuredFront = p.measuredWidthFront ?? null;
	const measuredRear = p.measuredWidthRear ?? null;
	const widthFront =
		measuredFront === null
			? p.tireWidthFront + 0.4 * (rimFront - 0.5 * p.tireWidthFront)
			: measuredFront;
	const widthRear =
		measuredRear === null
			? p.tireWidthRear + 0.4 * (rimRear - 0.5 * p.tireWidthRear)
			: measuredRear;

	const widthSourceFront: WidthSource =
		measuredFront !== null ? 'measured' : rimEstimated ? 'estimated' : 'given';
	const widthSourceRear: WidthSource =
		measuredRear !== null ? 'measured' : rimEstimated ? 'estimated' : 'given';

	// Reference calibration point: 65 kg gravel, 40 mm on 22 mm rim, 700c -> 30.0 psi front / 33.02 psi rear
	const refLoadFront = 65 * 0.47;
	const refWidth = 40.8;
	const refDiameter = 622;

	const baseFront =
		30.0 *
		Math.pow(frontLoadEff / refLoadFront, 0.8) *
		Math.pow(refWidth / widthFront, 1.58) *
		Math.pow(refDiameter / p.wheelSize, 0.22);

	const baseRear =
		30.0 *
		Math.pow(rearLoadEff / refLoadFront, 0.8) *
		Math.pow(refWidth / widthRear, 1.58) *
		Math.pow(refDiameter / p.wheelSize, 0.22);

	const priorityFactor = PRIORITY_FACTOR[p.priority];
	const surfaceFactor = SURFACE_FACTOR[p.surface];
	const conditionFactor = CONDITION_FACTOR[p.conditions];
	const sharedFactor = priorityFactor * surfaceFactor * conditionFactor;

	const preTubeFront = baseFront * sharedFactor;
	const preTubeRear = baseRear * sharedFactor;

	const tubeMult = TUBE_FACTOR[p.tubeType];
	const postTubeFront = preTubeFront * tubeMult;
	const postTubeRear = preTubeRear * tubeMult;
	const isTubeless = p.tubeType === 'tubeless_hooked' || p.tubeType === 'tubeless_hookless';
	const floorMult = isTubeless ? FLOOR_FACTOR.tubeless : FLOOR_FACTOR.tubed;
	const floorFrontValue = Math.round(baseFront * floorMult);
	const floorRearValue = Math.round(baseRear * floorMult);

	let targetFront = Math.max(floorFrontValue, Math.round(postTubeFront));
	let targetRear = Math.max(floorRearValue, Math.round(postTubeRear));

	let hooklessCapped = false;
	if (p.tubeType === 'tubeless_hookless') {
		if (targetFront > HOOKLESS_CAP) {
			targetFront = HOOKLESS_CAP;
			hooklessCapped = true;
		}
		if (targetRear > HOOKLESS_CAP) {
			targetRear = HOOKLESS_CAP;
			hooklessCapped = true;
		}
	}

	const cap = p.tubeType === 'tubeless_hookless' ? HOOKLESS_CAP : Infinity;
	const rangeFront = buildRange(targetFront, floorFrontValue, cap);
	const rangeRear = buildRange(targetRear, floorRearValue, cap);
	if (rangeFront.capped || rangeRear.capped) hooklessCapped = true;

	return {
		targetFront,
		targetRear,
		rangeFrontLow: rangeFront.low,
		rangeFrontHigh: rangeFront.high,
		rangeRearLow: rangeRear.low,
		rangeRearHigh: rangeRear.high,
		floorFront: floorFrontValue,
		floorRear: floorRearValue,
		effWidthFront: widthFront.toFixed(1),
		effWidthRear: widthRear.toFixed(1),
		widthSourceFront,
		widthSourceRear,
		frontLoad: frontLoadEff.toFixed(1),
		rearLoad: rearLoadEff.toFixed(1),
		hooklessCapped,
		details: {
			frontShare: effFrontShare,
			rearShare: effRearShare,
			baseFront,
			baseRear,
			priorityFactor,
			surfaceFactor,
			conditionFactor,
			sharedFactor,
			preTubeFront,
			preTubeRear,
			tubeFactor: tubeMult,
			postTubeFront,
			postTubeRear,
			floorFactor: floorMult
		}
	};
}

/**
 * Format a pressure in the selected display unit.
 */
export function formatPressure(psi: number, unit: PressureUnit = 'psi'): string {
	if (unit === 'bar') return convertPressure(psi, 'bar').toFixed(2) + ' bar';
	if (unit === 'kpa') return Math.round(convertPressure(psi, 'kpa')) + ' kPa';
	return Math.round(psi) + ' psi';
}

/**
 * Format the secondary label shown below the main value: bar for psi, otherwise psi.
 */
export function formatSecondaryPressure(psi: number, unit: PressureUnit = 'psi'): string {
	return formatPressure(psi, secondaryPressureUnit(unit));
}

/**
 * Format a pressure range in the selected display unit.
 */
export function formatRange(
	lowPsi: number,
	highPsi: number,
	unit: PressureUnit = 'psi'
): string {
	if (unit === 'bar') {
		return (
			convertPressure(lowPsi, 'bar').toFixed(2) +
			' to ' +
			convertPressure(highPsi, 'bar').toFixed(2) +
			' bar'
		);
	}
	if (unit === 'kpa') {
		return (
			Math.round(convertPressure(lowPsi, 'kpa')) +
			' to ' +
			Math.round(convertPressure(highPsi, 'kpa')) +
			' kPa'
		);
	}
	return Math.round(lowPsi) + ' to ' + Math.round(highPsi) + ' psi';
}

/**
 * Format an intermediate pressure value with two decimals in psi or bar and one decimal in kPa.
 */
export function formatPressureValue(psi: number, unit: PressureUnit = 'psi'): string {
	if (unit === 'bar') return convertPressure(psi, 'bar').toFixed(2) + ' bar';
	if (unit === 'kpa') return convertPressure(psi, 'kpa').toFixed(1) + ' kPa';
	return psi.toFixed(2) + ' psi';
}

/**
 * Format a fixed pressure limit in the selected display unit with a second unit.
 */
export function formatPressureLimit(psi: number, unit: PressureUnit = 'psi'): string {
	if (unit === 'bar') {
		return (psi * PSI_TO_BAR).toFixed(1) + ' bar (' + psi + ' psi)';
	}
	if (unit === 'kpa') {
		return Math.round(psi * PSI_TO_KPA) + ' kPa (' + psi + ' psi)';
	}
	return psi + ' psi (' + (psi * PSI_TO_BAR).toFixed(1) + ' bar)';
}

/**
 * Format a weight in the selected display unit.
 */
export function formatWeight(kgValue: string | number, unit: WeightUnit = 'kg'): string {
	const kg = typeof kgValue === 'number' ? kgValue : parseFloat(kgValue);
	if (!Number.isFinite(kg)) return '';
	return kgToWeight(kg, unit).toFixed(1) + ' ' + unit;
}
