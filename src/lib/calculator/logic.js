/**
 * @typedef {'gravel' | 'road_aero' | 'hybrid' | 'folding'} BikeType
 * @typedef {'comfort' | 'balanced' | 'efficiency' | 'protection'} Priority
 * @typedef {'cracked_asphalt' | 'smooth_asphalt' | 'deep_holes' | 'rough_gravel'} Surface
 * @typedef {'butyl' | 'tpu_gravel' | 'tpu_light' | 'tubeless_hooked' | 'tubeless_hookless'} TubeType
 * @typedef {'psi' | 'bar' | 'kpa'} Unit
 *
 * @typedef {object} CalculatorInput
 * @property {number} totalWeight Total weight in kg.
 * @property {BikeType} bikeType Bicycle type.
 * @property {number} wheelSize Bead seat diameter in mm.
 * @property {number | null} rimInternalWidth Rim internal width in mm, or null when blank.
 * @property {number} tireWidthFront Front tire width in mm.
 * @property {number} tireWidthRear Rear tire width in mm.
 * @property {TubeType} tubeType Tube or tubeless system.
 * @property {Surface} surface Road surface.
 * @property {Priority} priority Main priority.
 * @property {Unit} unit Display unit.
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
 * @property {boolean} rimEstimated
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
	efficiency: 1.14,
	protection: 1.18
};

export const SURFACE_FACTOR = {
	cracked_asphalt: 1.0,
	smooth_asphalt: 1.06,
	deep_holes: 1.08,
	rough_gravel: 0.94
};

export const TUBE_FACTOR = {
	butyl: 1.0,
	tpu_gravel: 0.97,
	tpu_light: 1.0,
	tubeless_hooked: 0.91,
	tubeless_hookless: 0.91
};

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
 * Estimate the cold pressure for both wheels.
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

	const effWidthFront = p.tireWidthFront + 0.4 * (rimFront - 0.5 * p.tireWidthFront);
	const effWidthRear = p.tireWidthRear + 0.4 * (rimRear - 0.5 * p.tireWidthRear);

	// Reference calibration point: 65 kg gravel, 40 mm on 22 mm rim, 700c -> 30.0 psi front / 33.02 psi rear
	const refLoadFront = 65 * 0.47;
	const refWidth = 40.8;
	const refDiameter = 622;

	const baseFront =
		30.0 *
		Math.pow(frontLoadEff / refLoadFront, 0.8) *
		Math.pow(refWidth / effWidthFront, 1.58) *
		Math.pow(refDiameter / p.wheelSize, 0.22);

	const baseRear =
		30.0 *
		Math.pow(rearLoadEff / refLoadFront, 0.8) *
		Math.pow(refWidth / effWidthRear, 1.58) *
		Math.pow(refDiameter / p.wheelSize, 0.22);

	const sharedFactor = PRIORITY_FACTOR[p.priority] * SURFACE_FACTOR[p.surface];

	const preTubeFront = baseFront * sharedFactor;
	const preTubeRear = baseRear * sharedFactor;

	const tubeMult = TUBE_FACTOR[p.tubeType];

	let targetFront = preTubeFront * tubeMult;
	let targetRear = preTubeRear * tubeMult;

	const isTubeless = p.tubeType === 'tubeless_hooked' || p.tubeType === 'tubeless_hookless';
	const floorFactor = isTubeless ? 0.84 : 0.935;
	const floorFront = Math.round(preTubeFront * floorFactor);
	const floorRear = Math.round(preTubeRear * floorFactor);

	targetFront = Math.max(floorFront, Math.round(targetFront));
	targetRear = Math.max(floorRear, Math.round(targetRear));

	let rangeFrontLow = Math.max(floorFront, targetFront - 1);
	let rangeFrontHigh = targetFront + 1;
	let rangeRearLow = Math.max(floorRear, targetRear - 1);
	let rangeRearHigh = targetRear + 1;

	if (p.tubeType === 'tpu_gravel') {
		rangeFrontLow = targetFront;
		rangeFrontHigh = targetFront + 1;
		rangeRearLow = targetRear;
		rangeRearHigh = targetRear + 1;
	}

	const hooklessCap = p.tubeType === 'tubeless_hookless' ? 72.5 : Infinity;
	let hooklessCapped = false;
	if (targetFront > hooklessCap) {
		targetFront = Math.floor(hooklessCap);
		rangeFrontLow = targetFront - 1;
		rangeFrontHigh = targetFront;
		hooklessCapped = true;
	}
	if (targetRear > hooklessCap) {
		targetRear = Math.floor(hooklessCap);
		rangeRearLow = targetRear - 1;
		rangeRearHigh = targetRear;
		hooklessCapped = true;
	}

	return {
		targetFront,
		targetRear,
		rangeFrontLow,
		rangeFrontHigh,
		rangeRearLow,
		rangeRearHigh,
		floorFront,
		floorRear,
		effWidthFront: effWidthFront.toFixed(1),
		effWidthRear: effWidthRear.toFixed(1),
		rimEstimated,
		frontLoad: frontLoadEff.toFixed(1),
		rearLoad: rearLoadEff.toFixed(1),
		hooklessCapped
	};
}

/**
 * Format a pressure in the chosen display unit.
 * @param {number} psi
 * @param {Unit} unit
 * @returns {string}
 */
export function formatPressure(psi, unit) {
	if (unit === 'bar') {
		return (psi * 0.0689476).toFixed(2) + ' bar';
	}
	if (unit === 'kpa') {
		return Math.round(psi * 6.89476) + ' kPa';
	}
	return Math.round(psi) + ' psi';
}

/**
 * Format the secondary pressure shown below the main value.
 * @param {number} psi
 * @param {Unit} unit
 * @returns {string}
 */
export function formatSecondaryPressure(psi, unit) {
	if (unit === 'psi') {
		return (psi * 0.0689476).toFixed(2) + ' bar';
	}
	return Math.round(psi) + ' psi';
}

/**
 * Format a pressure range.
 * @param {number} lowPsi
 * @param {number} highPsi
 * @param {Unit} unit
 * @returns {string}
 */
export function formatRange(lowPsi, highPsi, unit) {
	if (unit === 'bar') {
		return (lowPsi * 0.0689476).toFixed(2) + ' to ' + (highPsi * 0.0689476).toFixed(2) + ' bar';
	}
	if (unit === 'kpa') {
		return Math.round(lowPsi * 6.89476) + ' to ' + Math.round(highPsi * 6.89476) + ' kPa';
	}
	return Math.round(lowPsi) + ' to ' + Math.round(highPsi) + ' psi';
}
