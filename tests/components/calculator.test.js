import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import Page from '../../src/routes/+page.svelte';

async function fillBaseline(user) {
	await user.type(screen.getByLabelText(/Total weight/), '75');
	await user.selectOptions(screen.getByLabelText(/Bicycle type and posture/), 'gravel');
	await user.selectOptions(screen.getByLabelText(/Wheel size/), '622');
	await user.type(screen.getByLabelText(/Rim internal width/), '22');
	await user.type(screen.getByLabelText(/^Tire width/), '40');
	await user.selectOptions(screen.getByLabelText(/Tube or tubeless system/), 'tubeless_hooked');
	await user.selectOptions(screen.getByLabelText(/Road surface/), 'cracked_asphalt');
	await user.selectOptions(screen.getByLabelText(/Main priority/), 'balanced');
}

describe('calculator page', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/');
		window.localStorage.clear();
	});

	test('calculate is disabled until the required inputs are complete', async () => {
		render(Page);
		expect(screen.getByRole('button', { name: /Calculate/ })).toBeDisabled();
	});

	test('a complete share link shows the result as soon as the page opens', async () => {
		window.history.replaceState(
			{},
			'',
			'/?totalWeight=75&bikeType=gravel&wheelSize=622&rimInternalWidth=22&tireWidthFront=40&tubeType=tubeless_hooked&surface=cracked_asphalt&priority=balanced'
		);

		render(Page);

		expect(await screen.findByText('33 psi')).toBeInTheDocument();
		expect(screen.getByText('36 psi')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Copy Share Link/ })).toBeVisible();
		expect(screen.queryByText('Required Fields Needed')).not.toBeInTheDocument();
		expect(screen.queryByText('Fix Invalid Values')).not.toBeInTheDocument();
	});

	test('the worked example calculates 33 psi front and 36 psi rear', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		await user.click(screen.getByRole('button', { name: /Calculate/ }));

		expect(await screen.findByText('33 psi')).toBeInTheDocument();
		expect(screen.getByText('36 psi')).toBeInTheDocument();
		expect(screen.getByText(/Range: 32 to 34 psi/)).toBeInTheDocument();
		expect(screen.getByText(/Range: 35 to 37 psi/)).toBeInTheDocument();
		expect(screen.getByText(/Minimum safe pressure: 30 psi/)).toBeInTheDocument();
		expect(screen.getByText(/Minimum safe pressure: 33 psi/)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Copy Result/ })).toBeVisible();
		expect(screen.getByRole('button', { name: /Copy Share Link/ })).toBeVisible();
	});

	test('clear all resets the form and shows the required fields notice', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('button', { name: /Clear All/ }));

		expect(document.getElementById('frontTarget').textContent.trim()).toBe('--');
		expect(screen.getByText('Required Fields Needed')).toBeInTheDocument();
		expect(screen.getByLabelText(/Total weight/)).toHaveValue(null);
		expect(screen.getByLabelText(/^Tire width/)).toHaveValue(null);
	});

	test('an invalid weight shows a field error and no result', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		const weight = screen.getByLabelText(/Total weight/);
		await user.clear(weight);
		await user.type(weight, '999');

		await user.click(screen.getByRole('button', { name: /Calculate/ }));

		expect(await screen.findByText('Fix Invalid Values')).toBeInTheDocument();
		expect(document.getElementById('err-totalWeight').textContent.trim()).toBe(
			'Total weight must be between 35 and 160.'
		);
		expect(weight.classList.contains('invalid')).toBe(true);
		expect(document.getElementById('frontTarget').textContent.trim()).toBe('--');
	});

	test('clearing the same width checkbox shows the rear width field', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		expect(screen.queryByLabelText(/Rear tire width/)).not.toBeInTheDocument();

		await user.click(screen.getByLabelText('Same width front and rear'));

		expect(screen.getByLabelText(/Rear tire width/)).toBeInTheDocument();
		expect(screen.getByLabelText(/Front tire width/)).toBeInTheDocument();
	});

	test('saves a preset, changes the form, then loads the saved values', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('button', { name: /Save preset/ }));
		const saveDialog = await screen.findByRole('dialog');
		await user.type(within(saveDialog).getByLabelText('Preset name'), 'Test setup');
		await user.click(within(saveDialog).getByRole('button', { name: /Save preset/ }));

		expect(await screen.findByText('Preset "Test setup" saved.')).toBeInTheDocument();
		expect(screen.getByLabelText('Saved presets')).toHaveValue('Test setup');

		const weight = screen.getByLabelText(/Total weight/);
		await user.clear(weight);
		await user.type(weight, '85');
		expect(weight).toHaveValue(85);

		await user.click(screen.getByRole('button', { name: /Load preset/ }));
		await waitFor(() => expect(weight).toHaveValue(75));
		expect(await screen.findByText('33 psi')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Clear All/ }));
		expect(screen.queryByLabelText('Preset name')).not.toBeInTheDocument();
		expect(screen.getByLabelText('Saved presets')).toHaveValue('');
	});

	test('a blank preset name shows a name error', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		await user.click(screen.getByRole('button', { name: /Save preset/ }));
		const saveDialog = await screen.findByRole('dialog');
		await user.click(within(saveDialog).getByRole('button', { name: /Save preset/ }));

		expect(document.getElementById('err-presetDialogName').textContent.trim()).toBe(
			'Enter a name for this preset.'
		);
		expect(within(saveDialog).getByLabelText('Preset name')).toHaveAttribute(
			'aria-invalid',
			'true'
		);
	});

	test('copy share link writes the current inputs to the clipboard', async () => {
		const user = userEvent.setup();
		const writeText = vi.fn().mockResolvedValue();
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('button', { name: /Copy Share Link/ }));

		expect(writeText).toHaveBeenCalledTimes(1);
		const shared = writeText.mock.calls[0][0];
		expect(shared).toContain('totalWeight=75');
		expect(shared).toContain('bikeType=gravel');
		expect(shared).not.toContain('tireWidthRear');
		expect(await screen.findByText('Share link copied.')).toBeInTheDocument();
	});

	test('copy result writes the front and rear summary', async () => {
		const user = userEvent.setup();
		const writeText = vi.fn().mockResolvedValue();
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('button', { name: /Copy Result/ }));

		expect(writeText).toHaveBeenCalledTimes(1);
		const copied = writeText.mock.calls[0][0];
		expect(copied).toContain('Front recommended pressure: 33 psi');
		expect(copied).toContain('Rear recommended pressure: 36 psi');
		expect(await screen.findByText('Result copied.')).toBeInTheDocument();
	});
});
