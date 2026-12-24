import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { GUIDED_PHOTO_STEPS, GUIDED_STEPS } from '#lib/calculator/guided.js';
import {
	bikeTypeOptions,
	surfaceOptions,
	tubeTypeOptions,
	wheelSizeOptions
} from '#lib/calculator/options.js';
import type { ChoiceOption } from '#lib/calculator/options.js';
import { CalculatorState } from '#lib/calculator/state.svelte.js';

const OPTION_GROUPS: Record<string, ChoiceOption[]> = {
	bikeType: bikeTypeOptions,
	tubeType: tubeTypeOptions,
	surface: surfaceOptions
};

const EXPECTED_KEYS = [
	'totalWeight',
	'bikeType',
	'wheelSize',
	'tireWidth',
	'rimInternalWidth',
	'tubeType',
	'surface',
	'conditions',
	'priority'
];

describe('guided mode steps', () => {
	test('lists the agreed step order', () => {
		expect(GUIDED_STEPS.map((step) => step.key)).toEqual(EXPECTED_KEYS);
	});

	test('has local photos for each photo step and each photo option', () => {
		const photoSteps = GUIDED_STEPS.filter(
			(step) => step.photo || OPTION_GROUPS[step.key]
		).map((step) => step.key);
		expect(photoSteps).toEqual(GUIDED_PHOTO_STEPS);
		expect(photoSteps).toEqual([
			'bikeType',
			'tireWidth',
			'rimInternalWidth',
			'tubeType',
			'surface'
		]);
		expect(wheelSizeOptions.every((option) => !option.photo)).toBe(true);

		for (const step of GUIDED_STEPS) {
			if (step.photo) {
				expect(step.photo.src).toMatch(/^\/guided\/[a-z0-9-]+\.(webp|svg)$/);
				expect(step.photo.alt.length).toBeGreaterThan(10);
				expect(step.photo.caption.length).toBeGreaterThan(10);
				expect(step.photo.credits.length).toBeGreaterThan(0);
				expect(existsSync(join(process.cwd(), 'static', step.photo.src))).toBe(true);
			}

			const options = OPTION_GROUPS[step.key];
			if (!options) continue;
			for (const option of options) {
				expect(option.photo).toBeTruthy();
				expect(option.photo!.src).toMatch(/^\/guided\/[a-z0-9-]+\.(webp|svg)$/);
				expect(option.photo!.alt.length).toBeGreaterThan(10);
				expect(option.photo!.credit.label.length).toBeGreaterThan(0);
				if (option.photo!.credit.href) {
					expect(option.photo!.credit.href).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
				}
				expect(existsSync(join(process.cwd(), 'static', option.photo!.src))).toBe(true);
			}
		}
	});

	test('validates only the current step', () => {
		const calc = new CalculatorState();
		expect(calc.validateGuidedStep('totalWeight')).toEqual({
			totalWeight: 'Enter total weight.'
		});

		calc.values.totalWeight = '999';
		expect(calc.validateGuidedStep('totalWeight')).toEqual({
			totalWeight: 'Total weight must be between 35 and 160.'
		});

		calc.values.totalWeight = '75';
		expect(calc.validateGuidedStep('totalWeight')).toEqual({});
		expect(calc.validateGuidedStep('bikeType')).toEqual({
			bikeType: 'Choose a bicycle type.'
		});
	});

	test('requires a rim width and checks a split rear width', () => {
		const calc = new CalculatorState();
		expect(calc.validateGuidedStep('rimInternalWidth')).toEqual({
			rimInternalWidth: 'Enter rim internal width.'
		});

		calc.values.rimInternalWidth = '40';
		expect(calc.validateGuidedStep('rimInternalWidth')).toEqual({
			rimInternalWidth: 'Rim internal width must be between 13 and 35.'
		});

		calc.values.tireWidthFront = '40';
		calc.sameTireWidth = false;
		expect(calc.validateGuidedStep('tireWidth')).toEqual({
			tireWidthRear: 'Enter rear tire width.'
		});
		calc.values.tireWidthRear = '42';
		expect(calc.validateGuidedStep('tireWidth')).toEqual({});
	});

	test('tracks whether a Guided mode step has its required fields filled', () => {
		const calc = new CalculatorState();
		expect(calc.isGuidedStepFilled('totalWeight')).toBe(false);
		calc.values.totalWeight = '75';
		expect(calc.isGuidedStepFilled('totalWeight')).toBe(true);
		expect(calc.isGuidedStepFilled('rimInternalWidth')).toBe(false);
		calc.values.rimInternalWidth = '22';
		expect(calc.isGuidedStepFilled('rimInternalWidth')).toBe(true);

		calc.values.tireWidthFront = '40';
		expect(calc.isGuidedStepFilled('tireWidth')).toBe(true);
		calc.sameTireWidth = false;
		expect(calc.isGuidedStepFilled('tireWidth')).toBe(false);
		calc.values.tireWidthRear = '42';
		expect(calc.isGuidedStepFilled('tireWidth')).toBe(true);
	});

	test('clears all values without showing the missing notice when asked', () => {
		const calc = new CalculatorState();
		calc.values.totalWeight = '75';
		calc.values.priority = 'balanced';
		calc.clearAll({ showMissing: false });

		expect(calc.values.totalWeight).toBe('');
		expect(calc.values.conditions).toBe('mixed');
		expect(calc.showMissing).toBe(false);
		expect(calc.output).toBeNull();
	});
});
