import {
	NUMBER_RULES,
	SELECT_OPTIONS,
	normalizeNumberInput
} from '#lib/calculator/fields.js';
import { SETUP_NAME_MAX } from '#lib/saved-setups.js';

const VERSION = 1;
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const MAX_CODE_LENGTH = 512;
const MAX_NAME_BYTES = 255;
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/;

const DECODE = Object.create(null);
for (let index = 0; index < ALPHABET.length; index += 1) {
	DECODE[ALPHABET[index]] = index;
}
DECODE.I = 1;
DECODE.L = 1;
DECODE.O = 0;

const ENCODER = new TextEncoder();
const DECODER = new TextDecoder('utf-8', { fatal: true });

/**
 * @param {string} text
 * @returns {string}
 */
function normalize(text) {
	return text.replace(/[\s-]/g, '').toUpperCase();
}

/**
 * @param {number[]} bytes
 * @returns {string}
 */
function toBase32(bytes) {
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

	if (bits > 0) {
		out += ALPHABET[(value << (5 - bits)) & 31];
	}

	return out;
}

/**
 * @param {string} text
 * @returns {number[] | null}
 */
function fromBase32(text) {
	let bits = 0;
	let value = 0;
	const out = [];

	for (const char of text) {
		const index = DECODE[char];
		if (index === undefined) return null;
		value = (value << 5) | index;
		bits += 5;
		if (bits >= 8) {
			bits -= 8;
			out.push((value >>> bits) & 0xff);
		}
	}

	if (bits >= 5) return null;
	if (bits > 0 && (value & ((1 << bits) - 1)) !== 0) return null;

	return out;
}

/**
 * @param {number[]} bytes
 * @returns {number}
 */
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

/**
 * @param {number[]} bytes
 * @param {number} value
 */
function pushUint16(bytes, value) {
	bytes.push(value & 0xff, (value >>> 8) & 0xff);
}

/**
 * @param {number[]} bytes
 * @param {number} offset
 * @returns {number}
 */
function readUint16(bytes, offset) {
	return bytes[offset] | (bytes[offset + 1] << 8);
}

/**
 * @param {string} key
 * @param {unknown} raw
 * @returns {number | null}
 */
function packNumber(key, raw) {
	const rule = NUMBER_RULES[key];
	const text = normalizeNumberInput(raw);
	if (text === '') return null;

	const value = Number(text);
	if (!Number.isFinite(value) || value < rule.min || value > rule.max) return null;

	const scaled = Math.round((value - rule.min) * 100);
	if (scaled < 0 || scaled > 0xffff) return null;

	return scaled;
}

/**
 * @param {string} key
 * @param {number} raw
 * @returns {string | null}
 */
function unpackNumber(key, raw) {
	const rule = NUMBER_RULES[key];
	const value = Math.round((rule.min + raw / 100) * 100) / 100;
	if (value < rule.min || value > rule.max) return null;
	return String(value);
}

/**
 * @param {string} key
 * @param {unknown} raw
 * @returns {number | null}
 */
function packEnum(key, raw) {
	const options = SELECT_OPTIONS[key];
	const index = options.findIndex((option) => option.value === raw);
	return index === -1 ? null : index;
}

/**
 * @param {string} key
 * @param {number} index
 * @returns {string | null}
 */
function unpackEnum(key, index) {
	const options = SELECT_OPTIONS[key];
	return options[index] ? options[index].value : null;
}

/**
 * @param {unknown} setup
 * @returns {string | null}
 */
