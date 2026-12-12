import { describe, expect, test } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import MethodologyContent from '#lib/components/MethodologyContent.svelte';
import PrivacyContent from '#lib/components/PrivacyContent.svelte';
import { activateLocale, ensureLocaleResources } from '#lib/i18n/locale.svelte.js';

describe('localized articles', () => {
	test('methodology switches language without changing its anchors or formulas', async () => {
		await activateLocale('en', 'methodology');
		render(MethodologyContent);

		expect(screen.getByRole('heading', { name: 'Why use this calculator' })).toBeInTheDocument();
		expect(document.getElementById('algorithm')).toBeInTheDocument();
		expect(screen.getByText(/base psi = 30.0/)).toBeInTheDocument();
		expect(document.querySelectorAll('#contents-heading + ul > li')).toHaveLength(7);
		expect(document.querySelectorAll('#why tbody tr')).toHaveLength(4);
		expect(document.querySelectorAll('#sources li a')).toHaveLength(5);
		expect(screen.getByText(/What pressure fits the load/)).toBeInTheDocument();

		await activateLocale('id', 'methodology');
		await waitFor(() => {
			expect(screen.getByRole('heading', { name: 'Alasan menggunakan kalkulator ini' })).toBeInTheDocument();
		});
		expect(document.getElementById('algorithm')).toBeInTheDocument();
		expect(screen.getByText(/base psi = 30.0/)).toBeInTheDocument();
		expect(screen.getAllByText(/40,8/).length).toBeGreaterThan(0);
		expect(document.querySelectorAll('#contents-heading + ul > li')).toHaveLength(7);
		expect(document.querySelectorAll('#why tbody tr')).toHaveLength(4);
		expect(document.querySelectorAll('#sources li a')).toHaveLength(5);
	});

	test('privacy includes the Indonesian language-storage policy', async () => {
		await activateLocale('id');
		await ensureLocaleResources('en', 'privacy');
		render(PrivacyContent);

		expect(screen.getByRole('heading', { name: 'Pilihan bahasa' })).toBeInTheDocument();
		expect(screen.getByText('Tanggal berlaku: 11 Desember 2026.')).toBeInTheDocument();
		expect(screen.getByText(/kunci 'lang'/)).toBeInTheDocument();
		expect(screen.getByText(/Override ini tidak mengganti/)).toBeInTheDocument();
		expect(screen.getByText(/seluruh query string, termasuk nama setup/)).toBeInTheDocument();
		expect(document.querySelectorAll('#not-collected li')).toHaveLength(6);
		expect(document.querySelectorAll('#contact li')).toHaveLength(3);
		expect(screen.getByRole('link', { name: 'taufik@hidayat.dev' })).toHaveAttribute(
			'href',
			'mailto:taufik@hidayat.dev'
		);
	});
});
