import { describe, expect, test } from 'vitest';
import {
	localizedHref,
	resolveLocale,
	urlWithLocale,
	urlWithoutShareCode
} from '#lib/i18n/url.js';
import { formatNumber } from '#lib/i18n/format.js';

describe('locale resolution', () => {
	test('an explicit URL language wins over saved and browser languages', () => {
		expect(resolveLocale('?lang=id', 'en', ['en-US'])).toBe('id');
		expect(resolveLocale('?lang=en', 'id', ['id-ID'])).toBe('en');
	});

	test('a saved language wins over browser detection', () => {
		expect(resolveLocale('', 'id', ['en-US'])).toBe('id');
		expect(resolveLocale('', 'en', ['id-ID'])).toBe('en');
	});

	test('regional browser languages map to supported base languages', () => {
		expect(resolveLocale('', null, ['fr-FR', 'id-ID'])).toBe('id');
		expect(resolveLocale('', null, ['en-GB'])).toBe('en');
	});

	test('invalid values fall through safely', () => {
		expect(resolveLocale('?lang=fr', 'invalid', ['fr-FR'])).toBe('en');
		expect(resolveLocale('?lang=', null, [])).toBe('en');
		expect(resolveLocale('?lang=id&lang=en', null, [])).toBe('id');
	});
});

describe('localized URLs', () => {
	test('internal links preserve an explicit language and Share code', () => {
		expect(localizedHref('/methodology#inputs', 'https://example.test/?s=ABC&lang=id')).toBe(
			'/methodology?lang=id#inputs'
		);
	});

	test('automatic localization leaves internal URLs clean', () => {
		expect(localizedHref('/privacy', 'https://example.test/?s=ABC')).toBe('/privacy');
	});

	test('selector URLs preserve all unrelated state', () => {
		expect(urlWithLocale('https://example.test/?s=ABC&lang=en#result', 'id')).toBe(
			'/?s=ABC&lang=id#result'
		);
	});

	test('Clear All removes only the Share code', () => {
		expect(urlWithoutShareCode('https://example.test/?s=ABC&lang=id#result')).toBe(
			'/?lang=id#result'
		);
	});
});

describe('localized numbers', () => {
	test('Indonesian uses decimal commas', () => {
		expect(formatNumber(40.8, 'id', { minimumFractionDigits: 1 })).toBe('40,8');
		expect(formatNumber(40.8, 'en', { minimumFractionDigits: 1 })).toBe('40.8');
	});
});
