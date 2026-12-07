import { describe, expect, test } from 'vitest';
import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';
import { ALL_KEYS } from '#lib/calculator/fields.js';

const BASELINE = {
	name: 'Worked example',
	values: {
		totalWeight: '75',
		bikeType: 'gravel',
		wheelSize: '622',
		rimInternalWidth: '22',
		tireWidthFront: '40',
		tireWidthRear: '40',
		tubeType: 'tubeless_hooked',
		surface: 'cracked_asphalt',
		priority: 'balanced'
	},
	sameTireWidth: true
};

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const DECODE = Object.create(null);
for (let index = 0; index < ALPHABET.length; index += 1) {
	DECODE[ALPHABET[index]] = index;
}
DECODE.I = 1;
DECODE.L = 1;
DECODE.O = 0;

function decodeBytes(text) {
	const clean = text.replace(/[\s-]/g, '').toUpperCase();
	let bits = 0;
	let value = 0;
	const out = [];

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

function encodeBytes(bytes) {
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

function crc16(bytes) {
	let crc = 0xffff;

	for (const byte of bytes) {
		crc ^= byte << 8;
		for (let bit = 0; bit < 8; bit += 1) {
			crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
		}
	}

	return crc & 0xffff;
}

function withFreshCrc(bytes) {
	const payload = bytes.slice(0, -2);
	const crc = crc16(payload);
	return [...payload, crc & 0xff, (crc >>> 8) & 0xff];
}

function mutate(code, change) {
	const bytes = decodeBytes(code);
	change(bytes);
	return encodeBytes(withFreshCrc(bytes));
}

function setup(overrides) {
	return {
		...BASELINE,
		...overrides,
		values: { ...BASELINE.values, ...(overrides?.values ?? {}) }
	};
}

describe('share code', () => {
	test('round trips the worked example', () => {
		const code = encodeShareCode(BASELINE);
		const decoded = decodeShareCode(code);

		expect(decoded.name).toBe('Worked example');
		expect(decoded.sameTireWidth).toBe(true);
		expect(decoded.values).toEqual({
			totalWeight: '75',
			bikeType: 'gravel',
			wheelSize: '622',
			tubeType: 'tubeless_hooked',
			surface: 'cracked_asphalt',
			priority: 'balanced',
			tireWidthFront: '40',
			tireWidthRear: '40',
			rimInternalWidth: '22'
		});
		expect(Object.keys(decoded.values).sort()).toEqual([...ALL_KEYS].sort());
	});

	test('a typical code stays short', () => {
		const code = encodeShareCode(BASELINE);
		expect(code.length).toBeLessThanOrEqual(160);
		expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]+$/);
	});

	test('is deterministic', () => {
		expect(encodeShareCode(BASELINE)).toBe(encodeShareCode(BASELINE));
	});

	test('decodes lowercase, hyphens, and spaces', () => {
		const code = encodeShareCode(BASELINE);
		const grouped = code.toLowerCase().match(/.{1,4}/g).join(' - ');
		expect(decodeShareCode(grouped)).toEqual(decodeShareCode(code));
	});

	test('same width ignores the rear value and reuses the front', () => {
		const code = encodeShareCode(setup({ values: { tireWidthRear: '55' } }));
		const decoded = decodeShareCode(code);

		expect(decoded.sameTireWidth).toBe(true);
		expect(decoded.values.tireWidthFront).toBe('40');
		expect(decoded.values.tireWidthRear).toBe('40');
	});

	test('split width round trips', () => {
		const code = encodeShareCode(
			setup({ sameTireWidth: false, values: { tireWidthRear: '42' } })
		);
		const decoded = decodeShareCode(code);

		expect(decoded.sameTireWidth).toBe(false);
		expect(decoded.values.tireWidthFront).toBe('40');
		expect(decoded.values.tireWidthRear).toBe('42');
	});

	test('a blank rim width round trips', () => {
		const code = encodeShareCode(setup({ values: { rimInternalWidth: '' } }));
		const decoded = decodeShareCode(code);

		expect(decoded.values.rimInternalWidth).toBe('');
	});

	test('a Unicode name round trips', () => {
		const code = encodeShareCode(setup({ name: 'Gravel æøå 🚲' }));
		expect(decodeShareCode(code).name).toBe('Gravel æøå 🚲');
	});

	test('a value with more than two decimals is rounded', () => {
		const code = encodeShareCode(setup({ values: { totalWeight: '75.333' } }));
		expect(decodeShareCode(code).values.totalWeight).toBe('75.33');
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
		const code = encodeShareCode(BASELINE);
		const last = code[code.length - 1];
		const replacement = last === 'A' ? 'B' : 'A';
		expect(decodeShareCode(code.slice(0, -1) + replacement)).toBeNull();
	});

	test('rejects a truncated code', () => {
		const code = encodeShareCode(BASELINE);
		expect(decodeShareCode(code.slice(0, -1))).toBeNull();
	});

	test('rejects a wrong version', () => {
		const code = encodeShareCode(BASELINE);
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[0] = 2)))).toBeNull();
	});

	test('rejects unknown flags', () => {
		const code = encodeShareCode(BASELINE);
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[1] = 0x04)))).toBeNull();
	});

	test('rejects an unknown enum value', () => {
		const code = encodeShareCode(BASELINE);
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[19] = 99)))).toBeNull();
	});

	test('rejects an out-of-range number', () => {
		const code = encodeShareCode(BASELINE);
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[17] = 0xff, bytes[18] = 0xff)))).toBeNull();
	});

	test('rejects an invalid UTF-8 name', () => {
		const code = encodeShareCode(BASELINE);
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[3] = 0xff)))).toBeNull();
	});

	test('rejects an empty name inside a code', () => {
		const code = encodeShareCode(BASELINE);
		expect(decodeShareCode(mutate(code, (bytes) => (bytes[2] = 0)))).toBeNull();
	});
});
