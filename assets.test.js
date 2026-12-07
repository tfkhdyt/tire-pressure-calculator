const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const PAGES = ["index.html", "methodology.html", "privacy.html"];
const EXPECTED_SCRIPTS = {
  "index.html": ["theme.js", "presets.js", "calculator-logic.js", "calculator.js"],
  "methodology.html": ["theme.js"],
  "privacy.html": ["theme.js"]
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
