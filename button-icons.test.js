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
