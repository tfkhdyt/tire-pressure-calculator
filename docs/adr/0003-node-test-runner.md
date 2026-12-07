Superseded by [ADR 0006](./0006-sveltekit-static-site.md).

# Unit tests use Node's built-in runner and a classic script

Preset rules now live in `assets/scripts/presets.js`, a classic script that attaches `PresetLogic` to `window`, and `presets.test.js` tests them with `node --test` and no new dependency. The page loads `index.html` directly from disk, so an ES module export would break `file://` use, and Vitest with jsdom would add a dependency and a lockfile change for logic that does not need a DOM.

The rejected alternative was extracting functions from the inline HTML text with regular expressions. That would keep the page untouched but makes the tests brittle against harmless edits to markup and formatting. The consequence is a second published file and a test file that `.assetsignore` keeps out of the deploy bundle. See `README.md` for the test command.
