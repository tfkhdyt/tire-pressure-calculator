import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';

export default defineConfig({
	plugins: [svelte({ configFile: false }), svelteTesting()],
	resolve: {
		conditions: ['browser'],
		alias: {
			'$app/state': new URL('./tests/mocks/app-state.ts', import.meta.url).pathname
		}
	},
	test: {
		environment: 'jsdom',
		include: ['tests/**/*.test.ts'],
		setupFiles: ['tests/setup.ts'],
		restoreMocks: true
	}
});
