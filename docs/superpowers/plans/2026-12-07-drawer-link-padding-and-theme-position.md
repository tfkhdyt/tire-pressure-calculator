# Drawer Link Padding and Theme Position Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove horizontal padding from drawer navigation links and put the calculator drawer theme selector flush at the bottom.

**Architecture:** CSS-only change in the three page stylesheets. The drawer CSS is duplicated per page, so the link padding rule changes in all three files. The theme block height bug exists only on the calculator page, where `.theme-control` sets a 150px flex basis for the desktop header; a `.drawer-theme` override restores content sizing while keeping `margin-top: auto`. Tests extend the existing regex-based CSS checks in `assets.test.js`.

**Tech Stack:** Plain CSS, Node.js built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-07-drawer-nav-padding-and-theme-position-design.md`

## Global Constraints

- The drawer CSS lives in three files: `assets/styles/index.css`, `assets/styles/methodology.css`, and `assets/styles/privacy.css`.
- Links must keep `min-height: 44px` and full drawer width.
- The theme block must keep `margin-top: auto` so it stays pinned to the bottom.
- No inline `<style>` blocks and no changes to HTML or JavaScript.

## Review Focus

- Short viewport where drawer content overflows: the drawer must still scroll; pin with a CSS assertion that `.nav-drawer` keeps `overflow-y: auto`.
- Methodology and privacy pages: they must not gain a fixed theme block height; pin with assertions that their `.drawer-theme` rules contain no `flex:` declaration.
- Tap targets after padding removal: links must keep 44px height; pin with a `min-height` assertion in the link test.
- Hover highlight after padding removal: it spans the full drawer width because links remain full-width flex items; pin by checking `.drawer-nav a` keeps `display: flex` and has no horizontal padding.
- Desktop widths: drawer stays hidden above 880px; no CSS in this plan changes that rule, so no test is added.

---

### Task 1: Drawer link padding and theme block sizing

**Files:**
- Modify: `assets/styles/index.css` (`.drawer-nav a` rule near line 890, `.drawer-theme` rule near line 906)
- Modify: `assets/styles/methodology.css` (`.drawer-nav a` rule near line 482, `.drawer-theme` rule near line 498)
- Modify: `assets/styles/privacy.css` (`.drawer-nav a` rule near line 381, `.drawer-theme` rule near line 397)
- Test: `assets.test.js`

**Interfaces:**
- Consumes: `read(page)` helper from `assets.test.js`, which returns the text of a page or stylesheet by filename.
- Produces: no new runtime interface; CSS declarations are the only product change.

- [ ] **Step 1: Write the failing tests**

Append to `assets.test.js`:

```js
const DRAWER_STYLESHEETS = [
  "assets/styles/index.css",
  "assets/styles/methodology.css",
  "assets/styles/privacy.css"
];

test("drawer links have no horizontal padding and keep a 44px target", function () {
  DRAWER_STYLESHEETS.forEach(function (file) {
    const css = read(file);
    const rule = css.match(/\.drawer-nav a\s*\{([^}]*)\}/);
    assert.ok(rule, file + " has a drawer link rule");
    assert.match(rule[1], /display:\s*flex\s*;/, file + " keeps full-width flex links");
    assert.match(rule[1], /min-height:\s*44px\s*;/, file + " keeps the 44px click target");
    assert.match(rule[1], /padding:\s*10px 0\s*;/, file + " removes horizontal padding");
  });
});

test("drawer theme block is content-sized and pinned to the bottom", function () {
  const indexCss = read("assets/styles/index.css");
  const rule = indexCss.match(/\.drawer-theme\s*\{([^}]*)\}/);
  assert.ok(rule, "index.css has a drawer theme rule");
  assert.match(rule[1], /flex:\s*0 0 auto\s*;/, "the theme block must not inherit a 150px height");
  assert.match(rule[1], /margin-top:\s*auto\s*;/, "the theme block stays at the bottom");

  ["methodology", "privacy"].forEach(function (page) {
    const css = read("assets/styles/" + page + ".css");
    const otherRule = css.match(/\.drawer-theme\s*\{([^}]*)\}/);
    assert.ok(otherRule, page + ".css has a drawer theme rule");
    assert.doesNotMatch(otherRule[1], /\bflex\s*:/, page + " must not get a fixed theme height");
  });
});

test("the drawer still scrolls when content is taller than the viewport", function () {
  const rule = read("assets/styles/index.css").match(/\.nav-drawer\s*\{([^}]*)\}/);
  assert.ok(rule, "index.css has a drawer rule");
  assert.match(rule[1], /overflow-y:\s*auto\s*;/, "the drawer must scroll on short viewports");
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL on the first two new tests. `drawer links have no horizontal padding and keep a 44px target` fails because the rule has `padding: 10px 12px`. `drawer theme block is content-sized and pinned to the bottom` fails because `.drawer-theme` has no `flex` declaration. `the drawer still scrolls when content is taller than the viewport` passes on the current CSS and acts as a guard for existing behavior.

- [ ] **Step 3: Change the CSS**

In each of the three stylesheets, change the `.drawer-nav a` declaration `padding: 10px 12px;` to `padding: 10px 0;`. Do not change any other `padding: 10px 12px;` declarations in those files, since those belong to other components.

In `assets/styles/index.css` only, add `flex: 0 0 auto;` to the `.drawer-theme` rule, after `gap: 4px;`. Keep `margin-top: auto;` and all other declarations as they are. Do not add this declaration to the other two stylesheets.

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: PASS, with no failures in any test file.

- [ ] **Step 5: Commit**

```bash
git add assets/styles/index.css assets/styles/methodology.css assets/styles/privacy.css assets.test.js
git commit -m "fix: align drawer links and pin the drawer theme selector to the bottom"
```
