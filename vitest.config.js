import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
	plugins: [svelte({ configFile: false }), svelteTesting()],
	resolve: {
		conditions: ['browser'],
		alias: {
			'$app/navigation': fileURLToPath(new URL('./tests/mocks/app-navigation.js', import.meta.url)),
			'$app/state': fileURLToPath(new URL('./tests/mocks/app-state.js', import.meta.url))
		}
	},
	test: {
		environment: 'jsdom',
		include: ['tests/**/*.test.js'],
		setupFiles: ['tests/setup.js'],
		restoreMocks: true
	}
});
