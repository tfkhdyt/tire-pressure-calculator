/**
 * @typedef {'gravel' | 'road_aero' | 'hybrid' | 'folding'} BikeType
 * @typedef {'comfort' | 'balanced' | 'efficiency'} Priority
 * @typedef {'cracked_asphalt' | 'smooth_asphalt' | 'deep_holes' | 'rough_gravel'} Surface
 * @typedef {'dry' | 'mixed' | 'wet'} Conditions
 * @typedef {'butyl' | 'tpu' | 'tubeless_hooked' | 'tubeless_hookless'} TubeType
 * @typedef {'measured' | 'estimated' | 'given'} WidthSource
 *
 * @typedef {object} CalculatorInput
 * @property {number} totalWeight Total weight in kg.
 * @property {BikeType} bikeType Bicycle type.
 * @property {number} wheelSize Bead seat diameter in mm.
 * @property {number | null} rimInternalWidth Rim internal width in mm, or null when blank.
 * @property {number} tireWidthFront Nominal front tire width in mm.
 * @property {number} tireWidthRear Nominal rear tire width in mm.
 * @property {number | null} measuredWidthFront Measured front tire width in mm, or null when blank.
 * @property {number | null} measuredWidthRear Measured rear tire width in mm, or null when blank.
 * @property {TubeType} tubeType Tube or tubeless system.
 * @property {Surface} surface Road surface.
 * @property {Conditions} conditions Surface conditions.
 * @property {Priority} priority Main priority.
 *
 * @typedef {object} CalculatorResult
 * @property {number} targetFront
 * @property {number} targetRear
 * @property {number} rangeFrontLow
 * @property {number} rangeFrontHigh
 * @property {number} rangeRearLow
 * @property {number} rangeRearHigh
 * @property {number} floorFront
 * @property {number} floorRear
 * @property {string} effWidthFront
 * @property {string} effWidthRear
 * @property {WidthSource} widthSourceFront
 * @property {WidthSource} widthSourceRear
 * @property {string} frontLoad
 * @property {string} rearLoad
 * @property {boolean} hooklessCapped
 */

export const BIKE_FRONT_SPLIT = {
	gravel: 0.44,
	road_aero: 0.47,
	hybrid: 0.38,
	folding: 0.36
};

export const PRIORITY_FACTOR = {
	comfort: 1.0,
	balanced: 1.07,
	efficiency: 1.14
};

export const SURFACE_FACTOR = {
	cracked_asphalt: 1.0,
	smooth_asphalt: 1.06,
	deep_holes: 1.08,
	rough_gravel: 0.94
};

export const CONDITION_FACTOR = {
	dry: 1.0,
	mixed: 0.95,
	wet: 0.9
};

export const TUBE_FACTOR = {
	butyl: 1.0,
	tpu: 0.97,
	tubeless_hooked: 0.91,
	tubeless_hookless: 0.91
};

export const FLOOR_FACTOR = {
	tubeless: 0.9,
	tubed: 1.0
};

const HOOKLESS_CAP = 72;

/**
 * Keep a value inside a range.
 * @param {number} val
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(val, min, max) {
	return Math.min(max, Math.max(min, val));
}

/**
 * Build one pressure range around a rounded target.
 * @param {number} target
 * @param {number} floor
 * @param {number} cap
 * @returns {{ low: number, high: number, capped: boolean }}
 */
function buildRange(target, floor, cap) {
	const band = Math.max(1, Math.round(target * 0.05));
	const highRaw = target + band;
	const high = Math.min(cap, highRaw);
	const low = Math.min(target, Math.max(floor, target - band));
	return { low, high, capped: high < highRaw };
}

/**
 * Estimate the pressure for both wheels.
 * @param {CalculatorInput} p
 * @returns {CalculatorResult}
 */
export function calculate(p) {
	const staticFrontShare = BIKE_FRONT_SPLIT[p.bikeType];
	const effFrontShare = 0.5 + 0.5 * (staticFrontShare - 0.5);
	const effRearShare = 1 - effFrontShare;

	const frontLoadEff = p.totalWeight * effFrontShare;
	const rearLoadEff = p.totalWeight * effRearShare;

	const rimEstimated = p.rimInternalWidth === null;
	const rimFront = rimEstimated ? clamp(p.tireWidthFront * 0.55, 15, 32) : p.rimInternalWidth;
	const rimRear = rimEstimated ? clamp(p.tireWidthRear * 0.55, 15, 32) : p.rimInternalWidth;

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

	const widthSourceFront = measuredFront !== null ? 'measured' : rimEstimated ? 'estimated' : 'given';
	const widthSourceRear = measuredRear !== null ? 'measured' : rimEstimated ? 'estimated' : 'given';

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

	const sharedFactor =
		PRIORITY_FACTOR[p.priority] *
		SURFACE_FACTOR[p.surface] *
		CONDITION_FACTOR[p.conditions];

	const preTubeFront = baseFront * sharedFactor;
	const preTubeRear = baseRear * sharedFactor;

	const tubeMult = TUBE_FACTOR[p.tubeType];
	const isTubeless = p.tubeType === 'tubeless_hooked' || p.tubeType === 'tubeless_hookless';
	const floorMult = isTubeless ? FLOOR_FACTOR.tubeless : FLOOR_FACTOR.tubed;
	const floorFrontValue = Math.round(baseFront * floorMult);
	const floorRearValue = Math.round(baseRear * floorMult);

	let targetFront = Math.max(floorFrontValue, Math.round(preTubeFront * tubeMult));
	let targetRear = Math.max(floorRearValue, Math.round(preTubeRear * tubeMult));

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
		hooklessCapped
	};
}

/**
 * Format a pressure in psi.
 * @param {number} psi
 * @returns {string}
 */
export function formatPressure(psi) {
	return Math.round(psi) + ' psi';
}

/**
 * Format the secondary bar label shown below the main value.
 * @param {number} psi
 * @returns {string}
 */
export function formatSecondaryPressure(psi) {
	return (psi * 0.0689476).toFixed(2) + ' bar';
}

/**
 * Format a pressure range in psi.
 * @param {number} lowPsi
 * @param {number} highPsi
 * @returns {string}
 */
export function formatRange(lowPsi, highPsi) {
	return Math.round(lowPsi) + ' to ' + Math.round(highPsi) + ' psi';
}
