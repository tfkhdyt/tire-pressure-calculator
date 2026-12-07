const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const PAGES = ["index.html", "methodology.html", "privacy.html"];
const SCRIPT = "assets/scripts/navigation.js";

function read(file) {
  return fs.readFileSync(path.join(__dirname, file), "utf8");
}

function scriptSource() {
  assert.equal(fs.existsSync(path.join(__dirname, SCRIPT)), true, SCRIPT + " is missing");
  return read(SCRIPT);
}

function linksIn(html, pattern) {
  const block = html.match(pattern);
  assert.ok(block, "navigation block is missing");
  return Array.from(block[0].matchAll(/href="([^"]+)"/g), function (match) {
    return match[1];
  });
}

function fakeApp(systemIsDark, savedTheme) {
  const elements = {};
  const documentListeners = {};

  const doc = {
    activeElement: null,
    body: null,
    documentElement: {
      attributes: {},
      setAttribute: function (name, value) { this.attributes[name] = value; }
    },
    addEventListener: function (type, handler) {
      (documentListeners[type] = documentListeners[type] || []).push(handler);
    },
    dispatch: function (type, event) {
      (documentListeners[type] || []).forEach(function (handler) { handler(event); });
    },
    getElementById: function (id) { return elements[id] || null; },
    querySelectorAll: function (selector) {
      if (selector === "[data-theme-control]") return elements.themeControls;
      return [];
    }
  };

  function makeElement(id) {
    const el = {
      id: id,
      hidden: id === "nav-drawer" || id === "nav-backdrop",
      value: "",
      attributes: {},
      classes: {},
      listeners: {},
      children: [],
      classList: {
        add: function (name) { el.classes[name] = true; },
        remove: function (name) { delete el.classes[name]; },
        contains: function (name) { return Boolean(el.classes[name]); }
      },
      addEventListener: function (type, handler) {
        (el.listeners[type] = el.listeners[type] || []).push(handler);
      },
      dispatch: function (type, event) {
        (el.listeners[type] || []).forEach(function (handler) {
          handler(event || { target: el });
        });
      },
      setAttribute: function (name, value) { el.attributes[name] = value; },
      getAttribute: function (name) { return el.attributes[name]; },
      focus: function () { doc.activeElement = el; },
      querySelectorAll: function () { return el.children; }
    };
    return el;
  }

  ["nav-toggle", "nav-close", "nav-drawer", "nav-backdrop", "desktop-theme", "drawer-theme"].forEach(function (id) {
    elements[id] = makeElement(id);
  });
  elements.themeControls = [elements["desktop-theme"], elements["drawer-theme"]];

  const firstLink = makeElement("first-link");
  const secondLink = makeElement("second-link");
  elements["nav-drawer"].children = [
    elements["nav-close"], firstLink, secondLink, elements["drawer-theme"]
  ];
  doc.body = makeElement("body");

  const store = {};
  if (savedTheme !== null && savedTheme !== undefined) store.theme = savedTheme;
  const win = {
    localStorage: {
      getItem: function (key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
      setItem: function (key, value) { store[key] = value; }
    },
    matchMedia: function () {
      return {
        matches: systemIsDark,
        addEventListener: function () {},
        addListener: function () {}
      };
    },
    document: doc
  };

  new Function("window", "document", scriptSource())(win, doc);
  return { elements: elements, doc: doc, store: store };
}

function keyEvent(key, shiftKey) {
  const event = { key: key, shiftKey: Boolean(shiftKey), defaultPrevented: false };
  event.preventDefault = function () { event.defaultPrevented = true; };
  return event;
}

test("each page has a menu button and a hidden drawer with a backdrop", function () {
  PAGES.forEach(function (page) {
    const html = read(page);
    assert.match(html, /<button[^>]*id="nav-toggle"[^>]*aria-controls="nav-drawer"[^>]*aria-expanded="false"/, page);
    assert.match(html, /<aside[^>]*id="nav-drawer"[^>]*\shidden/, page);
    assert.match(html, /<div[^>]*id="nav-backdrop"[^>]*\shidden/, page);
  });
});

test("drawer links mirror the header links on each page", function () {
  PAGES.forEach(function (page) {
    const html = read(page);
    const header = linksIn(html, /<nav class="header-nav"[\s\S]*?<\/nav>/);
    const drawer = linksIn(html, /<nav class="drawer-nav"[\s\S]*?<\/nav>/);
    assert.deepEqual(drawer, header, page);
  });
});

test("the drawer has a brand and a theme control with all three themes", function () {
  PAGES.forEach(function (page) {
    const drawer = read(page).match(/<aside class="nav-drawer"[\s\S]*?<\/aside>/);
    assert.ok(drawer, page + " has no drawer");
    assert.match(drawer[0], /Bicycle Tire Pressure Calculator/, page);
    assert.match(drawer[0], /<select id="drawer-theme" data-theme-control>[\s\S]*?value="system"[\s\S]*?value="light"[\s\S]*?value="dark"/, page);
  });
});

test("clicking the menu button opens the drawer and focuses the close button", function () {
  const app = fakeApp(false, "system");
  app.elements["nav-toggle"].dispatch("click");

  assert.equal(app.elements["nav-drawer"].hidden, false);
  assert.equal(app.elements["nav-backdrop"].hidden, false);
  assert.equal(app.doc.body.classList.contains("drawer-open"), true);
  assert.equal(app.elements["nav-toggle"].getAttribute("aria-expanded"), "true");
  assert.equal(app.doc.activeElement, app.elements["nav-close"]);
});

test("the backdrop closes the drawer and restores focus to the menu button", function () {
  const app = fakeApp(false, "system");
  app.elements["nav-toggle"].dispatch("click");
  app.elements["nav-backdrop"].dispatch("click");

  assert.equal(app.elements["nav-drawer"].hidden, true);
  assert.equal(app.elements["nav-backdrop"].hidden, true);
  assert.equal(app.doc.body.classList.contains("drawer-open"), false);
  assert.equal(app.elements["nav-toggle"].getAttribute("aria-expanded"), "false");
  assert.equal(app.doc.activeElement, app.elements["nav-toggle"]);
});

test("Escape closes the open drawer", function () {
  const app = fakeApp(false, "system");
  app.elements["nav-toggle"].dispatch("click");
  app.doc.dispatch("keydown", keyEvent("Escape"));

  assert.equal(app.elements["nav-drawer"].hidden, true);
  assert.equal(app.doc.activeElement, app.elements["nav-toggle"]);
});

test("Tab from the last drawer control wraps focus to the first", function () {
  const app = fakeApp(false, "system");
  app.elements["nav-toggle"].dispatch("click");
  const focusables = app.elements["nav-drawer"].children;
  app.doc.activeElement = focusables[focusables.length - 1];

  const event = keyEvent("Tab");
  app.doc.dispatch("keydown", event);

  assert.equal(event.defaultPrevented, true);
  assert.equal(app.doc.activeElement, focusables[0]);
});

test("changing either theme control updates both controls and saves the choice", function () {
  const app = fakeApp(false, "system");
  app.elements["desktop-theme"].value = "dark";
  app.elements["desktop-theme"].dispatch("change");

  assert.equal(app.elements["drawer-theme"].value, "dark");
  assert.equal(app.store.theme, "dark");
  assert.equal(app.doc.documentElement.attributes["data-theme"], "dark");

  app.elements["drawer-theme"].value = "light";
  app.elements["drawer-theme"].dispatch("change");

  assert.equal(app.elements["desktop-theme"].value, "light");
  assert.equal(app.store.theme, "light");
  assert.equal(app.doc.documentElement.attributes["data-theme"], "light");
});

test("the System theme follows the device when it is chosen in the drawer", function () {
  const app = fakeApp(true, "dark");
  assert.equal(app.doc.documentElement.attributes["data-theme"], "dark");

  app.elements["drawer-theme"].value = "system";
  app.elements["drawer-theme"].dispatch("change");

  assert.equal(app.elements["desktop-theme"].value, "system");
  assert.equal(app.store.theme, "system");
  assert.equal(app.doc.documentElement.attributes["data-theme"], "dark");
});
