import { describe, expect, test } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import RootLayoutHarness from './RootLayoutHarness.svelte';
import { activateLocale } from '#lib/i18n/locale.svelte.js';

describe('localized layout metadata', () => {
	test('updates the heading, title, description, and document language', async () => {
		await activateLocale('en');
		render(RootLayoutHarness);

		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
			'Bicycle Tire Pressure Calculator'
		);
		expect(document.title).toBe('Bicycle Tire Pressure Calculator');

		await activateLocale('id');
		await waitFor(() => {
			expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
				'Kalkulator Tekanan Ban Sepeda'
			);
		});
		expect(document.title).toBe('Kalkulator Tekanan Ban Sepeda');
		expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
			'content',
			'Hitung tekanan ban sepeda depan dan belakang dari berat, roda, ban, dan permukaan jalan.'
		);
		expect(document.documentElement.lang).toBe('id');
	});
});
