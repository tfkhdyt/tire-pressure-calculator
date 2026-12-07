import { beforeEach, describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import ThemeHarness from './ThemeHarness.svelte';
import { initTheme } from '#lib/theme.svelte.js';

describe('theme control', () => {
	beforeEach(() => {
		window.localStorage.clear();
		document.documentElement.removeAttribute('data-theme');
		document.body.innerHTML = '<meta id="theme-color" content="#f4f6f4">';
	});

	test('changing one control updates the other control and the document', async () => {
		const user = userEvent.setup();
		render(ThemeHarness);

		const [first, second] = screen.getAllByLabelText('Theme');
		await user.selectOptions(first, 'dark');

		expect(second).toHaveValue('dark');
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
		expect(window.localStorage.getItem('theme')).toBe('dark');

		await user.selectOptions(second, 'light');

		expect(first).toHaveValue('light');
		expect(document.documentElement.getAttribute('data-theme')).toBe('light');
		expect(window.localStorage.getItem('theme')).toBe('light');
	});

	test('both controls start on a saved preference', () => {
		window.localStorage.setItem('theme', 'dark');
		initTheme();
		render(ThemeHarness);

		const [first, second] = screen.getAllByLabelText('Theme');
		expect(first).toHaveValue('dark');
		expect(second).toHaveValue('dark');
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
	});
});
