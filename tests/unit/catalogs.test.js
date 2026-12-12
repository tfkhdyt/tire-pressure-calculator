import { describe, expect, test } from 'vitest';
import en from '#lib/i18n/en/index.js';
import id from '#lib/i18n/id/index.js';
import enMethodology from '#lib/i18n/en/methodology/index.js';
import idMethodology from '#lib/i18n/id/methodology/index.js';
import enPrivacy from '#lib/i18n/en/privacy/index.js';
import idPrivacy from '#lib/i18n/id/privacy/index.js';

function placeholders(value) {
	return Array.from(value.matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)(?::[^}]*)?\}/g), (match) => match[1]).sort();
}

function compareCatalogs(base, translated, path = '') {
	if (typeof base === 'string') {
		expect(typeof translated, path).toBe('string');
		expect(base.trim().length > 0, path + ' must not be empty').toBe(true);
		expect(translated.trim().length > 0, path + ' must not be empty').toBe(true);
		expect(placeholders(translated), path + ' placeholders').toEqual(placeholders(base));
		expect(/<\/?[A-Za-z][^>]*>/.test(translated), path + ' must not contain HTML').toBe(false);
		return;
	}

	if (Array.isArray(base)) {
		expect(Array.isArray(translated), path).toBe(true);
		expect(translated.length, path + ' array length').toBe(base.length);
		base.forEach((item, index) => compareCatalogs(item, translated[index], path + '[' + index + ']'));
		return;
	}

	expect(translated && typeof translated === 'object', path).toBe(true);
	expect(Object.keys(translated).sort(), path + ' keys').toEqual(Object.keys(base).sort());
	for (const key of Object.keys(base)) {
		compareCatalogs(base[key], translated[key], path ? path + '.' + key : key);
	}
}

describe('translation catalogs', () => {
	test('base catalogs have matching keys, arrays, and placeholders', () => {
		compareCatalogs(en, id);
	});

	test('methodology catalogs have matching keys, arrays, and placeholders', () => {
		compareCatalogs(enMethodology, idMethodology);
	});

	test('privacy catalogs have matching keys, arrays, and placeholders', () => {
		compareCatalogs(enPrivacy, idPrivacy);
	});
});
