import { describe, expect, test } from 'vitest';
import {
	BIKE_FRONT_SPLIT,
	CONDITION_FACTOR,
	FLOOR_FACTOR,
	PRIORITY_FACTOR,
	SURFACE_FACTOR,
	TUBE_FACTOR,
	calculate,
	clamp,
	formatPressure,
	formatRange,
	formatSecondaryPressure
} from '#lib/calculator/logic.js';
import type { CalculatorInput, CalculatorResult } from '#lib/calculator/logic.js';

const BASELINE: CalculatorInput = {
	totalWeight: 75,
	bikeType: 'gravel',
	wheelSize: 622,
	rimInternalWidth: 22,
	tireWidthFront: 40,
	tireWidthRear: 40,
	measuredWidthFront: null,
	measuredWidthRear: null,
	tubeType: 'tubeless_hooked',
	surface: 'cracked_asphalt',
	conditions: 'dry',
	priority: 'balanced'
};

function calculateWith(overrides: Partial<CalculatorInput>) {
	return calculate(Object.assign({}, BASELINE, overrides));
}

function targets(result: CalculatorResult) {
	return [result.targetFront, result.targetRear];
}

function ranges(result: CalculatorResult) {
	return [result.rangeFrontLow, result.rangeFrontHigh, result.rangeRearLow, result.rangeRearHigh];
}

