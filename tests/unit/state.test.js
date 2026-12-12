import { describe, expect, test } from 'vitest';
import { CalculatorState } from '#lib/calculator/state.svelte.js';
import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';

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

const SHARED_SETUP = {
	name: 'Worked example',
	values: { ...BASELINE },
	sameTireWidth: true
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

	test('accepts decimal commas and stores canonical decimal points', () => {
		const calc = makeCalculator();
		calc.values.totalWeight = '75,5';
		calc.calculate();

		expect(calc.output.params.totalWeight).toBe(75.5);
		expect(calc.setupValues().totalWeight).toBe('75.5');
	});

	test('calculates the worked example', () => {
		const calc = makeCalculator();
		calc.calculate();

		expect(calc.output.result.targetFront).toBe(33);
		expect(calc.output.result.targetRear).toBe(36);
		expect(calc.missing).toEqual([]);
		expect(calc.errors).toEqual({});
	});

	test('reports missing and invalid values without a result', () => {
		const calc = new CalculatorState();
		calc.values.totalWeight = '999';
		calc.submit();

		expect(calc.output).toBeNull();
		expect(calc.errors.totalWeight).toEqual({
			key: 'between',
			field: 'totalWeight',
			min: 35,
			max: 160
		});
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

	test('loads a setup from a Share code and shows the result at once', () => {
		const calc = new CalculatorState();
		calc.loadFromSearch('?s=' + encodeShareCode(SHARED_SETUP));

		expect(calc.values.totalWeight).toBe('75');
		expect(calc.values.bikeType).toBe('gravel');
		expect(calc.sameTireWidth).toBe(true);
		expect(calc.output).not.toBeNull();
		expect(calc.output.result.targetFront).toBe(33);
		expect(calc.output.result.targetRear).toBe(36);
		expect(calc.showMissing).toBe(false);
		expect(calc.missing).toEqual([]);
	});

	test('a setup from a Share code is kept for the shared notice', () => {
		const calc = new CalculatorState();
		calc.loadFromSearch('?s=' + encodeShareCode(SHARED_SETUP));

		expect(calc.sharedSetup.name).toBe('Worked example');
		expect(calc.sharedSetup.values.totalWeight).toBe('75');
	});

	test('builds a Share link for a saved setup', () => {
		const calc = new CalculatorState();
		const url = new URL(calc.shareUrlForSetup(SHARED_SETUP, 'https://example.test', '/'));

		expect(url.pathname).toBe('/');
		expect(url.searchParams.has('s')).toBe(true);
		expect(url.searchParams.has('totalWeight')).toBe(false);

		const decoded = decodeShareCode(url.searchParams.get('s'));
		expect(decoded.name).toBe('Worked example');
		expect(decoded.values.totalWeight).toBe('75');
	});

	test('a Share link includes the active language outside the Share code', () => {
		const calc = new CalculatorState();
		const url = new URL(calc.shareUrlForSetup(SHARED_SETUP, 'https://example.test', '/', 'id'));

		expect(url.searchParams.get('lang')).toBe('id');
		const decoded = decodeShareCode(url.searchParams.get('s'));
		expect(decoded.name).toBe('Worked example');
	});

	test('a split width Share code sets the same width state', () => {
		const calc = new CalculatorState();
		const setup = {
			...SHARED_SETUP,
			sameTireWidth: false,
			values: { ...SHARED_SETUP.values, tireWidthRear: '42' }
		};
		calc.loadFromSearch('?s=' + encodeShareCode(setup));

		expect(calc.sameTireWidth).toBe(false);
		expect(calc.values.tireWidthFront).toBe('40');
		expect(calc.values.tireWidthRear).toBe('42');
		expect(calc.canCalculate).toBe(true);
	});

	test('an invalid Share code sets an error and leaves no result', () => {
		const calc = new CalculatorState();
		calc.loadFromSearch('?s=NOPE');

		expect(calc.shareCodeError).toBe('invalidShareCode');
		expect(calc.sharedSetup).toBeNull();
		expect(calc.output).toBeNull();
		expect(calc.showMissing).toBe(false);
	});

	test('old input query parameters are ignored', () => {
		const calc = new CalculatorState();
		calc.loadFromSearch('?totalWeight=75&bikeType=gravel&wheelSize=622');

		expect(calc.values.totalWeight).toBe('');
		expect(calc.values.bikeType).toBe('');
		expect(calc.shareCodeError).toBe('');
		expect(calc.output).toBeNull();
	});

	test('an edit clears the shared notice', () => {
		const calc = new CalculatorState();
		calc.loadFromSearch('?s=' + encodeShareCode(SHARED_SETUP));
		expect(calc.sharedSetup).not.toBeNull();

		calc.values.totalWeight = '85';
		calc.onInput('totalWeight');

		expect(calc.sharedSetup).toBeNull();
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
		expect(calc.sharedSetup).toBeNull();
		expect(calc.shareCodeError).toBe('');
		expect(calc.missing.length).toBeGreaterThan(0);
	});
});
