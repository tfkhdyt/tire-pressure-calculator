import { beforeEach, describe, expect, test } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { encodeShareCode } from '#lib/share-code.js';
import Page from '../../src/routes/+page.svelte';

const BASELINE_SETUP = {
	name: 'Worked example',
	values: {
		totalWeight: '75',
		bikeType: 'gravel',
		wheelSize: '622',
		rimInternalWidth: '22',
		tireWidthFront: '40',
		tireWidthRear: '40',
		tubeType: 'tubeless_hooked',
		surface: 'cracked_asphalt',
		priority: 'balanced'
	},
	sameTireWidth: true
};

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

	test('a complete Share link shows the result as soon as the page opens', async () => {
		const code = encodeShareCode(BASELINE_SETUP);
		window.history.replaceState({}, '', '/?s=' + code);

		render(Page);

		expect(await screen.findByText('33 psi')).toBeInTheDocument();
		expect(screen.getByText('36 psi')).toBeInTheDocument();
		expect(screen.getByText(/Shared setup "Worked example" loaded/)).toBeInTheDocument();
		expect(screen.queryByText('Required Fields Needed')).not.toBeInTheDocument();
		expect(screen.queryByText('Fix Invalid Values')).not.toBeInTheDocument();
	});

	test('an invalid Share link shows a notice and no result', async () => {
		window.history.replaceState({}, '', '/?s=NOT-A-CODE');

		render(Page);

		expect(await screen.findByText('Share Code Not Valid')).toBeInTheDocument();
		expect(screen.getByText(/This Share code is not valid/)).toBeInTheDocument();
		expect(document.getElementById('frontTarget').textContent.trim()).toBe('--');
	});

	test('old input link parameters are ignored', async () => {
		window.history.replaceState(
			{},
			'',
			'/?totalWeight=75&bikeType=gravel&wheelSize=622&tireWidthFront=40&tubeType=tubeless_hooked&surface=cracked_asphalt&priority=balanced'
		);

		render(Page);

		expect(screen.getByLabelText(/Total weight/)).toHaveValue(null);
		expect(screen.queryByText('33 psi')).not.toBeInTheDocument();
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

	test('saves a setup, changes the form, then loads the saved values', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('button', { name: /^Save$/ }));
		const saveDialog = await screen.findByRole('dialog');
		await user.type(within(saveDialog).getByLabelText('Setup name'), 'Test setup');
		await user.click(within(saveDialog).getByRole('button', { name: /^Save$/ }));

		expect(await screen.findByText('Setup "Test setup" saved.')).toBeInTheDocument();
		expect(screen.getByLabelText('Saved setups')).toHaveValue('Test setup');

		const weight = screen.getByLabelText(/Total weight/);
		await user.clear(weight);
		await user.type(weight, '85');
		expect(weight).toHaveValue(85);

		await user.click(screen.getByRole('button', { name: /^Load$/ }));
		await waitFor(() => expect(weight).toHaveValue(75));
		expect(await screen.findByText('33 psi')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Clear All/ }));
		expect(screen.queryByLabelText('Setup name')).not.toBeInTheDocument();
		expect(screen.getByLabelText('Saved setups')).toHaveValue('');
	});

	test('a blank setup name shows a name error', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		await user.click(screen.getByRole('button', { name: /^Save$/ }));
		const saveDialog = await screen.findByRole('dialog');
		await user.click(within(saveDialog).getByRole('button', { name: /^Save$/ }));

		expect(document.getElementById('err-setupDialogName').textContent.trim()).toBe(
			'Enter a name for this setup.'
		);
		expect(within(saveDialog).getByLabelText('Setup name')).toHaveAttribute(
			'aria-invalid',
			'true'
		);
	});
});
