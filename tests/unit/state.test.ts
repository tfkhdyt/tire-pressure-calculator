import { describe, expect, test } from 'vitest';
import { CalculatorState } from '#lib/calculator/state.svelte.js';
import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';

const BASELINE = {
	totalWeight: '75',
	bikeType: 'gravel',
	wheelSize: '622',
	rimInternalWidth: '22',
	tireWidthFront: '40',
	measuredWidthFront: '',
	tireWidthRear: '40',
	measuredWidthRear: '',
	tubeType: 'tubeless_hooked',
	surface: 'cracked_asphalt',
	conditions: 'dry',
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
		expect(calc.values.conditions).toBe('mixed');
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

	test('conditions is required', () => {
		const calc = makeCalculator();
		calc.values.conditions = '';
		expect(calc.canCalculate).toBe(false);
		expect(calc.canSave).toBe(false);
	});

	test('a measured front width applies to both wheels while same width is on', () => {
		const calc = makeCalculator();
		calc.setTireWidthMode('measured');
		calc.values.measuredWidthFront = '42.5';
		calc.values.measuredWidthRear = '999';
		calc.calculate();

		expect(calc.errors).toEqual({});
		expect(calc.output!.result.effWidthFront).toBe('42.5');
		expect(calc.output!.result.effWidthRear).toBe('42.5');

		calc.sameTireWidth = false;
		expect(calc.canSave).toBe(false);
	});

	test('nominal mode ignores measured values', () => {
		const calc = makeCalculator();
		calc.values.measuredWidthFront = '42.5';
		calc.calculate();

		expect(calc.output!.result.effWidthFront).toBe('40.8');
		expect(calc.output!.result.widthSourceFront).toBe('given');
	});

	test('measured mode requires and uses the measured width', () => {
		const calc = makeCalculator();
		calc.setTireWidthMode('measured');
		calc.calculate();

		expect(calc.canCalculate).toBe(false);
		expect(calc.missing.map((item) => item.key)).toContain('measuredWidthFront');

		calc.values.measuredWidthFront = '42.5';
		calc.calculate();

		expect(calc.canCalculate).toBe(true);
		expect(calc.output!.result.widthSourceFront).toBe('measured');
		expect(calc.output!.result.targetFront).toBe(31);
		expect(calc.output!.result.targetRear).toBe(34);
	});

	test('switches between millimetres and inches and converts values', () => {
		const calc = makeCalculator();
		calc.setTireWidthUnit('in');

		expect(calc.tireWidthUnit).toBe('in');
		expect(calc.values.tireWidthFront).toBe('1.57');
		expect(calc.values.tireWidthRear).toBe('1.57');

		calc.calculate();
		expect(calc.output!.result.targetFront).toBe(33);
		expect(calc.output!.result.targetRear).toBe(36);

		calc.setTireWidthUnit('mm');
		expect(calc.values.tireWidthFront).toBe('39.88');
	});

	test('inch validation uses the inch display range', () => {
		const calc = makeCalculator();
		calc.setTireWidthUnit('in');
		calc.values.tireWidthFront = '0.9';
		calc.calculate();

		expect(calc.errors.tireWidthFront).toBe(
			'Front tire width must be between 0.91 and 2.55.'
		);
		expect(calc.output).toBeNull();
	});

	test('applies a setup with measured inch widths and keeps its choices', () => {
		const calc = new CalculatorState();
		calc.applySetup({
			name: 'Measured setup',
			values: {
				...BASELINE,
				tireWidthFront: '',
				tireWidthRear: '',
				measuredWidthFront: '1.75',
				measuredWidthRear: '1.75'
			},
			sameTireWidth: true,
			tireWidthMode: 'measured',
			tireWidthUnit: 'in'
		});

		expect(calc.tireWidthMode).toBe('measured');
		expect(calc.tireWidthUnit).toBe('in');
		expect(calc.output!.result.widthSourceFront).toBe('measured');
		expect(calc.output!.result.effWidthFront).toBe('44.4');
	});

	test('an older setup with measured widths switches to measured mode', () => {
		const calc = new CalculatorState();
		calc.applySetup({
			name: 'Old measured setup',
			values: {
				...BASELINE,
				measuredWidthFront: '42.5',
				measuredWidthRear: '42.5'
			},
			sameTireWidth: true
		});

		expect(calc.tireWidthMode).toBe('measured');
		expect(calc.tireWidthUnit).toBe('mm');
		expect(calc.output!.result.effWidthFront).toBe('42.5');
	});

	test('maps legacy saved setup values and shows a migration notice', () => {
		const calc = new CalculatorState();
		calc.applySetup({
			name: 'Old setup',
			values: {
				...BASELINE,
				tubeType: 'tpu_gravel',
				priority: 'protection',
				conditions: ''
			},
			sameTireWidth: true
		});

		expect(calc.values.tubeType).toBe('tpu');
		expect(calc.values.priority).toBe('balanced');
		expect(calc.values.conditions).toBe('mixed');
		expect(calc.migrationNotice).toContain('protection priority');
		expect(calc.output!.result.targetFront).toBe(34);
		expect(calc.output!.result.targetRear).toBe(37);
	});

	test('calculates the worked example', () => {
		const calc = makeCalculator();
		calc.calculate();

		expect(calc.output!.result.targetFront).toBe(33);
		expect(calc.output!.result.targetRear).toBe(36);
		expect(calc.missing).toEqual([]);
		expect(calc.errors).toEqual({});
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

	test('loads a setup from a Share code and shows the result at once', () => {
		const calc = new CalculatorState();
		calc.loadFromSearch('?s=' + encodeShareCode(SHARED_SETUP));

		expect(calc.values.totalWeight).toBe('75');
		expect(calc.values.bikeType).toBe('gravel');
		expect(calc.sameTireWidth).toBe(true);
		expect(calc.output).not.toBeNull();
		expect(calc.output!.result.targetFront).toBe(33);
		expect(calc.output!.result.targetRear).toBe(36);
		expect(calc.showMissing).toBe(false);
		expect(calc.missing).toEqual([]);
	});

	test('a setup from a Share code is kept for the shared notice', () => {
		const calc = new CalculatorState();
		calc.loadFromSearch('?s=' + encodeShareCode(SHARED_SETUP));

		expect(calc.sharedSetup!.name).toBe('Worked example');
		expect(calc.sharedSetup!.values.totalWeight).toBe('75');
	});

	test('builds a Share link for a saved setup', () => {
		const calc = new CalculatorState();
		const url = new URL(calc.shareUrlForSetup(SHARED_SETUP, 'https://example.test', '/')!);

		expect(url.pathname).toBe('/');
		expect(url.searchParams.has('s')).toBe(true);
		expect(url.searchParams.has('totalWeight')).toBe(false);

		const decoded = decodeShareCode(url.searchParams.get('s'))!;
		expect(decoded.name).toBe('Worked example');
		expect(decoded.values.totalWeight).toBe('75');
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

		expect(calc.shareCodeError).toContain('not valid');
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
		expect(calc.output!.result.targetFront).toBe(36);
		expect(calc.output!.result.targetRear).toBe(40);
	});

	test('clear all resets the form and recalculates the empty state', () => {
		const calc = makeCalculator();
		calc.calculate();
		calc.clearAll();

		expect(calc.values.totalWeight).toBe('');
		expect(calc.values.conditions).toBe('mixed');
		expect(calc.sameTireWidth).toBe(true);
		expect(calc.output).toBeNull();
		expect(calc.submitted).toBe(false);
		expect(calc.sharedSetup).toBeNull();
		expect(calc.shareCodeError).toBe('');
		expect(calc.missing.length).toBeGreaterThan(0);
	});

	test('switches the weight unit, converts the input, and keeps the result in kg', () => {
		const calc = makeCalculator();
		calc.setWeightUnit('lb');

		expect(calc.weightUnit).toBe('lb');
		expect(calc.values.totalWeight).toBe('165.35');
		expect(window.localStorage.getItem('weightUnit')).toBe('lb');

		calc.calculate();
		expect(calc.errors).toEqual({});
		expect(calc.output!.params.totalWeight).toBeCloseTo(75, 1);
		expect(calc.output!.result.targetFront).toBe(33);
		expect(calc.output!.result.targetRear).toBe(36);

		calc.setWeightUnit('kg');
		expect(calc.values.totalWeight).toBe('75');
	});

	test('pound validation uses the pound display range', () => {
		const calc = makeCalculator();
		calc.setWeightUnit('lb');
		calc.values.totalWeight = '77';
		calc.calculate();

		expect(calc.errors.totalWeight).toBe('Total weight must be between 78 and 352.');
		expect(calc.output).toBeNull();

		calc.values.totalWeight = '165.35';
		calc.calculate();
		expect(calc.errors).toEqual({});
		expect(calc.output!.result.targetFront).toBe(33);
	});

	test('a Share code stores weight in kilograms and loads it in the selected weight unit', () => {
		const calc = new CalculatorState();
		calc.applySetup(SHARED_SETUP);
		calc.setWeightUnit('lb');

		expect(calc.values.totalWeight).toBe('165.35');
		const saved = calc.setupValues();
		expect(saved.totalWeight).toBe('75');

		calc.clearAll();
		calc.applySetup({
			name: 'Saved in kg',
			values: saved,
			sameTireWidth: true
		});
		expect(calc.values.totalWeight).toBe('165.35');
		expect(calc.output!.result.targetFront).toBe(33);
	});

	test('the pressure unit preference is saved and read by a new state', () => {
		const calc = makeCalculator();
		calc.setPressureUnit('bar');

		expect(calc.pressureUnit).toBe('bar');
		expect(window.localStorage.getItem('pressureUnit')).toBe('bar');

		const next = new CalculatorState();
		expect(next.pressureUnit).toBe('bar');
		expect(next.weightUnit).toBe('kg');
	});

	test('the weight unit preference is read by a new state', () => {
		window.localStorage.setItem('weightUnit', 'lb');
		window.localStorage.setItem('pressureUnit', 'kpa');
		const calc = new CalculatorState();

		expect(calc.weightUnit).toBe('lb');
		expect(calc.pressureUnit).toBe('kpa');
	});
});