describe('calculator logic', () => {
	test('baseline setup matches the worked example', () => {
		const r = calculateWith({});

		expect(targets(r)).toEqual([33, 36]);
		expect(ranges(r)).toEqual([31, 35, 34, 38]);
		expect([r.floorFront, r.floorRear]).toEqual([30, 33]);
		expect([r.frontLoad, r.rearLoad]).toEqual(['35.3', '39.8']);
		expect([r.effWidthFront, r.effWidthRear]).toEqual(['40.8', '40.8']);
		expect([r.widthSourceFront, r.widthSourceRear]).toEqual(['given', 'given']);
		expect(r.hooklessCapped).toBe(false);
	});

	const cases: Array<[string, Partial<CalculatorInput>, number[]]> = [
		['total weight 85 kg', { totalWeight: 85 }, [36, 40]],
		['upright flat bar bicycle', { bikeType: 'hybrid' }, [31, 38]],
		['wheel 584 mm', { wheelSize: 584 }, [33, 37]],
		['rim 28 mm', { rimInternalWidth: 28 }, [30, 33]],
		['tire 44 mm', { tireWidthFront: 44, tireWidthRear: 44 }, [29, 32]],
		['tire 28 mm', { tireWidthFront: 28, tireWidthRear: 28 }, [50, 55]],
		['butyl tube', { tubeType: 'butyl' }, [36, 40]],
		['TPU tube', { tubeType: 'tpu' }, [35, 38]],
		['smooth pavement', { surface: 'smooth_asphalt' }, [35, 38]],
		['rough gravel', { surface: 'rough_gravel' }, [31, 34]],
		['poor pavement', { surface: 'deep_holes' }, [35, 39]],
		['mixed conditions', { conditions: 'mixed' }, [31, 34]],
		['wet conditions', { conditions: 'wet' }, [30, 33]],
		['comfort priority', { priority: 'comfort' }, [31, 34]],
		['efficiency priority', { priority: 'efficiency' }, [35, 38]]
	];

	test.each(cases)('%s matches the quick reference table', (_label, overrides, expected) => {
		expect(targets(calculateWith(overrides))).toEqual(expected);
	});

	test('a TPU tube uses the normal symmetric range', () => {
		const r = calculateWith({ tubeType: 'tpu' });

		expect(targets(r)).toEqual([35, 38]);
		expect(ranges(r)).toEqual([34, 37, 37, 40]);
	});

	test('a hookless rim caps the target and range at 72 psi', () => {
		const r = calculateWith({
			totalWeight: 100,
			tireWidthFront: 28,
			tireWidthRear: 28,
			surface: 'deep_holes',
			priority: 'efficiency',
			tubeType: 'tubeless_hookless'
		});

		expect(r.hooklessCapped).toBe(true);
		expect(targets(r)).toEqual([72, 72]);
		expect(ranges(r)).toEqual([68, 72, 68, 72]);
		expect([r.floorFront, r.floorRear]).toEqual([58, 64]);
	});

	test('the range never drops below the minimum safe pressure', () => {
		const overrides: Partial<CalculatorInput>[] = [
			{},
			{
				priority: 'comfort',
				surface: 'rough_gravel',
				conditions: 'wet',
				tubeType: 'tubeless_hooked'
			},
			{ totalWeight: 35, tireWidthFront: 65, tireWidthRear: 65, rimInternalWidth: 13 },
			{
				totalWeight: 160,
				tireWidthFront: 23,
				tireWidthRear: 23,
				priority: 'efficiency',
				conditions: 'wet'
			}
		];

		for (const item of overrides) {
			const r = calculateWith(item);
			expect(r.rangeFrontLow).toBeGreaterThanOrEqual(r.floorFront);
			expect(r.rangeRearLow).toBeGreaterThanOrEqual(r.floorRear);
			expect(r.targetFront).toBeGreaterThanOrEqual(r.floorFront);
			expect(r.targetRear).toBeGreaterThanOrEqual(r.floorRear);
		}
	});

	test('priority, surface, and conditions do not change the minimum safe pressure', () => {
		const wetRoughComfort = calculateWith({
			priority: 'comfort',
			surface: 'rough_gravel',
			conditions: 'wet'
		});
		const drySmoothEfficiency = calculateWith({
			priority: 'efficiency',
			surface: 'smooth_asphalt',
			conditions: 'dry'
		});

		expect([wetRoughComfort.floorFront, wetRoughComfort.floorRear]).toEqual([30, 33]);
		expect([drySmoothEfficiency.floorFront, drySmoothEfficiency.floorRear]).toEqual([30, 33]);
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

		expect([narrow.widthSourceFront, narrow.widthSourceRear]).toEqual([
			'estimated',
			'estimated'
		]);
		expect(narrow.effWidthFront).toBe('24.4');
		expect([wide.widthSourceFront, wide.widthSourceRear]).toEqual(['estimated', 'estimated']);
		expect(wide.effWidthRear).toBe('64.8');
		expect(clamp(10, 15, 32)).toBe(15);
		expect(clamp(40, 15, 32)).toBe(32);
		expect(clamp(20, 15, 32)).toBe(20);
	});

	test('a measured tire width overrides the rim width estimate', () => {
		const measured = calculateWith({
			measuredWidthFront: 42.5,
			measuredWidthRear: 42.5,
			rimInternalWidth: 30
		});
		const frontOnly = calculateWith({
			measuredWidthFront: 43.2,
			rimInternalWidth: 22
		});

		expect([measured.effWidthFront, measured.effWidthRear]).toEqual(['42.5', '42.5']);
		expect([measured.widthSourceFront, measured.widthSourceRear]).toEqual([
			'measured',
			'measured'
		]);
		expect([frontOnly.effWidthFront, frontOnly.effWidthRear]).toEqual(['43.2', '40.8']);
		expect([frontOnly.widthSourceFront, frontOnly.widthSourceRear]).toEqual([
			'measured',
			'given'
		]);
	});

	test('calculation details expose the intermediate values', () => {
		const r = calculateWith({});

		expect(r.details.frontShare).toBeCloseTo(0.47, 5);
		expect(r.details.rearShare).toBeCloseTo(0.53, 5);
		expect(r.details.baseFront).toBeCloseTo(33.64, 2);
		expect(r.details.baseRear).toBeCloseTo(37.03, 2);
		expect(r.details.priorityFactor).toBe(1.07);
		expect(r.details.surfaceFactor).toBe(1);
		expect(r.details.conditionFactor).toBe(1);
		expect(r.details.sharedFactor).toBeCloseTo(1.07, 5);
		expect(r.details.preTubeFront).toBeCloseTo(35.99, 2);
		expect(r.details.preTubeRear).toBeCloseTo(39.62, 2);
		expect(r.details.tubeFactor).toBe(0.91);
		expect(r.details.postTubeFront).toBeCloseTo(32.75, 2);
		expect(r.details.postTubeRear).toBeCloseTo(36.06, 2);
		expect(r.details.floorFactor).toBe(0.9);
	});

	test('display formatting uses psi with a secondary bar label', () => {
		expect(formatPressure(33)).toBe('33 psi');
		expect(formatSecondaryPressure(33)).toBe('2.28 bar');
		expect(formatRange(32, 34)).toBe('32 to 34 psi');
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
			efficiency: 1.14
		});
		expect(SURFACE_FACTOR).toEqual({
			cracked_asphalt: 1,
			smooth_asphalt: 1.06,
			deep_holes: 1.08,
			rough_gravel: 0.94
		});
		expect(CONDITION_FACTOR).toEqual({
			dry: 1,
			mixed: 0.95,
			wet: 0.9
		});
		expect(TUBE_FACTOR).toEqual({
			butyl: 1,
			tpu: 0.97,
			tubeless_hooked: 0.91,
			tubeless_hookless: 0.91
		});
		expect(FLOOR_FACTOR).toEqual({
			tubeless: 0.9,
			tubed: 1
		});
	});
});
