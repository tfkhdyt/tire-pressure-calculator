import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/svelte';
import { resetLocaleForTests } from '#lib/i18n/locale.svelte.js';

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	window.localStorage.clear();
	document.documentElement.removeAttribute('data-theme');
	resetLocaleForTests();
});

if (typeof window.matchMedia !== 'function') {
	window.matchMedia = (query) => ({
		matches: false,
		media: query,
		onchange: null,
		addEventListener() {},
		removeEventListener() {},
		addListener() {},
		removeListener() {},
		dispatchEvent() {
			return false;
		}
	});
}

if (typeof HTMLDialogElement !== 'undefined') {
	HTMLDialogElement.prototype.showModal = function () {
		if (this.open) return;
		this.open = true;
	};

	HTMLDialogElement.prototype.close = function () {
		if (!this.open) return;
		this.open = false;
		this.dispatchEvent(new Event('close'));
	};
}
