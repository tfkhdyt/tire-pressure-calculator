import { beforeEach, describe, expect, test } from 'vitest';
import { render, screen, within } from '@testing-library/svelte';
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

async function saveAs(user, name) {
	await user.click(screen.getByRole('button', { name: /^Save$/ }));
	const dialog = await screen.findByRole('dialog');
	const field = within(dialog).getByLabelText('Setup name');
	await user.clear(field);
	await user.type(field, name);
	await user.click(within(dialog).getByRole('button', { name: /^Save$/ }));
}

async function openSave(user) {
	await user.click(screen.getByRole('button', { name: /^Save$/ }));
	return screen.findByRole('dialog');
}

async function openRename(user) {
	await user.click(screen.getByRole('button', { name: /^Rename$/ }));
	return screen.findByRole('dialog');
}

function optionNames() {
	return Array.from(screen.getByLabelText('Saved setups').options)
		.map((option) => option.value)
		.filter(Boolean);
}

describe('saved setup management', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/');
		window.localStorage.clear();
	});

	test('the save dialog starts with the selected setup name', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		await saveAs(user, 'Alpha');
		await saveAs(user, 'Beta');

		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');
		const dialog = await openSave(user);
		const field = within(dialog).getByLabelText('Setup name');

		expect(field).toHaveValue('Alpha');
		expect(
			within(dialog).getByText('Saving replaces the stored inputs of this setup.')
		).toBeInTheDocument();

		await user.clear(field);
		await user.type(field, 'Gamma');
		await user.click(within(dialog).getByRole('button', { name: /^Save$/ }));

		expect(await screen.findByText('Setup "Gamma" saved.')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha', 'Beta', 'Gamma']);
	});

	test('cancel closes the save dialog without saving', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		const dialog = await openSave(user);
		await user.click(within(dialog).getByRole('button', { name: /Cancel/ }));

		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(optionNames()).toEqual([]);
	});

	test('delete uses a confirmation dialog and can be cancelled', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');
		await saveAs(user, 'Beta');
		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');

		await user.click(screen.getByRole('button', { name: /^Delete$/ }));
		let dialog = await screen.findByRole('dialog');
		expect(
			within(dialog).getByText('Delete setup "Alpha"? This cannot be undone.')
		).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: /Cancel/ }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha', 'Beta']);

		await user.click(screen.getByRole('button', { name: /^Delete$/ }));
		dialog = await screen.findByRole('dialog');
		await user.click(within(dialog).getByRole('button', { name: /^Delete$/ }));

		expect(await screen.findByText('Setup deleted.')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Beta']);
		expect(screen.getByLabelText('Saved setups')).toHaveValue('');
	});

	test('rename uses its own field and leaves the setups untouched when the name is taken', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');
		await saveAs(user, 'Beta');

		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');
		const dialog = await openRename(user);

		const renameField = within(dialog).getByLabelText('New setup name');
		expect(renameField).toHaveValue('Alpha');
		await user.clear(renameField);
		await user.type(renameField, 'Beta');
		await user.click(within(dialog).getByRole('button', { name: /^Rename$/ }));

		expect(
			await within(dialog).findByText(
				'A setup named "Beta" already exists. Choose another name.'
			)
		).toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha', 'Beta']);
		expect(screen.getByLabelText('Saved setups')).toHaveValue('Alpha');
	});

	test('renaming a setup updates the selection and the list', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');

		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');
		const dialog = await openRename(user);

		const renameField = within(dialog).getByLabelText('New setup name');
		await user.clear(renameField);
		await user.type(renameField, 'Gravel');
		await user.click(within(dialog).getByRole('button', { name: /^Rename$/ }));

		expect(await screen.findByText('Setup renamed to "Gravel".')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Gravel']);
		expect(screen.getByLabelText('Saved setups')).toHaveValue('Gravel');
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	test('saving with a name that belongs to another setup is rejected', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');
		await saveAs(user, 'Beta');

		const dialog = await openSave(user);
		const field = within(dialog).getByLabelText('Setup name');
		await user.clear(field);
		await user.type(field, 'Alpha');
		await user.click(within(dialog).getByRole('button', { name: /^Save$/ }));

		expect(
			await within(dialog).findByText(
				'A setup named "Alpha" already exists. Choose another name.'
			)
		).toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha', 'Beta']);
		expect(within(dialog).getByLabelText('Setup name')).toHaveValue('Alpha');
	});

	test('saving the selected name updates the stored inputs', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');

		const weight = screen.getByLabelText(/Total weight/);
		await user.clear(weight);
		await user.type(weight, '85');

		const dialog = await openSave(user);
		expect(within(dialog).getByLabelText('Setup name')).toHaveValue('Alpha');
		await user.click(within(dialog).getByRole('button', { name: /^Save$/ }));

		expect(await screen.findByText('Setup "Alpha" updated.')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha']);

		const saved = JSON.parse(window.localStorage.getItem('presets'));
		expect(saved.setups[0].values.totalWeight).toBe('85');

		await user.clear(weight);
		await user.type(weight, '75');
		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');
		await user.click(screen.getByRole('button', { name: /^Load$/ }));
		expect(weight).toHaveValue(85);
	});

	test('loads saved data from the old presets property', async () => {
		window.localStorage.setItem(
			'presets',
			JSON.stringify({
				version: 1,
				presets: [
					{
						name: 'Old setup',
						values: { totalWeight: '70' },
						sameTireWidth: true
					}
				]
			})
		);

		render(Page);

		expect(await screen.findByRole('option', { name: 'Old setup' })).toBeInTheDocument();
		expect(optionNames()).toEqual(['Old setup']);
	});
});
