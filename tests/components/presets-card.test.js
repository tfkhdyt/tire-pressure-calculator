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
	await user.click(screen.getByRole('button', { name: /Save preset/ }));
	const dialog = await screen.findByRole('dialog');
	const field = within(dialog).getByLabelText('Preset name');
	await user.clear(field);
	await user.type(field, name);
	await user.click(within(dialog).getByRole('button', { name: /Save preset/ }));
}

async function openSave(user) {
	await user.click(screen.getByRole('button', { name: /Save preset/ }));
	return screen.findByRole('dialog');
}

async function openRename(user) {
	await user.click(screen.getByRole('button', { name: /Rename preset/ }));
	return screen.findByRole('dialog');
}

function optionNames() {
	return Array.from(screen.getByLabelText('Saved presets').options)
		.map((option) => option.value)
		.filter(Boolean);
}

describe('preset management', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/');
		window.localStorage.clear();
	});

	test('the save dialog starts with the selected preset name', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);

		await saveAs(user, 'Alpha');
		await saveAs(user, 'Beta');

		await user.selectOptions(screen.getByLabelText('Saved presets'), 'Alpha');
		const dialog = await openSave(user);
		const field = within(dialog).getByLabelText('Preset name');

		expect(field).toHaveValue('Alpha');
		expect(
			within(dialog).getByText('Saving replaces the stored inputs of this preset.')
		).toBeInTheDocument();

		await user.clear(field);
		await user.type(field, 'Gamma');
		await user.click(within(dialog).getByRole('button', { name: /Save preset/ }));

		expect(await screen.findByText('Preset "Gamma" saved.')).toBeInTheDocument();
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
		await user.selectOptions(screen.getByLabelText('Saved presets'), 'Alpha');

		await user.click(screen.getByRole('button', { name: /Delete preset/ }));
		let dialog = await screen.findByRole('dialog');
		expect(
			within(dialog).getByText('Delete preset "Alpha"? This cannot be undone.')
		).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: /Cancel/ }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha', 'Beta']);

		await user.click(screen.getByRole('button', { name: /Delete preset/ }));
		dialog = await screen.findByRole('dialog');
		await user.click(within(dialog).getByRole('button', { name: /Delete preset/ }));

		expect(await screen.findByText('Preset deleted.')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Beta']);
		expect(screen.getByLabelText('Saved presets')).toHaveValue('');
	});

	test('rename uses its own field and leaves the presets untouched when the name is taken', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');
		await saveAs(user, 'Beta');

		await user.selectOptions(screen.getByLabelText('Saved presets'), 'Alpha');
		const dialog = await openRename(user);

		const renameField = within(dialog).getByLabelText('New preset name');
		expect(renameField).toHaveValue('Alpha');
		await user.clear(renameField);
		await user.type(renameField, 'Beta');
		await user.click(within(dialog).getByRole('button', { name: /Rename preset/ }));

		expect(
			await within(dialog).findByText(
				'A preset named "Beta" already exists. Choose another name.'
			)
		).toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha', 'Beta']);
		expect(screen.getByLabelText('Saved presets')).toHaveValue('Alpha');
	});

	test('renaming a preset updates the selection and the list', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');

		await user.selectOptions(screen.getByLabelText('Saved presets'), 'Alpha');
		const dialog = await openRename(user);

		const renameField = within(dialog).getByLabelText('New preset name');
		await user.clear(renameField);
		await user.type(renameField, 'Gravel');
		await user.click(within(dialog).getByRole('button', { name: /Rename preset/ }));

		expect(await screen.findByText('Preset renamed to "Gravel".')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Gravel']);
		expect(screen.getByLabelText('Saved presets')).toHaveValue('Gravel');
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	test('saving with a name that belongs to another preset is rejected', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');
		await saveAs(user, 'Beta');

		const dialog = await openSave(user);
		const field = within(dialog).getByLabelText('Preset name');
		await user.clear(field);
		await user.type(field, 'Alpha');
		await user.click(within(dialog).getByRole('button', { name: /Save preset/ }));

		expect(
			await within(dialog).findByText(
				'A preset named "Alpha" already exists. Choose another name.'
			)
		).toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha', 'Beta']);
		expect(within(dialog).getByLabelText('Preset name')).toHaveValue('Alpha');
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
		expect(within(dialog).getByLabelText('Preset name')).toHaveValue('Alpha');
		await user.click(within(dialog).getByRole('button', { name: /Save preset/ }));

		expect(await screen.findByText('Preset "Alpha" updated.')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Alpha']);

		const saved = JSON.parse(window.localStorage.getItem('presets'));
		expect(saved.presets[0].values.totalWeight).toBe('85');

		await user.clear(weight);
		await user.type(weight, '75');
		await user.selectOptions(screen.getByLabelText('Saved presets'), 'Alpha');
		await user.click(screen.getByRole('button', { name: /Load preset/ }));
		expect(weight).toHaveValue(85);
	});
});
