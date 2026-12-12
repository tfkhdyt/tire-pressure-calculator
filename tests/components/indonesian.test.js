import { beforeEach, describe, expect, test } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import CalculatorPage from '../../src/routes/+page.svelte';
import { activateLocale } from '#lib/i18n/locale.svelte.js';

async function fillCalculator(user, weight = '75') {
	await user.type(screen.getByLabelText(/Berat total/), weight);
	await user.selectOptions(screen.getByLabelText(/Jenis sepeda dan postur/), 'gravel');
	await user.selectOptions(screen.getByLabelText(/Ukuran roda/), '622');
	await user.type(screen.getByLabelText(/Lebar internal pelek/), '22');
	await user.type(screen.getByLabelText(/^Lebar ban \(mm\)/), '40');
	await user.selectOptions(screen.getByLabelText(/Sistem ban dalam/), 'tubeless_hooked');
	await user.selectOptions(screen.getByLabelText(/Permukaan jalan/), 'cracked_asphalt');
	await user.selectOptions(screen.getByLabelText(/Prioritas utama/), 'balanced');
}

describe('Indonesian calculator', () => {
	beforeEach(async () => {
		await activateLocale('id');
	});

	test('renders localized controls, comma input, results, and saved setups', async () => {
		const user = userEvent.setup();
		render(CalculatorPage);
		await fillCalculator(user, '75,5');

		expect(screen.getByLabelText(/Berat total/)).toHaveValue('75,5');
		await user.click(screen.getByRole('button', { name: 'Hitung' }));

		expect(screen.getByRole('heading', { name: 'Tekanan yang disarankan' })).toBeInTheDocument();
		expect(document.getElementById('frontTarget').textContent).not.toBe('--');
		expect(document.getElementById('frontAlt').textContent).toContain(',');

		await user.click(screen.getByRole('button', { name: 'Simpan' }));
		const dialog = screen.getByRole('dialog', { name: 'Simpan setup' });
		await user.type(within(dialog).getByLabelText('Nama setup'), 'Uji');
		await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));

		expect(await screen.findByText('Setup "Uji" berhasil disimpan.')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Bagikan' }));
		const shareDialog = screen.getByRole('dialog', { name: 'Bagikan setup' });
		const link = within(shareDialog).getByLabelText('Tautan berbagi').value;
		expect(new URL(link).searchParams.get('lang')).toBe('id');
	});

	test('preserves comma input when switching to English', async () => {
		const user = userEvent.setup();
		render(CalculatorPage);
		await user.type(screen.getByLabelText(/Berat total/), '75,5');

		await activateLocale('en');
		await waitFor(() => {
			expect(screen.getByLabelText(/Total weight/)).toHaveValue('75,5');
		});
		expect(screen.getByLabelText(/Total weight/)).toHaveAttribute('type', 'text');
	});

	test('changes an existing validation message when the language changes', async () => {
		const user = userEvent.setup();
		render(CalculatorPage);
		await fillCalculator(user, '999');
		await user.click(screen.getByRole('button', { name: 'Hitung' }));

		expect(document.getElementById('err-totalWeight')).toHaveTextContent(
			'Berat total harus antara 35 dan 160.'
		);

		await activateLocale('en');
		await waitFor(() => {
			expect(document.getElementById('err-totalWeight')).toHaveTextContent(
				'Total weight must be between 35 and 160.'
			);
		});
	});
});
