Superseded by [ADR 0006](./0006-sveltekit-static-site.md).

# Page assets live in standalone files with unit tests

Inline JavaScript and CSS now live in standalone files under `assets/scripts/` and `assets/styles/`. `theme.js` runs in the head of all three pages so the saved theme is applied before the page paints. `calculator-logic.js` and `presets.js` are classic scripts that attach `CalculatorLogic` and `PresetLogic` to `window`. `calculator.js` is the form glue and loads after the DOM and the other scripts. Each page links one stylesheet from `assets/styles/`. The pages use plain `script` and `link` tags, and `node --test` covers the logic files, the theme bootstrap, and the asset links through a stubbed `window` and file reads.

ADR 0003 already chose classic scripts over ES modules because the pages open directly from disk. That reasoning applies to every script here. An ES module export would fail under `file://`, and a DOM test library would add a dependency for logic that does not need a rendered page. One stylesheet per page keeps each page's cascade exactly as it was. A shared base stylesheet would require a careful review of override order across three pages for no behavior change.

## Considered options

- Keep the scripts and styles inline and extract code from HTML text during tests. Rejected because tests would break on harmless markup edits, as ADR 0003 records.
- Keep the arithmetic in the form glue and test the page with jsdom. Rejected because it adds a dependency and couples the tests to the DOM.
- Use ES modules with `type="module"`. Rejected because `file://` pages cannot load them, which would break the documented quick start.
- Split the CSS into a shared base file plus page overrides. Rejected for this move because the three pages have different rule sets and cascade order. The current extraction keeps every declaration in place.

## Consequences

- Four scripts and three stylesheets are published with the site. `.assetsignore` keeps all test files out of the upload.
- The arithmetic and formatting have one home. `methodology.html` and `calculator.test.js` must stay in step with `assets/scripts/calculator-logic.js`.
- `assets.test.js` checks that no page has inline code left and that every asset link resolves.
- `theme.js` reads `window.document` as well as the other `window` globals so a test can supply a minimal stub.
