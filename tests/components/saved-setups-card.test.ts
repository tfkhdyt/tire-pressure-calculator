import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { encodeShareCode, decodeShareCode } from '#lib/share-code.js';
import Page from '../../src/routes/calculator/+page.svelte';

const BASELINE_VALUES = {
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

async function saveAs(user: ReturnType<typeof userEvent.setup>, name: string) {
	await user.click(screen.getByRole('button', { name: /^Save$/ }));
	const dialog = await screen.findByRole('dialog');
	const field = within(dialog).getByLabelText('Setup name');
	await user.clear(field);
	await user.type(field, name);
	await user.click(within(dialog).getByRole('button', { name: /^Save$/ }));
}

async function openSave(user: ReturnType<typeof userEvent.setup>) {
	await user.click(screen.getByRole('button', { name: /^Save$/ }));
	return screen.findByRole('dialog');
}

async function openRename(user: ReturnType<typeof userEvent.setup>) {
	await user.click(screen.getByRole('button', { name: /^Rename$/ }));
	return screen.findByRole('dialog');
}

function optionNames() {
	const select = screen.getByLabelText('Saved setups') as HTMLSelectElement;
	return Array.from(select.options)
		.map((option) => option.value)
		.filter(Boolean);
}

describe('saved setup management', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/calculator');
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
		expect(
			within(dialog).queryByText('This name belongs to another saved setup. Choose another name.')
		).not.toBeInTheDocument();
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

		const saved = JSON.parse(window.localStorage.getItem('presets')!);
		expect(saved.setups[0].values.totalWeight).toBe('85');

		await user.clear(weight);
		await user.type(weight, '75');
		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');
		await user.click(screen.getByRole('button', { name: /^Load$/ }));
		expect(weight).toHaveValue(85);
	});

	test('loads saved data from the old presets property', async () => {
		const user = userEvent.setup();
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

	test('loading an old setup migrates its values and shows a notice', async () => {
		const user = userEvent.setup();
		window.localStorage.setItem(
			'presets',
			JSON.stringify({
				version: 1,
				setups: [
					{
						name: 'Legacy setup',
						values: {
							...BASELINE_VALUES,
							tubeType: 'tpu_gravel',
							priority: 'protection',
							conditions: undefined,
							measuredWidthFront: undefined,
							measuredWidthRear: undefined
						},
						sameTireWidth: true
					}
				]
			})
		);

		render(Page);
		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Legacy setup');
		await user.click(screen.getByRole('button', { name: /^Load$/ }));

		expect(await screen.findByText('Setup Migrated')).toBeInTheDocument();
		expect(
			screen.getByText(
				'The protection priority is no longer available. Balanced priority is used.'
			)
		).toBeInTheDocument();
		expect(screen.getByRole('radio', { name: /^TPU tube/ })).toBeChecked();
		expect(screen.getByRole('radio', { name: /^Mixed$/ })).toBeChecked();
		expect(screen.getByRole('radio', { name: /^Balanced/ })).toBeChecked();
	});

	test('Share is disabled until a setup is selected', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');

		await user.selectOptions(screen.getByLabelText('Saved setups'), '');
		expect(screen.getByRole('button', { name: /^Share$/ })).toBeDisabled();

		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');
		expect(screen.getByRole('button', { name: /^Share$/ })).toBeEnabled();
	});

	test('Share opens a dialog with a code and a link', async () => {
		const user = userEvent.setup();
		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');
		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');

		await user.click(screen.getByRole('button', { name: /^Share$/ }));
		const dialog = await screen.findByRole('dialog');
		const code = (within(dialog).getByLabelText('Share code') as HTMLInputElement).value;
		const link = (within(dialog).getByLabelText('Share link') as HTMLInputElement).value;

		expect(code).toContain('-');
		expect(link).toContain('?s=');

		const decoded = decodeShareCode(link.split('?s=')[1])!;
		expect(decoded.name).toBe('Alpha');
		expect(decoded.values.totalWeight).toBe('75');
		expect(decoded.values.bikeType).toBe('gravel');
	});

	test('Share dialog copies the code and the link', async () => {
		const user = userEvent.setup();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		render(Page);
		await fillBaseline(user);
		await saveAs(user, 'Alpha');
		await user.selectOptions(screen.getByLabelText('Saved setups'), 'Alpha');
		await user.click(screen.getByRole('button', { name: /^Share$/ }));

		const dialog = await screen.findByRole('dialog');
		const code = (within(dialog).getByLabelText('Share code') as HTMLInputElement).value;
		const link = (within(dialog).getByLabelText('Share link') as HTMLInputElement).value;

		await user.click(within(dialog).getByRole('button', { name: /Copy code/ }));
		expect(writeText).toHaveBeenCalledWith(code);
		expect(await within(dialog).findByText('Share code copied.')).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: /Copy link/ }));
		expect(writeText).toHaveBeenCalledWith(link);
		expect(await within(dialog).findByText('Share link copied.')).toBeInTheDocument();
	});

	test('loads a setup from a pasted Share code', async () => {
		const user = userEvent.setup();
		const code = encodeShareCode({
			name: 'Pasted setup',
			values: { ...BASELINE_VALUES },
			sameTireWidth: true
		});
		render(Page);

		await user.click(screen.getByRole('heading', { name: 'Saved setups' }));
		const input = screen.getByLabelText('Load from Share code');
		await user.type(input, code!);
		await user.click(screen.getByRole('button', { name: /Load code/ }));

		expect(await screen.findByText('Shared setup "Pasted setup" loaded.')).toBeInTheDocument();
		expect(screen.getByLabelText(/Total weight/)).toHaveValue(75);
		expect(screen.getByText('33 psi')).toBeInTheDocument();
		expect(input).toHaveValue('');
	});

	test('loads a setup from a pasted Share link', async () => {
		const user = userEvent.setup();
		const code = encodeShareCode({
			name: 'Pasted link',
			values: { ...BASELINE_VALUES },
			sameTireWidth: true
		});
		render(Page);

		await user.click(screen.getByRole('heading', { name: 'Saved setups' }));
		await user.type(
			screen.getByLabelText('Load from Share code'),
			'https://example.test/?s=' + code
		);
		await user.click(screen.getByRole('button', { name: /Load code/ }));

		expect(await screen.findByText('Shared setup "Pasted link" loaded.')).toBeInTheDocument();
		expect(screen.getByText('33 psi')).toBeInTheDocument();
	});

	test('a pasted invalid Share code shows an inline error', async () => {
		const user = userEvent.setup();
		render(Page);

		await user.click(screen.getByRole('heading', { name: 'Saved setups' }));
		const input = screen.getByLabelText('Load from Share code');
		await user.type(input, 'NOT-A-CODE');
		await user.click(screen.getByRole('button', { name: /Load code/ }));

		expect(await screen.findByText('This Share code is not valid. Check that you copied all of it.')).toBeInTheDocument();
		expect(input).toHaveValue('NOT-A-CODE');
		expect(screen.queryByText(/Shared setup/)).not.toBeInTheDocument();
		expect(document.getElementById('frontTarget')!.textContent!.trim()).toBe('--');
	});

	test('a Share link shows the shared notice and adds the setup', async () => {
		const user = userEvent.setup();
		const code = encodeShareCode({
			name: 'Shared setup',
			values: { ...BASELINE_VALUES },
			sameTireWidth: true
		});
		window.history.replaceState({}, '', '/calculator?s=' + code);

		render(Page);

		expect(await screen.findByText('Shared setup "Shared setup" loaded.')).toBeInTheDocument();
		expect(screen.getByLabelText('Saved setups')).toBeVisible();

		await user.click(screen.getByRole('button', { name: /Add to saved setups/ }));

		expect(await screen.findByText('Setup "Shared setup" saved.')).toBeInTheDocument();
		expect(optionNames()).toEqual(['Shared setup']);
		expect(screen.getByLabelText('Saved setups')).toHaveValue('Shared setup');
	});

	test('adding a shared setup with a taken name opens the conflict dialog', async () => {
		const user = userEvent.setup();
		window.localStorage.setItem(
			'presets',
			JSON.stringify({
				version: 1,
				setups: [
					{
						name: 'Shared setup',
						values: { ...BASELINE_VALUES },
						sameTireWidth: true
					}
				]
			})
		);
		const code = encodeShareCode({
			name: 'Shared setup',
			values: { ...BASELINE_VALUES },
			sameTireWidth: true
		});
		window.history.replaceState({}, '', '/calculator?s=' + code);

		render(Page);

		expect(await screen.findByText('Shared setup "Shared setup" loaded.')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /Add to saved setups/ }));

		const dialog = await screen.findByRole('dialog');
		expect(within(dialog).getByLabelText('Setup name')).toHaveValue('Shared setup');
		expect(
			await within(dialog).findByText(
				'A setup named "Shared setup" already exists. Choose another name.'
			)
		).toBeInTheDocument();
		expect(
			within(dialog).queryByText('This name belongs to another saved setup. Choose another name.')
		).not.toBeInTheDocument();
		expect(optionNames()).toEqual(['Shared setup']);
	});

	test('editing the form clears the shared notice', async () => {
		const user = userEvent.setup();
		const code = encodeShareCode({
			name: 'Shared setup',
			values: { ...BASELINE_VALUES },
			sameTireWidth: true
		});
		window.history.replaceState({}, '', '/calculator?s=' + code);

		render(Page);
		expect(await screen.findByText('Shared setup "Shared setup" loaded.')).toBeInTheDocument();

		const weight = screen.getByLabelText(/Total weight/);
		await user.clear(weight);
		await user.type(weight, '80');

		expect(screen.queryByText('Shared setup "Shared setup" loaded.')).not.toBeInTheDocument();
	});
});
