import { describe, expect, test } from 'vitest';
import {
	BIKE_FRONT_SPLIT,
	PRIORITY_FACTOR,
	SURFACE_FACTOR,
	TUBE_FACTOR,
	calculate,
	clamp,
	formatPressure,
	formatRange,
	formatSecondaryPressure
} from '#lib/calculator/logic.js';

const BASELINE = {
	totalWeight: 75,
	bikeType: 'gravel',
	wheelSize: 622,
	rimInternalWidth: 22,
	tireWidthFront: 40,
	tireWidthRear: 40,
	tubeType: 'tubeless_hooked',
	surface: 'cracked_asphalt',
	priority: 'balanced',
	unit: 'psi'
};

function calculateWith(overrides) {
	return calculate(Object.assign({}, BASELINE, overrides));
}

function targets(result) {
	return [result.targetFront, result.targetRear];
}

function ranges(result) {
	return [result.rangeFrontLow, result.rangeFrontHigh, result.rangeRearLow, result.rangeRearHigh];
}

describe('calculator logic', () => {
	test('baseline setup matches the worked example', () => {
		const r = calculateWith({});

		expect(targets(r)).toEqual([33, 36]);
		expect(ranges(r)).toEqual([32, 34, 35, 37]);
		expect([r.floorFront, r.floorRear]).toEqual([30, 33]);
		expect([r.frontLoad, r.rearLoad]).toEqual(['35.3', '39.8']);
		expect([r.effWidthFront, r.effWidthRear]).toEqual(['40.8', '40.8']);
		expect(r.hooklessCapped).toBe(false);
		expect(r.rimEstimated).toBe(false);
	});

	test.each([
		['total weight 85 kg', { totalWeight: 85 }, [36, 40]],
		['upright flat bar bicycle', { bikeType: 'hybrid' }, [31, 38]],
		['wheel 584 mm', { wheelSize: 584 }, [33, 37]],
		['rim 28 mm', { rimInternalWidth: 28 }, [30, 33]],
		['tire 44 mm', { tireWidthFront: 44, tireWidthRear: 44 }, [29, 32]],
		['tire 28 mm', { tireWidthFront: 28, tireWidthRear: 28 }, [50, 55]],
		['butyl tube', { tubeType: 'butyl' }, [36, 40]],
		['gravel TPU tube', { tubeType: 'tpu_gravel' }, [35, 38]],
		['smooth asphalt', { surface: 'smooth_asphalt' }, [35, 38]],
		['rough gravel', { surface: 'rough_gravel' }, [31, 34]],
		['deep sharp holes', { surface: 'deep_holes' }, [35, 39]],
		['comfort priority', { priority: 'comfort' }, [31, 34]],
		['efficiency priority', { priority: 'efficiency' }, [35, 38]],
		['protection priority', { priority: 'protection' }, [36, 40]]
	])('%s matches the quick reference table', (_label, overrides, expected) => {
		expect(targets(calculateWith(overrides))).toEqual(expected);
	});

	test('a gravel TPU tube gives a one sided range', () => {
		const r = calculateWith({ tubeType: 'tpu_gravel' });

		expect(ranges(r)).toEqual([35, 36, 38, 39]);
		expect(r.rangeFrontLow).toBe(r.targetFront);
		expect(r.rangeRearLow).toBe(r.targetRear);
	});

	test('a hookless rim caps the target and the range at 72 psi', () => {
		const r = calculateWith({
			totalWeight: 100,
			tireWidthFront: 23,
			tireWidthRear: 23,
			surface: 'deep_holes',
			priority: 'protection',
			tubeType: 'tubeless_hookless'
		});

		expect(r.hooklessCapped).toBe(true);
		expect(targets(r)).toEqual([72, 72]);
		expect(ranges(r)).toEqual([71, 72, 71, 72]);
	});

	test('the range never drops below the minimum safe pressure', () => {
		const overrides = [
			{},
			{ priority: 'comfort', surface: 'rough_gravel', tubeType: 'tubeless_hooked' },
			{ totalWeight: 35, tireWidthFront: 65, tireWidthRear: 65, rimInternalWidth: 13 },
			{ totalWeight: 160, tireWidthFront: 23, tireWidthRear: 23, priority: 'protection' }
		];

		for (const item of overrides) {
			const r = calculateWith(item);
			expect(r.rangeFrontLow).toBeGreaterThanOrEqual(r.floorFront);
			expect(r.rangeRearLow).toBeGreaterThanOrEqual(r.floorRear);
			expect(r.targetFront).toBeGreaterThanOrEqual(r.floorFront);
			expect(r.targetRear).toBeGreaterThanOrEqual(r.floorRear);
		}
	});

	test('a blank rim width is estimated and clamped between 15 and 32 mm', () => {
		const narrow = calculate(
			Object.assign({}, BASELINE, {
				rimInternalWidth: null,
				tireWidthFront: 23,
				tireWidthRear: 23
			})
		);
		const wide = calculate(
			Object.assign({}, BASELINE, {
				rimInternalWidth: null,
				tireWidthFront: 65,
				tireWidthRear: 65
			})
		);

		expect(narrow.rimEstimated).toBe(true);
		expect(narrow.effWidthFront).toBe('24.4');
		expect(wide.rimEstimated).toBe(true);
		expect(wide.effWidthRear).toBe('64.8');
		expect(clamp(10, 15, 32)).toBe(15);
		expect(clamp(40, 15, 32)).toBe(32);
		expect(clamp(20, 15, 32)).toBe(20);
	});

	test('display formatting converts psi, bar, and kPa', () => {
		expect(formatPressure(33, 'psi')).toBe('33 psi');
		expect(formatPressure(33, 'bar')).toBe('2.28 bar');
		expect(formatPressure(33, 'kpa')).toBe('228 kPa');

		expect(formatSecondaryPressure(33, 'psi')).toBe('2.28 bar');
		expect(formatSecondaryPressure(33, 'kpa')).toBe('33 psi');

		expect(formatRange(32, 34, 'psi')).toBe('32 to 34 psi');
		expect(formatRange(32, 34, 'bar')).toBe('2.21 to 2.34 bar');
		expect(formatRange(32, 34, 'kpa')).toBe('221 to 234 kPa');
	});

	test('factor tables keep the published values', () => {
		expect(BIKE_FRONT_SPLIT).toEqual({
			gravel: 0.44,
			road_aero: 0.47,
			hybrid: 0.38,
			folding: 0.36
		});
		expect(PRIORITY_FACTOR).toEqual({
			comfort: 1,
			balanced: 1.07,
			efficiency: 1.14,
			protection: 1.18
		});
		expect(SURFACE_FACTOR).toEqual({
			cracked_asphalt: 1,
			smooth_asphalt: 1.06,
			deep_holes: 1.08,
			rough_gravel: 0.94
		});
		expect(TUBE_FACTOR).toEqual({
			butyl: 1,
			tpu_gravel: 0.97,
			tpu_light: 1,
			tubeless_hooked: 0.91,
			tubeless_hookless: 0.91
		});
	});
});
