import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
	formatPressure,
	formatPressureLimit,
	formatPressureValue,
	formatRange,
	formatSecondaryPressure,
	formatWeight
} from '#lib/calculator/logic.js';
import {
	requiredFieldsFor,
	totalWeightHint,
	totalWeightLabel,
	weightDisplayRule
} from '#lib/calculator/fields.js';
import {
	PRESSURE_UNIT_OPTIONS,
	WEIGHT_UNIT_KEY,
	WEIGHT_UNIT_OPTIONS,
	formatWeightFromKg,
	normalizePressureUnit,
	normalizeWeightUnit,
	parseWeightToKg,
	readPressureUnit,
	readWeightUnit,
	savePressureUnit,
	saveWeightUnit
} from '#lib/units.js';

describe('display units', () => {
	beforeEach(() => {
		window.localStorage.clear();
	});

	test('pressure formatting keeps the default psi output and converts to bar and kPa', () => {
		expect(formatPressure(33)).toBe('33 psi');
		expect(formatPressure(33, 'psi')).toBe('33 psi');
		expect(formatPressure(33, 'bar')).toBe('2.28 bar');
		expect(formatPressure(33, 'kpa')).toBe('228 kPa');
	});

	test('the secondary pressure is bar for psi and psi for bar or kPa', () => {
		expect(formatSecondaryPressure(33)).toBe('2.28 bar');
		expect(formatSecondaryPressure(33, 'psi')).toBe('2.28 bar');
		expect(formatSecondaryPressure(33, 'bar')).toBe('33 psi');
		expect(formatSecondaryPressure(33, 'kpa')).toBe('33 psi');
	});

	test('pressure ranges use the selected unit', () => {
		expect(formatRange(31, 35)).toBe('31 to 35 psi');
		expect(formatRange(31, 35, 'bar')).toBe('2.14 to 2.41 bar');
		expect(formatRange(31, 35, 'kpa')).toBe('214 to 241 kPa');
	});

	test('intermediate pressure values keep two decimals in psi and bar', () => {
		expect(formatPressureValue(33.6387, 'psi')).toBe('33.64 psi');
		expect(formatPressureValue(33.6387, 'bar')).toBe('2.32 bar');
		expect(formatPressureValue(33.6387, 'kpa')).toBe('231.9 kPa');
	});

	test('pressure limits and adjustment steps use the selected unit', () => {
		expect(formatPressureLimit(72.5, 'psi')).toBe('72.5 psi (5.0 bar)');
		expect(formatPressureLimit(72.5, 'bar')).toBe('5.0 bar (72.5 psi)');
		expect(formatPressureLimit(72.5, 'kpa')).toBe('500 kPa (72.5 psi)');
		expect(formatPressure(2, 'bar')).toBe('0.14 bar');
		expect(formatPressure(2, 'kpa')).toBe('14 kPa');
	});

	test('weight conversion keeps kg internally and formats lb', () => {
		expect(parseWeightToKg('75', 'kg')).toBe(75);
		expect(parseWeightToKg('165.35', 'lb')).toBeCloseTo(75, 1);
		expect(parseWeightToKg('', 'kg')).toBeNull();
		expect(Number.isNaN(parseWeightToKg('abc', 'kg'))).toBe(true);
		expect(formatWeightFromKg(75, 'kg')).toBe('75');
		expect(formatWeightFromKg(75, 'lb')).toBe('165.35');
		expect(formatWeight(35.3, 'kg')).toBe('35.3 kg');
		expect(formatWeight('39.8', 'lb')).toBe('87.7 lb');
	});

	test('weight display labels and ranges follow the weight unit', () => {
		expect(totalWeightLabel('kg')).toBe('Total weight (kg)');
		expect(totalWeightLabel('lb')).toBe('Total weight (lb)');
		expect(totalWeightHint('kg')).toContain('1 kg = 2.2 lbs');
		expect(totalWeightHint('lb')).toContain('1 lb = 0.45 kg');
		expect(weightDisplayRule('kg')).toEqual({
			min: 35,
			max: 160,
			step: 0.5,
			placeholder: '35 to 160'
		});
		expect(weightDisplayRule('lb')).toEqual({
			min: 78,
			max: 352,
			step: 0.5,
			placeholder: '78 to 352'
		});
		expect(
			requiredFieldsFor('nominal', 'mm', true, 'lb').find((item) => item.key === 'totalWeight')
				?.label
		).toBe('Total weight (lb)');
	});

	test('invalid unit values fall back to psi and kg', () => {
		expect(normalizePressureUnit('bar')).toBe('bar');
		expect(normalizePressureUnit('kpa')).toBe('kpa');
		expect(normalizePressureUnit('atm')).toBe('psi');
		expect(normalizeWeightUnit('lb')).toBe('lb');
		expect(normalizeWeightUnit('stone')).toBe('kg');
	});

	test('unit options list the supported choices', () => {
		expect(PRESSURE_UNIT_OPTIONS.map((option) => option.value)).toEqual(['psi', 'bar', 'kpa']);
		expect(WEIGHT_UNIT_OPTIONS.map((option) => option.value)).toEqual(['kg', 'lb']);
	});

	test('unit preferences read and write local storage', () => {
		expect(readPressureUnit()).toBe('psi');
		expect(readWeightUnit()).toBe('kg');

		savePressureUnit('kpa');
		saveWeightUnit('lb');
		expect(window.localStorage.getItem('pressureUnit')).toBe('kpa');
		expect(window.localStorage.getItem(WEIGHT_UNIT_KEY)).toBe('lb');
		expect(readPressureUnit()).toBe('kpa');
		expect(readWeightUnit()).toBe('lb');

		window.localStorage.setItem('pressureUnit', 'invalid');
		expect(readPressureUnit()).toBe('psi');
	});

	test('a storage error falls back to psi and kg', () => {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked');
		});
		expect(readPressureUnit()).toBe('psi');
		expect(readWeightUnit()).toBe('kg');
	});
});
