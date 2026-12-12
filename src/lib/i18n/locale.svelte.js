import { setLocale } from '#lib/i18n/i18n-svelte.js';
import { loadedLocales } from '#lib/i18n/i18n-util.js';
import {
	loadFormatters,
	loadLocaleAsync,
	loadNamespaceAsync
} from '#lib/i18n/i18n-util.async.js';
import en from '#lib/i18n/en/index.js';
import { DEFAULT_LOCALE, LANGUAGE_KEY, isSupportedLocale, resolveLocale } from '#lib/i18n/url.js';

let activeLocale = DEFAULT_LOCALE;
let requestId = 0;

loadedLocales.en = { ...en };
loadFormatters('en');
setLocale('en');

/**
 * Load and activate a language only after all required messages are available.
 * @param {'en' | 'id'} nextLocale
 * @param {'methodology' | 'privacy' | undefined} [namespace]
 * @returns {Promise<boolean>}
 */
export async function activateLocale(nextLocale, namespace) {
	if (!isSupportedLocale(nextLocale)) return false;
	const request = ++requestId;

	try {
		if (!loadedLocales[nextLocale]) await loadLocaleAsync(nextLocale);
		if (namespace && !loadedLocales[nextLocale][namespace]) {
			await loadNamespaceAsync(nextLocale, namespace);
		}
	} catch (error) {
		return false;
	}

	if (request !== requestId) return false;
	activeLocale = nextLocale;
	setLocale(nextLocale);
	if (typeof document !== 'undefined') document.documentElement.lang = nextLocale;
	return true;
}

/**
 * Prepare English messages during prerender and same-route navigation.
 * @param {'en'} locale
 * @param {'methodology' | 'privacy' | undefined} [namespace]
 */
export async function ensureLocaleResources(locale, namespace) {
	if (!namespace) return;
	const requiredLocale = typeof window === 'undefined' ? locale : activeLocale;
	if (!loadedLocales[requiredLocale]) await loadLocaleAsync(requiredLocale);
	if (!loadedLocales[requiredLocale][namespace]) {
		await loadNamespaceAsync(requiredLocale, namespace);
	}
	setLocale(activeLocale);
}

/**
 * Resolve URL, saved, and browser language in that order.
 * @param {URL} url
 * @param {'methodology' | 'privacy' | undefined} [namespace]
 */
export function detectAndActivateLocale(url, namespace) {
	let saved = null;
	try {
		saved = window.localStorage.getItem(LANGUAGE_KEY);
	} catch (error) {
		saved = null;
	}
	const nextLocale = resolveLocale(url.search, saved, navigator.languages ?? [navigator.language]);
	return activateLocale(nextLocale, namespace);
}

/**
 * Apply a selector choice and persist it only after loading succeeds.
 * @param {'en' | 'id'} nextLocale
 * @param {'methodology' | 'privacy' | undefined} [namespace]
 */
export async function selectLocale(nextLocale, namespace) {
	const activated = await activateLocale(nextLocale, namespace);
	if (!activated) return false;
	try {
		window.localStorage.setItem(LANGUAGE_KEY, nextLocale);
	} catch (error) {
		// Storage can be blocked. The selected language still works for this page.
	}
	return true;
}

/** Reset the shared store between component tests. */
export function resetLocaleForTests() {
	requestId += 1;
	activeLocale = 'en';
	setLocale('en');
	document.documentElement.lang = 'en';
}
