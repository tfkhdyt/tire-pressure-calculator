export const SUPPORTED_LOCALES = ['en', 'id'];
export const DEFAULT_LOCALE = 'en';
export const LANGUAGE_KEY = 'lang';

/** @param {unknown} value @returns {value is 'en' | 'id'} */
export function isSupportedLocale(value) {
	return typeof value === 'string' && SUPPORTED_LOCALES.includes(value);
}

/**
 * Resolve the display language without reading browser globals.
 * @param {string | URLSearchParams} search
 * @param {unknown} saved
 * @param {readonly string[]} languages
 * @returns {'en' | 'id'}
 */
export function resolveLocale(search, saved, languages = []) {
	const params = typeof search === 'string' ? new URLSearchParams(search) : search;
	const fromUrl = params.get(LANGUAGE_KEY);
	if (isSupportedLocale(fromUrl)) return fromUrl;
	if (isSupportedLocale(saved)) return saved;

	for (const language of languages) {
		const base = String(language).toLowerCase().split('-')[0];
		if (isSupportedLocale(base)) return base;
	}
	return DEFAULT_LOCALE;
}

/**
 * Preserve an explicit language on an internal link.
 * @param {string} href
 * @param {URL | string} currentUrl
 * @returns {string}
 */
export function localizedHref(href, currentUrl) {
	const current = new URL(currentUrl);
	const target = new URL(href, current);
	const lang = current.searchParams.get(LANGUAGE_KEY);
	if (isSupportedLocale(lang)) target.searchParams.set(LANGUAGE_KEY, lang);
	return target.pathname + target.search + target.hash;
}

/**
 * Set an explicit language without losing other URL state.
 * @param {URL | string} currentUrl
 * @param {'en' | 'id'} locale
 * @returns {string}
 */
export function urlWithLocale(currentUrl, locale) {
	const target = new URL(currentUrl);
	target.searchParams.set(LANGUAGE_KEY, locale);
	return target.pathname + target.search + target.hash;
}

/**
 * Remove a Share code while retaining language and unrelated parameters.
 * @param {URL | string} currentUrl
 * @returns {string}
 */
export function urlWithoutShareCode(currentUrl) {
	const target = new URL(currentUrl);
	target.searchParams.delete('s');
	return target.pathname + target.search + target.hash;
}
