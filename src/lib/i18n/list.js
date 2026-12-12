/**
 * Convert a typesafe-i18n array object to a normal array for Svelte each blocks.
 * @param {object} translations
 * @returns {Array<*>}
 */
export function translationList(translations) {
	return Object.keys(translations)
		.filter((key) => /^\d+$/.test(key))
		.sort((a, b) => Number(a) - Number(b))
		.map((key) => translations[key]);
}
