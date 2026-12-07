# Button Icons Beside Labels Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put a visible line icon before the label on each of the eight action buttons in `index.html`, without changing the labels or behavior.

**Architecture:** Add one hidden inline SVG symbol sprite near the top of `index.html` and reference each symbol with `<use>` inside its button. Add three small CSS rules to `assets/styles/index.css` so the icon and label sit on one centered row, and the icon follows the button text color.

**Tech Stack:** Static HTML, CSS, inline SVG, Node `node:test` file assertions.

**Spec:** `docs/superpowers/specs/2026-12-07-button-icons-design.md`

## Global Constraints

- The eight button labels must not change: Calculate, Clear All, Copy Result, Copy Share Link, Save preset, Load preset, Rename preset, Delete preset.
- Icons are decoration. Each icon SVG must have `aria-hidden="true"` and `focusable="false"`. The text stays the accessible name.
- Icons must use `currentColor` so dark theme, hover, focus, and disabled states follow the text.
- No new file, network request, or service worker cache entry. The sprite stays inline in `index.html`.
- No inline `<style>` or inline script blocks. CSS goes in `assets/styles/index.css`.
- Buttons keep a 44px minimum height, full width below 561px, and auto width at 561px and above.

## Workspace Note

The worktree already has unrelated uncommitted edits in `GLOSSARY.md`, `assets.test.js`, and the three stylesheets. Do not stage those edits. Task 1 touches only `index.html` and a new test file. Task 2 must stage only its own `index.css` hunks with `git add -p`.

## Review Focus

- **Dark theme:** the icon must take the light button text color, not stay black. The `stroke="currentColor"` assertion in Task 1 pins the source; Task 2 keeps the icon rule free of a fixed color.
- **Disabled buttons:** the icon must fade with the muted label. Task 2 asserts the icon rule sets no color of its own.
- **Narrow phones:** the icon must not squeeze or overflow the label. Task 2 keeps the 100% button width and a fixed 20px icon box; the visual check covers overlap.
- **Screen readers:** the icon must not add an image name or a second label. Task 1 asserts `aria-hidden` and `focusable` on every icon.
- **Offline use:** the sprite must resolve from the service worker cache and the local file system. Task 1 asserts the sprite is inline and no icon points at an external file.

---

### Task 1: Inline sprite and icon markup

**Files:**
- Modify: `index.html`
- Create: `button-icons.test.js`
- Test: `button-icons.test.js`

**Interfaces:**
- Consumes: the eight existing button ids `calculateBtn`, `resetBtn`, `copyResultBtn`, `copyLinkBtn`, `savePresetBtn`, `loadPresetBtn`, `renamePresetBtn`, `deletePresetBtn`.
- Produces: template symbols `#icon-calculate`, `#icon-clear`, `#icon-copy-result`, `#icon-copy-link`, `#icon-save`, `#icon-load`, `#icon-rename`, `#icon-delete`; CSS hook class `btn-icon`; sprite class `icon-sprite`.

- [ ] **Step 1: Write the failing markup test**

Create `button-icons.test.js`:

