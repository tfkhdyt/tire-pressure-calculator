import { describe, expect, test } from 'vitest';
import { CalculatorState } from '#lib/calculator/state.svelte.js';

const BASELINE = {
	totalWeight: '75',
	bikeType: 'gravel',
	wheelSize: '622',
	rimInternalWidth: '22',
	tireWidthFront: '40',
	tireWidthRear: '40',
	tubeType: 'tubeless_hooked',
	surface: 'cracked_asphalt',
	priority: 'balanced'
};

function makeCalculator() {
	const calc = new CalculatorState();
	calc.values = { ...BASELINE };
	calc.sameTireWidth = true;
	return calc;
}

describe('calculator state', () => {
	test('requires every required input before calculate is enabled', () => {
		const calc = new CalculatorState();
		expect(calc.canCalculate).toBe(false);
		expect(calc.canSave).toBe(false);

		calc.values = { ...BASELINE };
		expect(calc.canCalculate).toBe(true);
		expect(calc.canSave).toBe(true);
	});

	test('the rear width is optional while the same width checkbox is on', () => {
		const calc = makeCalculator();
		calc.values.tireWidthRear = '';
		expect(calc.canCalculate).toBe(true);

		calc.sameTireWidth = false;
		expect(calc.canCalculate).toBe(false);
	});

	test('calculates the worked example and keeps the copy text', () => {
		const calc = makeCalculator();
		calc.calculate();

		expect(calc.output.result.targetFront).toBe(33);
		expect(calc.output.result.targetRear).toBe(36);
		expect(calc.missing).toEqual([]);
		expect(calc.errors).toEqual({});
		expect(calc.copyText).toContain('Front recommended pressure: 33 psi');
		expect(calc.copyText).toContain('Rear recommended pressure: 36 psi');
	});

	test('reports missing and invalid values without a result', () => {
		const calc = new CalculatorState();
		calc.values.totalWeight = '999';
		calc.submit();

		expect(calc.output).toBeNull();
		expect(calc.errors.totalWeight).toBe('Total weight must be between 35 and 160.');
		expect(calc.missing.map((item) => item.key)).toContain('bikeType');
		expect(calc.firstInvalidKey).toBe('totalWeight');
	});

	test('an edited field clears its error and invalid style', () => {
		const calc = new CalculatorState();
		calc.values.totalWeight = '999';
		calc.submit();
		expect(calc.isInvalid('totalWeight', true)).toBe(true);

		calc.values.totalWeight = '75';
		calc.onInput('totalWeight');

		expect(calc.errors.totalWeight).toBeUndefined();
		expect(calc.isInvalid('totalWeight', true)).toBe(false);
	});

	test('a valid submit clears the missing notices', () => {
		const calc = makeCalculator();
		calc.submit();

		expect(calc.showMissing).toBe(true);
		expect(calc.missing).toEqual([]);
		expect(calc.errors).toEqual({});
		expect(calc.output).not.toBeNull();
	});

	test('loads a share link and decides the same width state', () => {
		const calc = new CalculatorState();
		calc.loadFromQuery(
			'?totalWeight=75&bikeType=gravel&wheelSize=622&tireWidthFront=40&tireWidthRear=42&tubeType=butyl&surface=smooth_asphalt&priority=comfort&sameTireWidth=0'
		);

		expect(calc.values.totalWeight).toBe('75');
		expect(calc.values.bikeType).toBe('gravel');
		expect(calc.sameTireWidth).toBe(false);
		expect(calc.canCalculate).toBe(true);
	});

	test('shows the result at once when a share link holds a complete setup', () => {
		const calc = new CalculatorState();
		calc.loadFromQuery(
			'?totalWeight=75&bikeType=gravel&wheelSize=622&rimInternalWidth=22&tireWidthFront=40&tubeType=tubeless_hooked&surface=cracked_asphalt&priority=balanced'
		);

		expect(calc.output).not.toBeNull();
		expect(calc.output.result.targetFront).toBe(33);
		expect(calc.output.result.targetRear).toBe(36);
		expect(calc.copyText).toContain('Front recommended pressure: 33 psi');
		expect(calc.showMissing).toBe(false);
		expect(calc.missing).toEqual([]);
	});

	test('an incomplete or invalid share link shows no result and no notices', () => {
		const partial = new CalculatorState();
		partial.loadFromQuery('?totalWeight=75&bikeType=gravel');

		expect(partial.output).toBeNull();
		expect(partial.showMissing).toBe(false);
		expect(partial.missing).toEqual([]);

		const invalid = new CalculatorState();
		invalid.loadFromQuery(
			'?totalWeight=999&bikeType=gravel&wheelSize=622&tireWidthFront=40&tubeType=butyl&surface=smooth_asphalt&priority=comfort'
		);

		expect(invalid.output).toBeNull();
		expect(invalid.showMissing).toBe(false);
		expect(invalid.errors).toEqual({});
	});

	test('rejects select values that are not published options', () => {
		const calc = new CalculatorState();
		calc.loadFromQuery('?bikeType=rocket&wheelSize=999');

		expect(calc.values.bikeType).toBe('');
		expect(calc.values.wheelSize).toBe('');
	});

	test('rejects query values that a number input would drop', () => {
		const calc = new CalculatorState();
		calc.loadFromQuery('?totalWeight=75abc&rimInternalWidth=abc');

		expect(calc.values.totalWeight).toBe('');
		expect(calc.values.rimInternalWidth).toBe('');
	});

	test('builds a share link without the rear width while the widths match', () => {
		const calc = makeCalculator();
		const url = new URL(calc.shareUrl('https://example.test', '/'));

		expect(url.pathname).toBe('/');
		expect(url.searchParams.get('totalWeight')).toBe('75');
		expect(url.searchParams.has('tireWidthRear')).toBe(false);
		expect(url.searchParams.has('sameTireWidth')).toBe(false);
	});

	test('builds a share link with the rear width and the split flag', () => {
		const calc = makeCalculator();
		calc.sameTireWidth = false;
		calc.values.tireWidthRear = '42';
		const url = new URL(calc.shareUrl('https://example.test', '/'));

		expect(url.searchParams.get('tireWidthRear')).toBe('42');
		expect(url.searchParams.get('sameTireWidth')).toBe('0');
	});

	test('applies a saved setup and recalculates at once', () => {
		const calc = makeCalculator();
		calc.applySetup({
			name: 'Road',
			values: { ...BASELINE, totalWeight: '85' },
			sameTireWidth: true
		});

		expect(calc.values.totalWeight).toBe('85');
		expect(calc.output.result.targetFront).toBe(36);
		expect(calc.output.result.targetRear).toBe(40);
	});

	test('clear all resets the form and recalculates the empty state', () => {
		const calc = makeCalculator();
		calc.calculate();
		calc.clearAll();

		expect(calc.values.totalWeight).toBe('');
		expect(calc.sameTireWidth).toBe(true);
		expect(calc.output).toBeNull();
		expect(calc.submitted).toBe(false);
		expect(calc.missing.length).toBeGreaterThan(0);
	});
});
