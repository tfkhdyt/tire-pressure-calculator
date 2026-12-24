export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_KEY = 'theme';

export const themeState: { preference: ThemePreference } = $state({ preference: 'system' });

let mediaQuery: MediaQueryList | null = null;
let listening = false;

function isThemePreference(value: unknown): value is ThemePreference {
	return value === 'system' || value === 'light' || value === 'dark';
}

function systemIsDark(): boolean {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
	return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(preference: string): string {
	if (preference === 'system') return systemIsDark() ? 'dark' : 'light';
	return preference;
}

export function applyTheme(preference: string): void {
	const theme = resolveTheme(preference);
	document.documentElement.setAttribute('data-theme', theme);
	const meta = document.getElementById('theme-color');
	if (meta) meta.setAttribute('content', theme === 'dark' ? '#101512' : '#f4f6f4');
}

export function initTheme(): void {
	let saved: string | null = null;
	try {
		saved = window.localStorage.getItem(THEME_KEY);
	} catch (error) {
		saved = null;
	}

	const preference: ThemePreference = isThemePreference(saved) ? saved : 'system';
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

export function setTheme(preference: string): void {
	if (!isThemePreference(preference)) return;
	themeState.preference = preference;
	applyTheme(preference);
	try {
		window.localStorage.setItem(THEME_KEY, preference);
	} catch (error) {
		// Storage can be blocked. The theme still works for this page.
	}
}
