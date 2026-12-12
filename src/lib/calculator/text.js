import { formatNumber } from '#lib/i18n/format.js';

/**
 * Add localized labels without changing option values or order.
 * @param {object} LL
 * @param {string} key
 * @param {Array<{ value: string }>} options
 */
export function localizedOptions(LL, key, options) {
	return options.map((option, index) => ({
		...option,
		label: LL.options[key][index]()
	}));
}

/**
 * Translate a structured validation error in the active language.
 * @param {object} LL
 * @param {string} locale
 * @param {{ key: string, field?: string, min?: number, max?: number } | undefined} error
 * @returns {string}
 */
export function validationMessage(LL, locale, error) {
	if (!error) return '';
	if (error.key === 'between') {
		return LL.validation.between({
			label: LL.fields[error.field].validationLabel(),
			min: formatNumber(error.min, locale),
			max: formatNumber(error.max, locale)
		});
	}
	return LL.validation[error.key]();
}

/**
 * @param {object} LL
 * @param {{ key: string, combinedWidth?: boolean }} item
 * @returns {string}
 */
export function missingFieldLabel(LL, item) {
	return item.combinedWidth ? LL.fields.tireWidthFront.label() : LL.fields[item.key].label();
}
