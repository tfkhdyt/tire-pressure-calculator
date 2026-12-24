import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
	applyTheme,
	initTheme,
	resolveTheme,
	setTheme,
	themeState
} from '#lib/theme.svelte.js';

function setSystemDark(isDark: boolean) {
	window.matchMedia = vi.fn().mockImplementation((query) => ({
		matches: isDark,
		media: query,
		onchange: null,
		addEventListener() {},
		removeEventListener() {},
		addListener() {},
		removeListener() {},
		dispatchEvent() {
			return false;
		}
	}));
}

function themeColor() {
	return document.getElementById('theme-color')?.getAttribute('content');
}

describe('theme', () => {
	beforeEach(() => {
		document.body.innerHTML = '<meta id="theme-color" content="#f4f6f4">';
		window.localStorage.clear();
		document.documentElement.removeAttribute('data-theme');
		setSystemDark(false);
	});

	test('a saved light or dark preference wins over the system setting', () => {
		window.localStorage.setItem('theme', 'dark');
		setSystemDark(false);
		initTheme();

		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
		expect(themeState.preference).toBe('dark');
		expect(themeColor()).toBe('#101512');
	});

	test('the system preference follows the dark mode query', () => {
		window.localStorage.setItem('theme', 'system');
		setSystemDark(true);
		initTheme();

		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
		expect(themeState.preference).toBe('system');
		expect(resolveTheme('system')).toBe('dark');
	});

	test('missing or invalid storage falls back to the system setting', () => {
		setSystemDark(true);
		initTheme();

		expect(themeState.preference).toBe('system');
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

		window.localStorage.setItem('theme', 'sepia');
		setSystemDark(false);
		initTheme();

		expect(themeState.preference).toBe('system');
		expect(document.documentElement.getAttribute('data-theme')).toBe('light');
	});

	test('a storage error falls back to the system setting', () => {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked');
		});
		setSystemDark(true);
		initTheme();

		expect(themeState.preference).toBe('system');
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
	});

	test('setTheme saves the choice and updates the theme color', () => {
		initTheme();
		setTheme('light');

		expect(window.localStorage.getItem('theme')).toBe('light');
		expect(document.documentElement.getAttribute('data-theme')).toBe('light');
		expect(themeColor()).toBe('#f4f6f4');

		setTheme('dark');
		expect(window.localStorage.getItem('theme')).toBe('dark');
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
		expect(themeColor()).toBe('#101512');
	});

	test('applyTheme applies the resolved theme without saving', () => {
		setSystemDark(true);
		applyTheme('system');

		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
		expect(window.localStorage.getItem('theme')).toBeNull();
	});
});