export function encodeShareCode(setup) {
	if (!setup || typeof setup !== 'object') return null;

	const name = typeof setup.name === 'string' ? setup.name.trim() : '';
	if (name === '' || name.length > SETUP_NAME_MAX || CONTROL_CHARS.test(name)) return null;

	const nameBytes = ENCODER.encode(name);
	if (nameBytes.length === 0 || nameBytes.length > MAX_NAME_BYTES) return null;

	const values = setup.values && typeof setup.values === 'object' ? setup.values : {};
	const sameTireWidth = setup.sameTireWidth === true;

	const totalWeight = packNumber('totalWeight', values.totalWeight);
	const bikeType = packEnum('bikeType', values.bikeType);
	const wheelSize = packEnum('wheelSize', values.wheelSize);
	const tubeType = packEnum('tubeType', values.tubeType);
	const surface = packEnum('surface', values.surface);
	const priority = packEnum('priority', values.priority);
	const tireWidthFront = packNumber('tireWidthFront', values.tireWidthFront);
	const tireWidthRear = sameTireWidth ? null : packNumber('tireWidthRear', values.tireWidthRear);
	const rimText = String(values.rimInternalWidth ?? '').trim();
	const rim = rimText === '' ? null : packNumber('rimInternalWidth', rimText);

	if (
		totalWeight === null ||
		bikeType === null ||
		wheelSize === null ||
		tubeType === null ||
		surface === null ||
		priority === null ||
		tireWidthFront === null ||
		(!sameTireWidth && tireWidthRear === null) ||
		(rimText !== '' && rim === null)
	) {
		return null;
	}

	let flags = 0;
	if (sameTireWidth) flags |= 1;
	if (rim !== null) flags |= 2;

	const bytes = [VERSION, flags, nameBytes.length, ...nameBytes];
	pushUint16(bytes, totalWeight);
	bytes.push(bikeType, wheelSize, tubeType, surface, priority);
	pushUint16(bytes, tireWidthFront);
	if (!sameTireWidth) pushUint16(bytes, /** @type {number} */ (tireWidthRear));
	if (rim !== null) pushUint16(bytes, rim);
	pushUint16(bytes, crc16(bytes));

	return toBase32(bytes);
}

/**
 * @param {string} text
 * @returns {{ name: string, values: Record<string, string>, sameTireWidth: boolean } | null}
 */
export function decodeShareCode(text) {
	if (typeof text !== 'string') return null;

	const cleaned = normalize(text);
	if (cleaned === '' || cleaned.length > MAX_CODE_LENGTH) return null;

	const bytes = fromBase32(cleaned);
	if (!bytes || bytes.length < 5) return null;
	if (bytes[0] !== VERSION) return null;

	const flags = bytes[1];
	if ((flags & ~0x03) !== 0) return null;

	const sameTireWidth = (flags & 1) === 1;
	const hasRim = (flags & 2) === 2;
	const nameLength = bytes[2];
	if (nameLength === 0 || nameLength > MAX_NAME_BYTES) return null;

	let offset = 3;
	if (offset + nameLength > bytes.length) return null;

	let name;
	try {
		name = DECODER.decode(new Uint8Array(bytes.slice(offset, offset + nameLength))).trim();
	} catch (error) {
		return null;
	}
	if (name === '' || name.length > SETUP_NAME_MAX || CONTROL_CHARS.test(name)) return null;
	offset += nameLength;

	const expected = offset + 9 + (sameTireWidth ? 0 : 2) + (hasRim ? 2 : 0) + 2;
	if (bytes.length !== expected) return null;

	const totalWeight = readUint16(bytes, offset);
	offset += 2;
	const bikeType = bytes[offset];
	const wheelSize = bytes[offset + 1];
	const tubeType = bytes[offset + 2];
	const surface = bytes[offset + 3];
	const priority = bytes[offset + 4];
	offset += 5;
	const tireWidthFront = readUint16(bytes, offset);
	offset += 2;

	let tireWidthRear = tireWidthFront;
	if (!sameTireWidth) {
		tireWidthRear = readUint16(bytes, offset);
		offset += 2;
	}

	let rim = null;
	if (hasRim) {
		rim = readUint16(bytes, offset);
		offset += 2;
	}

	const expectedCrc = crc16(bytes.slice(0, offset));
	const actualCrc = readUint16(bytes, offset);
	if (actualCrc !== expectedCrc) return null;

	const values = {
		totalWeight: unpackNumber('totalWeight', totalWeight),
		bikeType: unpackEnum('bikeType', bikeType),
		wheelSize: unpackEnum('wheelSize', wheelSize),
		tubeType: unpackEnum('tubeType', tubeType),
		surface: unpackEnum('surface', surface),
		priority: unpackEnum('priority', priority),
		tireWidthFront: unpackNumber('tireWidthFront', tireWidthFront),
		tireWidthRear: unpackNumber('tireWidthRear', tireWidthRear),
		rimInternalWidth: hasRim ? unpackNumber('rimInternalWidth', /** @type {number} */ (rim)) : ''
	};

	if (Object.values(values).some((value) => value === null)) return null;

	return {
		name,
		values: /** @type {Record<string, string>} */ (values),
		sameTireWidth
	};
}
