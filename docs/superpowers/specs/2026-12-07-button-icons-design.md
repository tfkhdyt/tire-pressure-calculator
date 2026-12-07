# Button icons beside labels

## Intent

Add a visible symbol before the label on the eight action buttons in `index.html`, so a person can scan the actions faster. Keep every word.

## Goals

- Each action button shows one 20px line icon before its label.
- Icons take the button text color, so theme, hover, focus, and disabled states match.
- No new network request and no new service worker cache entry.

## Non-goals

- Change button labels, order, behavior, or layout.
- Add icons to navigation links, the menu toggle, the drawer close button, or the help buttons.
- Change `methodology.html` or `privacy.html`.

## Constraints

- Static HTML, no build step, no icon dependency.
- `assets.test.js` rejects inline `<style>` and inline script blocks. Symbols must be markup and CSS must live in `index.css`.
- `sw.js` precaches a fixed list. Avoid a new fetched asset.
- Buttons keep the 44px minimum height, full width on narrow screens, and auto width on wide screens.

## Approaches

1. Inline symbol sprite in `index.html`, referenced with `<use>` in each button. Chosen. One definition, no request, works offline.
2. Separate `assets/icons.svg` sprite. Cleaner HTML, but needs a `sw.js` precache entry and a cache version bump.
3. A full inline SVG inside every button. Easiest to read at each button, but repeats path data eight times and drifts over time.

## Decided how

- Add one hidden `<svg class="icon-sprite" aria-hidden="true" focusable="false">` near the start of `body` in `index.html`. It holds eight `<symbol>` entries with `viewBox="0 0 24 24"`, no fill, `stroke="currentColor"`, `stroke-width="1.75"`, and round caps and joins.
- Icons: Calculate (calculator), Clear All (eraser), Copy Result (clipboard), Copy Share Link (link), Save preset (floppy disk), Load preset (folder), Rename preset (pencil), Delete preset (trash).
- Each button starts with `<svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-name"></use></svg>` before its text. The icon is decoration, so the text stays the accessible name.
- CSS: `.icon-sprite` is positioned out of flow at zero size with hidden overflow. `.btn` becomes an inline flex row with centered items and an 8px gap. `.btn-icon` is a fixed 20px square that does not shrink. In the wide-screen rule where `.btn` becomes auto width, alignment moves to the start.

## Left to the builder

- Choose the final path data for each symbol.
- Confirm the sprite still resolves when the page is opened from the local file system and from the service worker cache.

## Verification

- Run `npm test`.
- Check hover, keyboard focus, disabled, and dark theme.
- Check narrow and wide layouts for overlap or horizontal overflow.
