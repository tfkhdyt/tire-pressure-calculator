# SvelteKit with static prerender replaces the no-build app

Status: Accepted. This decision supersedes ADR 0003, ADR 0004, and ADR 0005. The TypeScript rejection is superseded by [ADR 0008](./0008-typescript-source.md).

The site is now a SvelteKit 3 app with Svelte 5 runes, and every route is prerendered by `@sveltejs/adapter-static`. The code is JavaScript with JSDoc annotations, not TypeScript. The calculator page is built from components, and the arithmetic, field metadata, preset store, theme helper, and share link live in plain modules under `src/lib/`. The build writes to `build/`. Cloudflare Workers serves that directory as static assets, so there is still no server runtime for user data.

The calculator was 669 lines of imperative DOM code. Form state, validation, result rendering, the share link, and the preset card each reached into the same set of element IDs. Svelte state removes that glue. The move also gives the project a normal Vite development server, a standard test runner, and a build step for the service worker.

## Considered options

- Keep the plain HTML and classic scripts. Rejected because the DOM glue was the main source of coupling, and the test suite had to match HTML text with regular expressions.
- Use SvelteKit with SSR on Cloudflare. Rejected because the site has no server-side work. Static prerender keeps the privacy claim, the hosting cost, and the failure modes the same.
- Use TypeScript. Rejected by the project owner. JSDoc keeps editor help and a readable contract without a type check step. Superseded by [ADR 0008](./0008-typescript-source.md).
- Keep the hand-maintained service worker precache list. Rejected because SvelteKit output uses hashed file names. `@vite-pwa/sveltekit` injects the list at build time and keeps the stale-while-revalidate fetch handler.
- Keep the mobile navigation drawer. Replaced by a footer navigation on narrow screens, so the page links and the theme control need no dialog, backdrop, or focus trap.

## Consequences

- A development server or an HTTP host is needed. The site no longer opens from `file://`.
- The canonical page paths are `/`, `/calculator`, `/methodology`, and `/privacy`. Cloudflare sends `/index.html`, `/calculator.html`, `/methodology.html`, and `/privacy.html` to those paths with a 307, and the query string is kept. Share links and old links continue to work.
- `pnpm test` runs Vitest with jsdom and Testing Library. `pnpm test:build` checks the three prerendered pages, the manifest, the icons, the service worker entries, and every local link in `build/`.
- The service worker precache list is generated. `src/sw.js` only holds the cache name, the navigation map, and the fetch strategy.
- Icons come from `@lucide/svelte`. The inline SVG sprite and the old icon test are gone.
- The styles are split into a shared `base.css` and one stylesheet per page. The shared header, footer, cards, notices, and theme control live in `base.css`.
- `README.md`, `GLOSSARY.md`, the CI workflow, and `wrangler.jsonc` now describe the SvelteKit build. `.assetsignore` is removed because only `build/` is uploaded.
