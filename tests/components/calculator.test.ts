import { beforeEach, describe, expect, test, vi } from 'vitest';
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

	test('switches the pressure display unit to bar and kPa', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		const select = screen.getByLabelText('Pressure unit');
		await user.selectOptions(select, 'bar');

		expect(screen.getByText('2.28 bar')).toBeInTheDocument();
		expect(screen.getByText('(33 psi)')).toBeInTheDocument();
		expect(screen.queryByText('33 psi')).not.toBeInTheDocument();
		expect(screen.getByText(/Range: 2.14 to 2.41 bar/)).toBeInTheDocument();
		expect(screen.getByText(/Minimum safe pressure: 2.07 bar/)).toBeInTheDocument();
		expect(window.localStorage.getItem('pressureUnit')).toBe('bar');

		await user.selectOptions(select, 'kpa');

		expect(screen.getByText('228 kPa')).toBeInTheDocument();
		expect(screen.getByText('248 kPa')).toBeInTheDocument();
		expect(screen.getByText(/Range: 214 to 241 kPa/)).toBeInTheDocument();
		expect(screen.getByText(/Minimum safe pressure: 207 kPa/)).toBeInTheDocument();
		expect(window.localStorage.getItem('pressureUnit')).toBe('kpa');
	});

	test('the Show calculation disclosure shows the steps for both wheels', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		const details = document.getElementById('calculationDetails') as HTMLDetailsElement;
		expect(details).not.toBeNull();
		expect(details.tagName).toBe('DETAILS');
		expect(details.open).toBe(false);

		await user.click(within(details).getByText('Show calculation'));
		expect(details.open).toBe(true);

		expect(
			within(details).getByText('Each multiplier below changes the base pressure:')
		).toBeInTheDocument();
		expect(
			within(details).getByText('Priority: Balanced, multiplier 1.07')
		).toBeInTheDocument();
		expect(
			within(details).getByText('Surface: Worn pavement, multiplier 1.00')
		).toBeInTheDocument();
		expect(
			within(details).getByText('Conditions: Dry, multiplier 1.00')
		).toBeInTheDocument();
		expect(
			within(details).getByText('Tube system: Tubeless (hooked rim), multiplier 0.91')
		).toBeInTheDocument();
		expect(
			within(details).getByText('Minimum safe pressure multiplier: 0.90')
		).toBeInTheDocument();
		expect(
			within(details).getByText('Load split (front 47% / rear 53%)')
		).toBeInTheDocument();
		expect(within(details).getByText('33.64 psi')).toBeInTheDocument();
		expect(within(details).getByText('37.03 psi')).toBeInTheDocument();
		expect(within(details).getByText('35.99 psi')).toBeInTheDocument();
		expect(within(details).getByText('39.62 psi')).toBeInTheDocument();
		expect(within(details).getByText('32.75 psi')).toBeInTheDocument();
		expect(within(details).getByText('36.06 psi')).toBeInTheDocument();
		expect(within(details).getByText('No cap')).toBeInTheDocument();

		await user.selectOptions(screen.getByLabelText('Pressure unit'), 'bar');

		expect(within(details).getByText('2.32 bar')).toBeInTheDocument();
		expect(within(details).getByText('2.55 bar')).toBeInTheDocument();
	});

	test('the Download PNG button sits below the result values and above the notices', async () => {
		const user = userEvent.setup();
		render(Page);

		expect(screen.queryByRole('button', { name: /Download PNG/ })).not.toBeInTheDocument();

		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		const details = document.getElementById('calculationDetails')!;
		const button = screen.getByRole('button', { name: /Download PNG/ });
		const alerts = document.getElementById('alertsArea')!;

		expect(details.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(button.compareDocumentPosition(alerts) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	test('the Download PNG button shows an error when the browser cannot create the PNG', async () => {
		const user = userEvent.setup();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('button', { name: /Download PNG/ }));

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'The PNG could not be created in this browser.'
		);
	});

	test('switches the weight unit to pounds and keeps the result', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('radio', { name: 'Pounds' }));

		expect(screen.getByLabelText(/Total weight \(lb\)/)).toHaveValue(165.35);
		expect(window.localStorage.getItem('weightUnit')).toBe('lb');
		expect(screen.getByText('Front 77.8 lb / Rear 87.7 lb')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		expect(await screen.findByText('33 psi')).toBeInTheDocument();
		expect(screen.getByText('36 psi')).toBeInTheDocument();
	});

	test('saves weight in kilograms while the form shows pounds', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await user.click(screen.getByRole('radio', { name: 'Pounds' }));
		await user.click(screen.getByRole('button', { name: /Calculate/ }));
		await screen.findByText('33 psi');

		await user.click(screen.getByRole('button', { name: /^Save$/ }));
		const saveDialog = await screen.findByRole('dialog');
		await user.type(within(saveDialog).getByLabelText('Setup name'), 'Pound setup');
		await user.click(within(saveDialog).getByRole('button', { name: /^Save$/ }));
		await screen.findByText('Setup "Pound setup" saved.');

		const stored = JSON.parse(window.localStorage.getItem('presets')!);
		expect(stored.setups[0].values.totalWeight).toBe('75');
	});

	test('reads the saved pressure and weight units when the page opens', async () => {
		window.localStorage.setItem('pressureUnit', 'bar');
		window.localStorage.setItem('weightUnit', 'lb');
		const code = encodeShareCode(BASELINE_SETUP);
		window.history.replaceState({}, '', '/calculator?s=' + code);

		render(Page);

		expect(await screen.findByText('2.28 bar')).toBeInTheDocument();
		expect(screen.getByLabelText(/Total weight \(lb\)/)).toHaveValue(165.35);
		expect(screen.getByText('Front 77.8 lb / Rear 87.7 lb')).toBeInTheDocument();
	});
});
