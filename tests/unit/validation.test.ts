import { describe, expect, test } from 'vitest';
import { calculate } from '#lib/calculator/logic.js';
import type { CalculatorInput } from '#lib/calculator/logic.js';

const GRAVEL_SETUP: CalculatorInput = {
	totalWeight: 85,
	bikeType: 'gravel',
	wheelSize: 622,
	rimInternalWidth: 22,
	tireWidthFront: 40,
	tireWidthRear: 40,
	measuredWidthFront: 40,
	measuredWidthRear: 40,
	tubeType: 'tubeless_hooked',
	surface: 'rough_gravel',
	conditions: 'dry',
	priority: 'balanced'
};

const ROAD_SETUP: CalculatorInput = {
	totalWeight: 75,
	bikeType: 'road_aero',
	wheelSize: 622,
	rimInternalWidth: 21,
	tireWidthFront: 28,
	tireWidthRear: 28,
	measuredWidthFront: 28,
	measuredWidthRear: 28,
	tubeType: 'tubeless_hooked',
	surface: 'smooth_asphalt',
	conditions: 'dry',
	priority: 'balanced'
};

const REFERENCES = [
	{
		source: 'SRAM / Zipp',
		setup: 'gravel',
		front: 37.3,
		rear: 39.7,
		note: 'gravel, dry, standard casing, tubeless crochet'
	},
	{
		source: 'Wolf Tooth',
		setup: 'gravel',
		front: 30.7,
		rear: 33.0,
		note: 'gravel, 700c, tubeless, medium casing, XC/Trail Medium'
	},
	{
		source: 'SILCA',
		setup: 'gravel',
		front: 33.0,
		rear: 34.5,
		note: 'Category 3 Gravel, 40 mm measured, high performance tubeless, gravel split'
	},
	{
		source: 'Pirelli',
		setup: 'gravel',
		front: 33.0,
		rear: 33.0,
		note: '75 kg rider + 10 kg bike, 40 mm, gravel, tubeless, dry'
	},
	{
		source: 'Vittoria',
		setup: 'gravel',
		front: 34.1,
		rear: 35.9,
		note: '85 kg, 700x40c, Gravel Endurance, tubeless, Enthusiast, hardpack, dry'
	},
	{
		source: 'SRAM / Zipp',
		setup: 'road',
		front: 60.6,
		rear: 64.5,
		note: 'road, dry, standard casing, tubeless crochet'
	},
	{
		source: 'Wolf Tooth',
		setup: 'road',
		front: 64.7,
		rear: 68.1,
		note: 'road, 28 mm measured, 700c, tubeless, Performance casing, smooth pavement'
	},
	{
		source: 'SILCA',
		setup: 'road',
		front: 74.6,
		rear: 76.5,
		note: 'worn pavement, 28 mm measured, high performance tubeless, road split'
	},
	{
		source: 'Pirelli',
		setup: 'road',
		front: 75.0,
		rear: 75.0,
		note: '65 kg rider + 10 kg bike, 28 mm, road, tubeless, dry'
	},
	{
		source: 'Vittoria',
		setup: 'road',
		front: 61.4,
		rear: 63.9,
		note: '75 kg, 700x28c, Road Race, Competition, tubeless, Balanced, smooth, dry'
	}
];

const SOURCES = ['SRAM / Zipp', 'Wolf Tooth', 'SILCA', 'Pirelli', 'Vittoria'];

describe('public calculator validation set', () => {
	const gravel = calculate(GRAVEL_SETUP);
	const road = calculate(ROAD_SETUP);

	test('the comparison setups keep their documented outputs', () => {
		expect([gravel.targetFront, gravel.targetRear]).toEqual([35, 39]);
		expect([road.targetFront, road.targetRear]).toEqual([65, 68]);
	});

	test('the table covers all five public sources', () => {
		expect(new Set(REFERENCES.map((item) => item.source))).toEqual(new Set(SOURCES));
	});

	test('no comparison point is more than 10 psi from the estimate', () => {
		for (const item of REFERENCES) {
			const expected = item.setup === 'gravel' ? gravel : road;
			expect(Math.abs(expected.targetFront - item.front)).toBeLessThanOrEqual(10);
			expect(Math.abs(expected.targetRear - item.rear)).toBeLessThanOrEqual(10);
		}
	});

	test('the comparison sources do not share one bias direction', () => {
		const gravelSigns = REFERENCES.filter((item) => item.setup === 'gravel').map((item) =>
			Math.sign(item.front - gravel.targetFront)
		);
		const roadSigns = REFERENCES.filter((item) => item.setup === 'road').map((item) =>
			Math.sign(item.front - road.targetFront)
		);

		expect(new Set(gravelSigns)).toEqual(new Set([-1, 1]));
		expect(new Set(roadSigns)).toEqual(new Set([-1, 1]));
	});
});
