const THEME_KEY = 'theme';
const THEME_VALUES = ['system', 'light', 'dark'];

export const themeState = $state({ preference: 'system' });

let mediaQuery = null;
let listening = false;

/** @returns {boolean} */
function systemIsDark() {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
	return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * @param {string} preference
 * @returns {'light' | 'dark'}
 */
export function resolveTheme(preference) {
	if (preference === 'system') return systemIsDark() ? 'dark' : 'light';
	return preference;
}

/**
 * @param {string} preference
 */
export function applyTheme(preference) {
	const theme = resolveTheme(preference);
	document.documentElement.setAttribute('data-theme', theme);
	const meta = document.getElementById('theme-color');
	if (meta) meta.setAttribute('content', theme === 'dark' ? '#101512' : '#f4f6f4');
}

export function initTheme() {
	let saved = null;
	try {
		saved = window.localStorage.getItem(THEME_KEY);
	} catch (error) {
		saved = null;
	}

	const preference = THEME_VALUES.includes(saved) ? saved : 'system';
	themeState.preference = preference;
	applyTheme(preference);

	if (!listening && typeof window.matchMedia === 'function') {
		mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
		const onChange = () => {
			if (themeState.preference === 'system') applyTheme('system');
		};
		if (typeof mediaQuery.addEventListener === 'function') {
			mediaQuery.addEventListener('change', onChange);
		} else if (typeof mediaQuery.addListener === 'function') {
			mediaQuery.addListener(onChange);
		}
		listening = true;
	}
}

/** @param {string} preference */
export function setTheme(preference) {
	if (!THEME_VALUES.includes(preference)) return;
	themeState.preference = preference;
	applyTheme(preference);
	try {
		window.localStorage.setItem(THEME_KEY, preference);
	} catch (error) {
		// Storage can be blocked. The theme still works for this page.
	}
}
