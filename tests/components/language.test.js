import { beforeEach, describe, expect, test } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import LanguageControl from '#lib/components/LanguageControl.svelte';
import { goto } from '$app/navigation';
import { page } from '$app/state';
import { activateLocale } from '#lib/i18n/locale.svelte.js';

describe('language control', () => {
	beforeEach(async () => {
		goto.mockClear();
		page.url = new URL('https://example.test/?s=ABC#result');
		page.data = {};
		await activateLocale('en');
	});

	test('saves a selector choice and preserves the Share code', async () => {
		const user = userEvent.setup();
		render(LanguageControl);

		await user.selectOptions(screen.getByLabelText('Bahasa'), 'id');

		await waitFor(() => expect(window.localStorage.getItem('lang')).toBe('id'));
		expect(goto).toHaveBeenCalledWith('/?s=ABC&lang=id#result', {
			replaceState: true,
			noScroll: true,
			keepFocus: true,
			shallow: true
		});
		expect(screen.getByLabelText('Bahasa')).toHaveValue('id');
		expect(document.documentElement.lang).toBe('id');
	});
});
