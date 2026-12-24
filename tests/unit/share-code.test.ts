import { describe, expect, test } from 'vitest';
import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';
import { ALL_KEYS, NUMBER_RULES, SELECT_OPTIONS } from '#lib/calculator/fields.js';

interface TestSetup {
	name: string;
	values: Record<string, string>;
	sameTireWidth: boolean;
	tireWidthMode?: string;
	tireWidthUnit?: string;
}

const BASELINE: TestSetup = {
	name: 'Worked example',
	values: {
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
	},
	sameTireWidth: true
};

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const DECODE: Record<string, number> = Object.create(null);
for (let index = 0; index < ALPHABET.length; index += 1) {
	DECODE[ALPHABET[index]] = index;
}
DECODE.I = 1;
DECODE.L = 1;
DECODE.O = 0;

const V1_BIKE_TYPES = ['gravel', 'road_aero', 'hybrid', 'folding'];
const V1_WHEEL_SIZES = ['622', '584', '559', '507', '406', '349'];
const V1_TUBE_TYPES = [
	'butyl',
	'tpu_gravel',
	'tpu_light',
	'tubeless_hooked',
	'tubeless_hookless'
];
const V1_SURFACES = ['smooth_asphalt', 'cracked_asphalt', 'deep_holes', 'rough_gravel'];
const V1_PRIORITIES = ['comfort', 'balanced', 'efficiency', 'protection'];

function decodeBytes(text: string): number[] {
	const clean = text.replace(/[\s-]/g, '').toUpperCase();
	let bits = 0;
	let value = 0;
	const out: number[] = [];

	for (const char of clean) {
		const index = DECODE[char];
		if (index === undefined) throw new Error('Unexpected character: ' + char);
		value = (value << 5) | index;
		bits += 5;
		if (bits >= 8) {
			bits -= 8;
			out.push((value >>> bits) & 0xff);
		}
	}

	return out;
}

function encodeBytes(bytes: number[]): string {
	let bits = 0;
	let value = 0;
	let out = '';

	for (const byte of bytes) {
		value = (value << 8) | byte;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			out += ALPHABET[(value >>> bits) & 31];
		}
	}

	if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
	return out;
}

function crc16(bytes: number[]): number {
	let crc = 0xffff;

	for (const byte of bytes) {
		crc ^= byte << 8;
		for (let bit = 0; bit < 8; bit += 1) {
			crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
		}
	}

	return crc & 0xffff;
}

function withFreshCrc(bytes: number[]): number[] {
	const payload = bytes.slice(0, -2);
	const crc = crc16(payload);
	return [...payload, crc & 0xff, (crc >>> 8) & 0xff];
}

function mutate(code: string, change: (bytes: number[]) => void): string {
	const bytes = decodeBytes(code);
	change(bytes);
	return encodeBytes(withFreshCrc(bytes));
}

function packNumber(key: string, raw: unknown): number {
	const rule = NUMBER_RULES[key];
	const value = Number(String(raw).trim());
	return Math.round((value - rule.min) * 100);
}

function pushUint16(bytes: number[], value: number): void {
	bytes.push(value & 0xff, (value >>> 8) & 0xff);
}

function encodeVersion1(setup: TestSetup): string {
	const name = setup.name;
	const nameBytes = new TextEncoder().encode(name);
	const values = setup.values;
	const sameTireWidth = setup.sameTireWidth === true;
	const rimText = String(values.rimInternalWidth ?? '').trim();
	const hasRim = rimText !== '';
	let flags = 0;
	if (sameTireWidth) flags |= 1;
	if (hasRim) flags |= 2;

	const bytes = [1, flags, nameBytes.length, ...nameBytes];
	pushUint16(bytes, packNumber('totalWeight', values.totalWeight));
	bytes.push(
		V1_BIKE_TYPES.indexOf(values.bikeType),
		V1_WHEEL_SIZES.indexOf(values.wheelSize),
		V1_TUBE_TYPES.indexOf(values.tubeType),
		V1_SURFACES.indexOf(values.surface),
		V1_PRIORITIES.indexOf(values.priority)
	);
	pushUint16(bytes, packNumber('tireWidthFront', values.tireWidthFront));
	if (!sameTireWidth) pushUint16(bytes, packNumber('tireWidthRear', values.tireWidthRear));
	if (hasRim) pushUint16(bytes, packNumber('rimInternalWidth', rimText));
	pushUint16(bytes, crc16(bytes));
	return encodeBytes(bytes);
}

