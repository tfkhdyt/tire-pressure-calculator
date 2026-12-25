import { defineConfig } from 'vite';
import { withPwa } from '@vite-pwa/sveltekit';
import adapter from '@sveltejs/adapter-static';

export default defineConfig({
	plugins: [
		withPwa(
			{
				adapter: adapter({
					pages: 'build',
					assets: 'build',
					fallback: undefined,
					precompress: false,
					strict: true
				}),
				prerender: {
					entries: ['*']
				}
			},
			{
				strategies: 'buildSW',
				buildSW: {
					swSrc: 'src/sw.js',
					globPatterns: [
						'client/**/*.{js,css,ico,png,svg,webp,webmanifest,woff2}',
						'prerendered/**/*.{html,json}'
					]
				},
				injectRegister: false,
				manifest: false,
				devOptions: {
					enabled: false
				}
			}
		)
	]
});
