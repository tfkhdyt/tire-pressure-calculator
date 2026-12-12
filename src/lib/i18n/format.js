/**
 * @param {string} locale
 * @returns {string}
 */
export function localeTag(locale) {
	return locale === 'id' ? 'id-ID' : 'en-US';
}

/**
 * Format a display number without changing stored calculator values.
 * @param {number | string} value
 * @param {string} locale
 * @param {Intl.NumberFormatOptions} [options]
 * @returns {string}
 */
export function formatNumber(value, locale = 'en', options = {}) {
	return new Intl.NumberFormat(localeTag(locale), options).format(Number(value));
}

/**
 * @param {Date | string} value
 * @param {string} locale
 * @param {Intl.DateTimeFormatOptions} [options]
 * @returns {string}
 */
export function formatDate(value, locale = 'en', options = {}) {
	const date = value instanceof Date ? value : new Date(value);
	return new Intl.DateTimeFormat(localeTag(locale), options).format(date);
}
