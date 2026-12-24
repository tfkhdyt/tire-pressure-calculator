import { describe, expect, test } from 'vitest';
import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import LayoutHarness from './LayoutHarness.svelte';

describe('mobile menu', () => {
	test('the menu button opens the sidebar with the page links and theme control', async () => {
		const user = userEvent.setup();
		render(LayoutHarness);

		const button = screen.getByRole('button', { name: 'Open menu' });
		const sidebar = document.getElementById('mobile-menu')!;

		expect(button).toHaveAttribute('aria-expanded', 'false');
		expect(sidebar).not.toHaveAttribute('open');

		await user.click(button);

		expect(button).toHaveAttribute('aria-expanded', 'true');
		expect(sidebar).toHaveAttribute('open');
		expect(within(sidebar).getByRole('link', { name: 'Home' })).toBeInTheDocument();
		expect(within(sidebar).getByLabelText('Theme')).toBeInTheDocument();
	});

	test('the close button closes the sidebar and returns focus to the menu button', async () => {
		const user = userEvent.setup();
		render(LayoutHarness);

		const button = screen.getByRole('button', { name: 'Open menu' });
		await user.click(button);
		await user.click(screen.getByRole('button', { name: 'Close menu' }));

		const sidebar = document.getElementById('mobile-menu')!;
		expect(button).toHaveAttribute('aria-expanded', 'false');
		expect(sidebar).not.toHaveAttribute('open');
		expect(button).toHaveFocus();
	});
});
