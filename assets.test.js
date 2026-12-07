const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const PAGES = ["index.html", "methodology.html", "privacy.html"];
const EXPECTED_SCRIPTS = {
  "index.html": ["theme.js", "presets.js", "calculator-logic.js", "navigation.js", "calculator.js", "pwa.js"],
  "methodology.html": ["theme.js", "navigation.js", "pwa.js"],
  "privacy.html": ["theme.js", "navigation.js", "pwa.js"]
};

function read(page) {
  return fs.readFileSync(path.join(__dirname, page), "utf8");
}

function scriptSources(html) {
  return Array.from(html.matchAll(/<script src="([^"]+)"><\/script>/g), function (m) {
    return m[1];
  });
}

function stylesheetPaths(html) {
  return Array.from(html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g), function (m) {
    return m[1];
  });
}

test("pages have no inline script or style blocks", function () {
  PAGES.forEach(function (page) {
    const html = read(page);
    const scripts = Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g));
    scripts.forEach(function (match) {
      assert.equal(match[1].trim(), "", page + " has inline script code");
    });
    assert.equal(html.includes("<style"), false, page + " has inline CSS");
  });
});

test("each page links only to asset files that exist", function () {
  PAGES.forEach(function (page) {
    const html = read(page);
    const refs = scriptSources(html).concat(stylesheetPaths(html));

    assert.ok(refs.length > 0, page + " has no asset links");
    refs.forEach(function (ref) {
      assert.equal(fs.existsSync(path.join(__dirname, ref)), true, page + " links to missing " + ref);
    });
  });
});

test("script tags use the shared script directory in the right order", function () {
  PAGES.forEach(function (page) {
    const expected = EXPECTED_SCRIPTS[page].map(function (file) {
      return "assets/scripts/" + file;
    });
    assert.deepEqual(scriptSources(read(page)), expected, page);
  });
});

test("each page uses its own stylesheet from the styles directory", function () {
  PAGES.forEach(function (page) {
    const expected = "assets/styles/" + page.replace(/\.html$/, ".css");
    assert.deepEqual(stylesheetPaths(read(page)), [expected], page);
    assert.ok(read(expected).length > 0, expected + " is empty");
  });
});

test("preset controls remain associated with the calculator form", function () {
  const card = read("index.html").match(/<details class="card preset-card">[\s\S]*?<\/details>/);
  assert.ok(card, "index.html has a preset card");
  assert.match(card[0], /<input type="text" id="presetName"[^>]*form="calc-form"/,
    "the preset name must still be reset by Clear All");
  assert.match(card[0], /<select id="presetSelect"[^>]*form="calc-form"/,
    "the preset selection must still be reset by Clear All");
});

test("the presets card sits below the recommended pressure card in the results column", function () {
  const html = read("index.html");
  const aside = html.match(/<aside class="results-panel">[\s\S]*?<\/aside>/);
  const form = html.match(/<form id="calc-form"[\s\S]*?<\/form>/);

  assert.ok(aside, "index.html has a results panel");
  assert.ok(form, "index.html has a calculator form");
  assert.match(aside[0], /Recommended pressure[\s\S]*<details class="card preset-card">/,
    "presets belongs below the recommended pressure card");
  assert.doesNotMatch(form[0], /class="card preset-card"/,
    "presets must not stay in the form column");
});

test("the presets card is a native collapsible section", function () {
  const card = read("index.html").match(/<details class="card preset-card">[\s\S]*?<\/details>/);
  assert.ok(card, "index.html has a preset details card");
  assert.match(card[0], /<summary><h2>Presets<\/h2><\/summary>/);
  assert.match(card[0], /id="presetSelect"/);
});

test("the presets header keeps the same size when opened", function () {
  const css = read("assets/styles/index.css");
  const openRule = css.match(/\.preset-card\[open\] > summary\s*\{([^}]*)\}/);

  if (openRule) {
    const boxProperties = /\b(margin|margin-bottom|padding|padding-bottom|border|border-bottom|height|min-height)\b/;
    assert.equal(boxProperties.test(openRule[1]), false,
      "opening the presets card must not resize its header");
  }

  assert.match(css, /\.preset-card > \.preset-card-body\s*\{[^}]*border-top:/,
    "the divider belongs to the body so the header size stays the same");
  assert.match(css, /\.preset-card > summary\s*\{[^}]*user-select:\s*none/,
    "clicking the header must not select its text");
});

test("the presets chevron flips without changing position", function () {
  const css = read("assets/styles/index.css");
  const base = css.match(/\.preset-card > summary::before\s*\{([^}]*)\}/);
  const open = css.match(/\.preset-card\[open\] > summary::before\s*\{([^}]*)\}/);

  assert.ok(base && open, "the chevron has a base rule and an open rule");
  assert.match(base[1], /mask:\s*url\("data:image\/svg\+xml,/, "the chevron is a centered image");
  assert.match(base[1], /center \/ contain no-repeat/, "the chevron image is centered in its box");
  assert.match(open[1], /transform:\s*rotate\(180deg\)/, "the open chevron flips by 180 degrees");
  assert.doesNotMatch(open[1], /\b(top|left|margin|padding|transform-origin)\s*:/,
    "flipping the chevron must not shift it");
});

test("the presets heading starts at the card top like other card headings", function () {
  const summary = read("assets/styles/index.css").match(/\.preset-card > summary\s*\{([^}]*)\}/);
  assert.ok(summary, "the presets summary has a rule");
  assert.match(summary[1], /align-items:\s*flex-start/,
    "the heading must not be centered in the summary row");
  assert.match(summary[1], /min-height:\s*44px/,
    "the summary must keep a 44px click target");
});

test("the presets divider sits directly under the summary", function () {
  const body = read("assets/styles/index.css").match(/\.preset-card > \.preset-card-body\s*\{([^}]*)\}/);
  assert.ok(body, "the presets body has a rule");
  assert.match(body[1], /margin-top:\s*0/, "there is no extra gap above the divider");
  assert.match(body[1], /padding-top:\s*8px/, "the divider keeps its spacing below");
});

test("the collapsed presets card drops its bottom padding", function () {
  const rule = read("assets/styles/index.css").match(/\.preset-card:not\(\[open\]\)\s*\{([^}]*)\}/);
  assert.ok(rule, "the collapsed presets card has a rule");
  assert.match(rule[1], /padding-bottom:\s*0/, "there is no dead space below the collapsed header");
});

test("the presets chevron points right when closed and down when open", function () {
  const css = read("assets/styles/index.css");
  const base = css.match(/\.preset-card > summary::before\s*\{([^}]*)\}/);
  const open = css.match(/\.preset-card\[open\] > summary::before\s*\{([^}]*)\}/);

  assert.ok(base && open, "the chevron has a base rule and an open rule");
  assert.match(base[1], /transform:\s*rotate\(90deg\)/, "the closed chevron points right");
  assert.match(open[1], /transform:\s*rotate\(180deg\)/, "the open chevron points down");
  assert.match(base[1], /margin-top:\s*7px/, "the chevron is centered on the heading text");
});