```js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

const BUTTON_ICONS = {
  calculateBtn: "icon-calculate",
  resetBtn: "icon-clear",
  copyResultBtn: "icon-copy-result",
  copyLinkBtn: "icon-copy-link",
  savePresetBtn: "icon-save",
  loadPresetBtn: "icon-load",
  renamePresetBtn: "icon-rename",
  deletePresetBtn: "icon-delete"
};

const LABELS = {
  calculateBtn: "Calculate",
  resetBtn: "Clear All",
  copyResultBtn: "Copy Result",
  copyLinkBtn: "Copy Share Link",
  savePresetBtn: "Save preset",
  loadPresetBtn: "Load preset",
  renamePresetBtn: "Rename preset",
  deletePresetBtn: "Delete preset"
};

function buttonContent(id) {
  const pattern = new RegExp('<button[^>]*id="' + id + '"[^>]*>([\\s\\S]*?)</button>');
  const match = html.match(pattern);
  assert.ok(match, id + " exists");
  return match[1];
}

test("index.html defines one inline symbol for each button icon", function () {
  assert.match(html, /<svg[^>]*class="icon-sprite"[^>]*aria-hidden="true"/);
  Object.values(BUTTON_ICONS).forEach(function (icon) {
    assert.match(html, new RegExp('<symbol[^>]*id="' + icon + '"'), icon + " symbol exists");
  });
});

test("each action button shows its icon before the label", function () {
  Object.keys(BUTTON_ICONS).forEach(function (id) {
    const content = buttonContent(id);
    const iconIndex = content.indexOf('href="#' + BUTTON_ICONS[id] + '"');
    const labelIndex = content.indexOf(LABELS[id]);
    assert.ok(iconIndex !== -1, id + " uses " + BUTTON_ICONS[id]);
    assert.ok(labelIndex !== -1, id + " keeps the label " + LABELS[id]);
    assert.ok(iconIndex < labelIndex, id + " puts the icon before the label");
  });
});

test("button icons are hidden from assistive technology and not focusable", function () {
  Object.keys(BUTTON_ICONS).forEach(function (id) {
    const svg = buttonContent(id).match(/<svg[^>]*class="btn-icon"[^>]*>/);
    assert.ok(svg, id + " has a btn-icon svg");
    assert.match(svg[0], /aria-hidden="true"/);
    assert.match(svg[0], /focusable="false"/);
  });
});

test("the sprite is inline and uses currentColor", function () {
  assert.doesNotMatch(html, /<use[^>]*href="[^#][^"]*"/,
    "icons must not fetch an external sprite");
  const sprite = html.match(/<svg[^>]*class="icon-sprite"[\s\S]*?<\/svg>/);
  assert.ok(sprite, "the sprite block exists");
  assert.match(sprite[0], /stroke="currentColor"/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test button-icons.test.js`
Expected: FAIL. The first test cannot find `class="icon-sprite"`.

- [ ] **Step 3: Add the hidden sprite to `index.html`**

Insert this block directly after the `<a class="skip-link" ...>` line and before `<div class="container">`:

```html
  <svg class="icon-sprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <symbol id="icon-calculate" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <rect x="5" y="3" width="14" height="18" rx="2"></rect>
      <path d="M8 7h8"></path>
      <path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8"></path>
    </symbol>
    <symbol id="icon-clear" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"></path>
      <path d="M22 21H7"></path>
    </symbol>
    <symbol id="icon-copy-result" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <rect x="8" y="2" width="8" height="4" rx="1"></rect>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
      <path d="m9 14 2 2 4-4"></path>
    </symbol>
    <symbol id="icon-copy-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 13a5 5 0 0 0 7.1.4l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"></path>
      <path d="M14 11a5 5 0 0 0-7.1-.4l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"></path>
    </symbol>
    <symbol id="icon-save" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"></path>
      <path d="M17 21v-8H7v8"></path>
      <path d="M7 3v5h8"></path>
    </symbol>
    <symbol id="icon-load" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z"></path>
    </symbol>
    <symbol id="icon-rename" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>
      <path d="m15 5 4 4"></path>
    </symbol>
    <symbol id="icon-delete" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 6h18"></path>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <path d="M10 11v6M14 11v6"></path>
    </symbol>
  </svg>
```

- [ ] **Step 4: Add an icon to each action button**

Replace each button line with the matching line below:

```html
            <button type="submit" class="btn" id="calculateBtn"><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-calculate"></use></svg>Calculate</button>
            <button type="button" class="btn" id="resetBtn"><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-clear"></use></svg>Clear All</button>
```

```html
            <button type="button" class="btn" id="copyResultBtn" hidden disabled><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-copy-result"></use></svg>Copy Result</button>
            <button type="button" class="btn" id="copyLinkBtn" hidden disabled><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-copy-link"></use></svg>Copy Share Link</button>
```

