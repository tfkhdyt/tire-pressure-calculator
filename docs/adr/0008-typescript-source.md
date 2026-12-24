# TypeScript source with TypeScript 7

Status: Accepted. This decision supersedes the TypeScript rejection in [ADR 0006](./0006-sveltekit-static-site.md).

The application source under `src/` and the test suite under `tests/` are TypeScript. Svelte component scripts use `<script lang="ts">`, and `jsconfig.json` is replaced by `tsconfig.json`. The config extends SvelteKit's `$app/tsconfig`, keeps `strict: true`, and registers `@sveltejs/ts-content-mapper` under `contentMappers`. The checker is `svelte-check` with TypeScript 7.1, and `pnpm check` runs it. The CI workflow runs `pnpm check` before `pnpm test` and `pnpm build`.

`src/sw.js` and `scripts/check-build.mjs` stay JavaScript because they run in the service worker and directly under Node. The Node engine range stays at `>=22.17` so the build check does not rely on Node type stripping.

## Considered options

- Keep JavaScript with JSDoc annotations. Rejected because the project owner asked to migrate to TypeScript 7.
- Convert only the Svelte components and leave the modules and tests in JavaScript. Rejected because mixed source would leave most of the calculator and test suite unchecked.
- Convert `src/sw.js` and `scripts/check-build.mjs` too. Rejected because they target service worker and direct Node execution, not the browser bundle.
- Wait for stable Svelte support for TypeScript 7. Rejected because the project owner asked for the latest TypeScript 7 now. `svelte-check` 4.8.2 supports it experimentally with `@sveltejs/ts-content-mapper`.
- Add extra strictness flags such as `noUncheckedIndexedAccess`. Rejected to keep the migration focused on TypeScript 7's default strict checks and to avoid changing runtime behavior.

## Consequences

- Type checking depends on the experimental TypeScript 7 path in `svelte-check` and `@sveltejs/ts-content-mapper`. A future Svelte or TypeScript release can change its diagnostics.
- The tests and the calculator source share the type system, so changes to exported types surface in both.
- `@types/node` is a development dependency for the Node APIs used by the tests.
- The project now has a separate `pnpm check` step in addition to `pnpm test`, `pnpm build`, and `pnpm test:build`.