function encodeVersion2(setup: TestSetup): string {
	const nameBytes = new TextEncoder().encode(setup.name);
	const values = setup.values;
	const sameTireWidth = setup.sameTireWidth === true;
	const rimText = String(values.rimInternalWidth ?? '').trim();
	const hasRim = rimText !== '';
	const measuredFrontText = String(values.measuredWidthFront ?? '').trim();
	const measuredRearText = String(values.measuredWidthRear ?? '').trim();
	const hasMeasuredFront = measuredFrontText !== '';
	const hasMeasuredRear = sameTireWidth ? false : measuredRearText !== '';
	let flags = 0;
	if (sameTireWidth) flags |= 1;
	if (hasRim) flags |= 2;
	if (hasMeasuredFront) flags |= 4;
	if (hasMeasuredRear) flags |= 8;
	const optionIndex = (key: string, value: string) =>
		SELECT_OPTIONS[key].findIndex((option) => option.value === value);

	const bytes = [2, flags, nameBytes.length, ...nameBytes];
	pushUint16(bytes, packNumber('totalWeight', values.totalWeight));
	bytes.push(
		optionIndex('bikeType', values.bikeType),
		optionIndex('wheelSize', values.wheelSize),
		optionIndex('tubeType', values.tubeType),
		optionIndex('surface', values.surface),
		optionIndex('conditions', values.conditions),
		optionIndex('priority', values.priority)
	);
	pushUint16(bytes, packNumber('tireWidthFront', values.tireWidthFront));
	if (!sameTireWidth) pushUint16(bytes, packNumber('tireWidthRear', values.tireWidthRear));
	if (hasRim) pushUint16(bytes, packNumber('rimInternalWidth', rimText));
	if (hasMeasuredFront) pushUint16(bytes, packNumber('measuredWidthFront', measuredFrontText));
	if (hasMeasuredRear) pushUint16(bytes, packNumber('measuredWidthRear', measuredRearText));
	pushUint16(bytes, crc16(bytes));
	return encodeBytes(bytes);
}

function setup(overrides: Partial<TestSetup> = {}): TestSetup {
	return {
		...BASELINE,
		...overrides,
		values: { ...BASELINE.values, ...(overrides?.values ?? {}) }
	};
}