```html
              <button type="button" class="btn" id="savePresetBtn" disabled><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-save"></use></svg>Save preset</button>
              <button type="button" class="btn" id="loadPresetBtn" disabled><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-load"></use></svg>Load preset</button>
              <button type="button" class="btn" id="renamePresetBtn" disabled><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-rename"></use></svg>Rename preset</button>
              <button type="button" class="btn" id="deletePresetBtn" disabled><svg class="btn-icon" aria-hidden="true" focusable="false"><use href="#icon-delete"></use></svg>Delete preset</button>
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `node --test button-icons.test.js`
Expected: PASS, 4 tests.

- [ ] **Step 6: Run the full suite**

Run: `npm test`
Expected: PASS. The new file runs with the existing tests.

- [ ] **Step 7: Commit**

```bash
git add index.html button-icons.test.js docs/superpowers/specs/2026-12-07-button-icons-design.md docs/superpowers/plans/2026-12-07-button-icons.md
git commit -m "feat: add icons to calculator action buttons"
```

Do not add `GLOSSARY.md`, `assets.test.js`, or any stylesheet in this commit.

---

### Task 2: Button row layout and icon styling

**Files:**
- Modify: `assets/styles/index.css`
- Test: `button-icons.test.js`

**Interfaces:**
- Consumes: `btn-icon` on each icon SVG and `icon-sprite` on the sprite from Task 1.
- Produces: `.icon-sprite`, `.btn-icon`, and updated `.btn` rules.

- [ ] **Step 1: Add the failing CSS test**

Append this code to `button-icons.test.js`:

```js
const css = fs.readFileSync(path.join(__dirname, "assets/styles/index.css"), "utf8");

function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(escaped + "\\s*\\{([^}]*)\\}"));
  assert.ok(match, selector + " rule exists");
  return match[1];
}

test("buttons lay the icon and label out as a centered row", function () {
  const base = rule(".btn");
  assert.match(base, /display:\s*inline-flex/);
  assert.match(base, /align-items:\s*center/);
  assert.match(base, /justify-content:\s*center/);
  assert.match(base, /gap:\s*8px/);
  assert.match(base, /width:\s*100%/);
  assert.match(base, /min-height:\s*44px/);
});

test("button icons keep a fixed 20px box and never shrink", function () {
  const icon = rule(".btn-icon");
  assert.match(icon, /width:\s*20px/);
  assert.match(icon, /height:\s*20px/);
  assert.match(icon, /flex:\s*0 0 auto/);
  assert.doesNotMatch(icon, /(^|;)\s*(color|stroke|fill)\s*:/);
});

test("the sprite block is out of flow and hidden", function () {
  const sprite = rule(".icon-sprite");
  assert.match(sprite, /position:\s*absolute/);
  assert.match(sprite, /width:\s*0/);
  assert.match(sprite, /height:\s*0/);
  assert.match(sprite, /overflow:\s*hidden/);
});

test("wide screens left-align the icon and label row", function () {
  const wide = css.slice(css.indexOf("@media (min-width: 561px)"));
  const btn = wide.match(/\.btn\s*\{([^}]*)\}/);
  assert.ok(btn, "the wide-screen button rule exists");
  assert.match(btn[1], /justify-content:\s*flex-start/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test button-icons.test.js`
Expected: FAIL with `.btn rule exists` or a missing `display: inline-flex` match.

- [ ] **Step 3: Add the sprite and icon rules**

In `assets/styles/index.css`, insert before the `.btn` rule:

```css
.icon-sprite {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
```

Add these declarations inside the existing `.btn` rule, next to the other layout declarations:

```css
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
```

Add after the closing brace of `.btn`:

```css
.btn-icon {
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
}
```

- [ ] **Step 4: Left-align the row on wide screens**

Inside the existing `@media (min-width: 561px)` block, add this declaration to the `.btn` rule:

```css
    justify-content: flex-start;
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `node --test button-icons.test.js`
Expected: PASS, 8 tests.

- [ ] **Step 6: Run the full suite**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Check the rendered result**

Open `index.html` in a browser at a narrow width (about 320px) and a wide width (above 881px). Confirm:

- Each icon sits before its label with an even 8px gap.
- No icon or label overflows the button.
- Light theme, dark theme, hover, and keyboard focus keep the icon the same color as the text.
- Disabled preset buttons show muted icons and text.
- The hidden copy buttons stay hidden.

- [ ] **Step 8: Commit only the icon CSS hunks**

```bash
git add -p assets/styles/index.css
git commit -m "style: lay out button icons beside labels"
```

At the `git add -p` prompt, stage only the hunks that add `.icon-sprite`, `.btn-icon`, and the `.btn` flex declarations. Answer `n` for every other hunk so the existing unrelated stylesheet edits stay uncommitted.
