import { beforeEach, describe, expect, test } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { encodeShareCode } from '#lib/share-code.js';
import Page from '../../src/routes/calculator/+page.svelte';

const BASELINE_SETUP = {
	name: 'Worked example',
	values: {
		totalWeight: '75',
		bikeType: 'gravel',
		wheelSize: '622',
		rimInternalWidth: '22',
		tireWidthFront: '40',
		measuredWidthFront: '',
		tireWidthRear: '40',
		measuredWidthRear: '',
		tubeType: 'tubeless_hooked',
		surface: 'cracked_asphalt',
		conditions: 'dry',
		priority: 'balanced'
	},
	sameTireWidth: true
};

async function fillBaseline(user: ReturnType<typeof userEvent.setup>) {
	await user.type(screen.getByLabelText(/Total weight/), '75');
	await user.click(screen.getByRole('radio', { name: /^Gravel/ }));
	await user.click(screen.getByRole('radio', { name: /^700c/ }));
	await user.type(screen.getByLabelText(/Rim internal width/), '22');
	await user.type(screen.getByLabelText(/^Tire width \(mm\)/), '40');
	await user.click(screen.getByRole('radio', { name: /^Tubeless Hooked rim/ }));
	await user.click(screen.getByRole('radio', { name: /^Worn/ }));
	await user.click(screen.getByRole('radio', { name: /^Dry$/ }));
	await user.click(screen.getByRole('radio', { name: /^Balanced/ }));
}

describe('calculator page', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/calculator');
		window.localStorage.clear();
	});

	test('calculate is disabled until the required inputs are complete', async () => {
		const user = userEvent.setup();
		render(Page);
		expect(screen.getByRole('radio', { name: /^Mixed$/ })).toBeChecked();
		expect(screen.getByRole('button', { name: /Calculate/ })).toBeDisabled();
	});

	test('a complete Share link shows the result as soon as the page opens', async () => {
		const code = encodeShareCode(BASELINE_SETUP);
		window.history.replaceState({}, '', '/calculator?s=' + code);

		render(Page);

		expect(await screen.findByText('33 psi')).toBeInTheDocument();
		expect(screen.getByText('36 psi')).toBeInTheDocument();
		expect(screen.getByText(/Shared setup "Worked example" loaded/)).toBeInTheDocument();
		expect(screen.queryByText('Required Fields Needed')).not.toBeInTheDocument();
		expect(screen.queryByText('Fix Invalid Values')).not.toBeInTheDocument();
	});

	test('an invalid Share link shows a notice and no result', async () => {
		window.history.replaceState({}, '', '/calculator?s=NOT-A-CODE');

		render(Page);

		expect(await screen.findByText('Share Code Not Valid')).toBeInTheDocument();
		expect(screen.getByText(/This Share code is not valid/)).toBeInTheDocument();
		expect(document.getElementById('frontTarget')!.textContent!.trim()).toBe('--');
	});

	test('old input link parameters are ignored', async () => {
		const user = userEvent.setup();
		window.history.replaceState(
			{},
			'',
			'/calculator?totalWeight=75&bikeType=gravel&wheelSize=622&tireWidthFront=40&tubeType=tubeless_hooked&surface=cracked_asphalt&priority=balanced'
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
		expect(screen.getByText(/Range: 31 to 35 psi/)).toBeInTheDocument();
		expect(screen.getByText(/Range: 34 to 38 psi/)).toBeInTheDocument();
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

		expect(document.getElementById('frontTarget')!.textContent!.trim()).toBe('--');
		expect(screen.getByText('Required Fields Needed')).toBeInTheDocument();
		expect(screen.getByLabelText(/Total weight/)).toHaveValue(null);
		expect(screen.getByLabelText(/^Tire width \(mm\)/)).toHaveValue(null);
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
		expect(document.getElementById('err-totalWeight')!.textContent!.trim()).toBe(
			'Total weight must be between 35 and 160.'
		);
		expect(weight.classList.contains('invalid')).toBe(true);
		expect(document.getElementById('frontTarget')!.textContent!.trim()).toBe('--');
	});

	test('clearing the same width checkbox shows the rear width field', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		expect(screen.queryByLabelText(/Rear tire width/)).not.toBeInTheDocument();
		expect(screen.queryByLabelText(/Measured tire width/)).not.toBeInTheDocument();

		await user.click(screen.getByLabelText('Same width front and rear'));

		expect(screen.getByLabelText(/Rear tire width/)).toBeInTheDocument();
		expect(screen.getByLabelText(/Front tire width/)).toBeInTheDocument();
		expect(screen.queryByLabelText(/Measured tire width/)).not.toBeInTheDocument();

		await user.click(screen.getByRole('radio', { name: /Measured width/ }));

		expect(screen.getByLabelText(/Rear measured tire width/)).toBeInTheDocument();
		expect(screen.getByLabelText(/Front measured tire width/)).toBeInTheDocument();
		expect(screen.queryByLabelText(/Front tire width/)).not.toBeInTheDocument();
	});

	test('a measured tire width replaces the nominal width input', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		await user.click(screen.getByRole('radio', { name: /Measured width/ }));
		expect(screen.queryByLabelText(/^Tire width \(mm\)/)).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Calculate/ })).toBeDisabled();

		await user.type(screen.getByLabelText(/^Measured tire width \(mm\)/), '42.5');
		await user.click(screen.getByRole('button', { name: /Calculate/ }));

		expect(
			await screen.findByText(
				/Front 42.5 mm \(measured\) \/ Rear 42.5 mm \(measured\)/
			)
		).toBeInTheDocument();
		expect(screen.getByText('31 psi')).toBeInTheDocument();
		expect(screen.getByText('34 psi')).toBeInTheDocument();
	});

	test('switches tire width inputs to inches and keeps the result', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		await user.click(screen.getByRole('radio', { name: /Inches/ }));
		const width = screen.getByLabelText(/^Tire width \(in\)/);
		expect(width).toHaveValue(1.57);
		expect(screen.queryByLabelText(/^Tire width \(mm\)/)).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		expect(await screen.findByText('33 psi')).toBeInTheDocument();
		expect(screen.getByText('36 psi')).toBeInTheDocument();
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

		expect(document.getElementById('err-setupDialogName')!.textContent!.trim()).toBe(
			'Enter a name for this setup.'
		);
		expect(within(saveDialog).getByLabelText('Setup name')).toHaveAttribute(
			'aria-invalid',
			'true'
		);
	});
});