describe('share code', () => {
	test('round trips the worked example', () => {
		const code = encodeShareCode(BASELINE)!;
		const decoded = decodeShareCode(code)!;

		expect(decoded.name).toBe('Worked example');
		expect(decoded.sameTireWidth).toBe(true);
		expect(decoded.tireWidthMode).toBe('nominal');
		expect(decoded.tireWidthUnit).toBe('mm');
		expect(decoded.values).toEqual(BASELINE.values);
		expect(Object.keys(decoded.values).sort()).toEqual([...ALL_KEYS].sort());
	});

	test('a typical code stays short', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(code.length).toBeLessThanOrEqual(160);
		expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]+$/);
	});

	test('is deterministic', () => {
		expect(encodeShareCode(BASELINE)).toBe(encodeShareCode(BASELINE));
	});

	test('decodes lowercase, hyphens, and spaces', () => {
		const code = encodeShareCode(BASELINE)!;
		const grouped = code.toLowerCase().match(/.{1,4}/g)!.join(' - ');
		expect(decodeShareCode(grouped)).toEqual(decodeShareCode(code));
	});

	test('same width ignores the rear value and reuses the front', () => {
		const code = encodeShareCode(setup({ values: { tireWidthRear: '55' } }));
		const decoded = decodeShareCode(code)!;

		expect(decoded.sameTireWidth).toBe(true);
		expect(decoded.values.tireWidthFront).toBe('40');
		expect(decoded.values.tireWidthRear).toBe('40');
	});

	test('same width ignores a rear measured width and reuses the front measured width', () => {
		const code = encodeShareCode(
			setup({
				tireWidthMode: 'measured',
				values: {
					measuredWidthFront: '42.5',
					measuredWidthRear: '99'
				}
			})
		);
		const decoded = decodeShareCode(code)!;

		expect(decoded.sameTireWidth).toBe(true);
		expect(decoded.tireWidthMode).toBe('measured');
		expect(decoded.values.measuredWidthFront).toBe('42.5');
		expect(decoded.values.measuredWidthRear).toBe('42.5');
	});

	test('split width and measured widths round trip in measured mode', () => {
		const code = encodeShareCode(
			setup({
				sameTireWidth: false,
				tireWidthMode: 'measured',
				values: {
					measuredWidthFront: '41.2',
					measuredWidthRear: '43.4'
				}
			})
		);
		const decoded = decodeShareCode(code)!;

		expect(decoded.sameTireWidth).toBe(false);
		expect(decoded.tireWidthMode).toBe('measured');
		expect(decoded.values.tireWidthFront).toBe('');
		expect(decoded.values.tireWidthRear).toBe('');
		expect(decoded.values.measuredWidthFront).toBe('41.2');
		expect(decoded.values.measuredWidthRear).toBe('43.4');
	});

	test('measured mode requires a front width', () => {
		const code = encodeShareCode(
			setup({
				sameTireWidth: false,
				tireWidthMode: 'measured',
				values: { measuredWidthFront: '', measuredWidthRear: '43.4' }
			})
		);

		expect(code).toBeNull();
	});

	test('inches and measured mode round trip', () => {
		const code = encodeShareCode(
			setup({
				tireWidthMode: 'measured',
				tireWidthUnit: 'in',
				values: { measuredWidthFront: '1.75', measuredWidthRear: '1.5' }
			})
		);
		const decoded = decodeShareCode(code)!;

		expect(decoded.tireWidthMode).toBe('measured');
		expect(decoded.tireWidthUnit).toBe('in');
		expect(decoded.values.measuredWidthFront).toBe('1.75');
		expect(decoded.values.measuredWidthRear).toBe('1.75');
	});

	test('split nominal inch widths round trip', () => {
		const code = encodeShareCode(
			setup({
				sameTireWidth: false,
				tireWidthUnit: 'in',
				values: { tireWidthFront: '1.5', tireWidthRear: '1.75' }
			})
		);
		const decoded = decodeShareCode(code)!;

		expect(decoded.sameTireWidth).toBe(false);
		expect(decoded.tireWidthMode).toBe('nominal');
		expect(decoded.tireWidthUnit).toBe('in');
		expect(decoded.values.tireWidthFront).toBe('1.5');
		expect(decoded.values.tireWidthRear).toBe('1.75');
	});

	test('a blank rim width round trips', () => {
		const code = encodeShareCode(setup({ values: { rimInternalWidth: '' } }));
		const decoded = decodeShareCode(code)!;

		expect(decoded.values.rimInternalWidth).toBe('');
	});

	test('a Unicode name round trips', () => {
		const code = encodeShareCode(setup({ name: 'Gravel æøå 🚲' }));
		expect(decodeShareCode(code)!.name).toBe('Gravel æøå 🚲');
	});

	test('a value with more than two decimals is rounded', () => {
		const code = encodeShareCode(setup({ values: { totalWeight: '75.333' } }));
		expect(decodeShareCode(code)!.values.totalWeight).toBe('75.33');
	});

	test('rejects a setup that cannot be encoded', () => {
		expect(encodeShareCode(null)).toBeNull();
		expect(encodeShareCode(setup({ name: '' }))).toBeNull();
		expect(encodeShareCode(setup({ name: 'a'.repeat(61) }))).toBeNull();
		expect(encodeShareCode(setup({ name: 'Bad\u0007name' }))).toBeNull();
		expect(encodeShareCode(setup({ values: { totalWeight: '' } }))).toBeNull();
		expect(encodeShareCode(setup({ values: { totalWeight: '999' } }))).toBeNull();
		expect(encodeShareCode(setup({ values: { bikeType: 'rocket' } }))).toBeNull();
		expect(encodeShareCode(setup({ values: { rimInternalWidth: '99' } }))).toBeNull();
		expect(
			encodeShareCode(setup({ tireWidthMode: 'measured', values: { measuredWidthFront: '99' } }))
		).toBeNull();
		expect(
			encodeShareCode(
				setup({
					sameTireWidth: false,
					tireWidthMode: 'measured',
					values: { measuredWidthFront: '40', measuredWidthRear: '99' }
				})
			)
		).toBeNull();
		expect(encodeShareCode(setup({ tireWidthMode: 'sidewall' }))).toBeNull();
		expect(encodeShareCode(setup({ tireWidthUnit: 'cm' }))).toBeNull();
		expect(encodeShareCode(setup({ values: { conditions: '' } }))).toBeNull();
		expect(encodeShareCode(setup({ values: { priority: 'protection' } }))).toBeNull();
		expect(encodeShareCode(setup({ values: { tubeType: 'tpu_gravel' } }))).toBeNull();
		expect(
			encodeShareCode(setup({ sameTireWidth: false, values: { tireWidthRear: '' } }))
		).toBeNull();
	});

	test('rejects empty, garbage, and overlong input', () => {
		expect(decodeShareCode('')).toBeNull();
		expect(decodeShareCode('NOT-A-CODE')).toBeNull();
		expect(decodeShareCode('A'.repeat(513))).toBeNull();
		expect(decodeShareCode(null)).toBeNull();
	});

	test('rejects a changed character', () => {
		const code = encodeShareCode(BASELINE)!;
		const last = code[code.length - 1];
		const replacement = last === 'A' ? 'B' : 'A';
		expect(decodeShareCode(code.slice(0, -1) + replacement)).toBeNull();
	});

	test('rejects a truncated code', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(decodeShareCode(code.slice(0, -1))).toBeNull();
	});

	test('rejects a wrong version', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[0] = 4)))).toBeNull();
	});

	test('rejects unknown flags', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[1] = 0x10)))).toBeNull();
	});

	test('rejects an unknown enum value', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[19] = 99)))).toBeNull();
	});

	test('rejects an out-of-range number', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[17] = 0xff, bytes[18] = 0xff)))).toBeNull();
	});

	test('rejects an invalid UTF-8 name', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[3] = 0xff)))).toBeNull();
	});

	test('rejects an empty name inside a code', () => {
		const code = encodeShareCode(BASELINE)!;
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[2] = 0)))).toBeNull();
	});

	test('decodes a version 1 code with defaults for new inputs', () => {
		const code = encodeVersion1(BASELINE);
		const decoded = decodeShareCode(code)!;

		expect(decoded.values.conditions).toBe('mixed');
		expect(decoded.values.measuredWidthFront).toBe('');
		expect(decoded.values.measuredWidthRear).toBe('');
		expect(decoded.values.tubeType).toBe('tubeless_hooked');
		expect(decoded.values.priority).toBe('balanced');
		expect(decoded.tireWidthMode).toBe('nominal');
		expect(decoded.tireWidthUnit).toBe('mm');
		expect(decoded.legacyPriority).toBeUndefined();
	});

	test('maps legacy version 1 TPU and protection values', () => {
		const gravelCode = encodeVersion1(
			setup({
				values: { tubeType: 'tpu_gravel', priority: 'protection' }
			})
		);
		const lightCode = encodeVersion1(setup({ values: { tubeType: 'tpu_light' } }));

		const gravel = decodeShareCode(gravelCode)!;
		const light = decodeShareCode(lightCode)!;

		expect(gravel.values.tubeType).toBe('tpu');
		expect(gravel.values.priority).toBe('balanced');
		expect(gravel.legacyPriority).toBe(true);
		expect(light.values.tubeType).toBe('tpu');
		expect(light.values.priority).toBe('balanced');
		expect(light.legacyPriority).toBeUndefined();
	});

	test('rejects version 1 codes with unknown flags', () => {
		const code = mutate(encodeVersion1(BASELINE), (bytes) => (bytes[1] = 0x04));
		expect(decodeShareCode(code)).toBeNull();
	});

	test('decodes a version 2 code with nominal widths', () => {
		const decoded = decodeShareCode(
			encodeVersion2(
				setup({
					name: 'Version 2 nominal',
					values: { tireWidthFront: '40', tireWidthRear: '40' }
				})
			)
		)!;

		expect(decoded.name).toBe('Version 2 nominal');
		expect(decoded.tireWidthMode).toBe('nominal');
		expect(decoded.tireWidthUnit).toBe('mm');
		expect(decoded.values.tireWidthFront).toBe('40');
		expect(decoded.values.measuredWidthFront).toBe('');
	});

	test('a version 2 code with measured widths switches to measured mode', () => {
		const decoded = decodeShareCode(
			encodeVersion2(
				setup({
					name: 'Version 2 measured',
					sameTireWidth: false,
					values: {
						tireWidthRear: '42',
						measuredWidthFront: '41.2',
						measuredWidthRear: '43.4'
					}
				})
			)
		)!;

		expect(decoded.tireWidthMode).toBe('measured');
		expect(decoded.tireWidthUnit).toBe('mm');
		expect(decoded.values.tireWidthFront).toBe('40');
		expect(decoded.values.measuredWidthFront).toBe('41.2');
		expect(decoded.values.measuredWidthRear).toBe('43.4');
	});
});
