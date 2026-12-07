const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const SOURCE = fs.readFileSync(path.join(__dirname, "assets", "scripts", "theme.js"), "utf8");

function metaStub(fakeWindow) {
  return {
    setAttribute: function (name, value) {
      if (name === "content") fakeWindow.color = value;
    }
  };
}

function applyTheme(saved, systemIsDark) {
  const fakeWindow = {
    localStorage: {
      getItem: function () { return saved; }
    },
    matchMedia: function () {
      return { matches: systemIsDark };
    },
    document: {
      documentElement: {
        setAttribute: function (name, value) {
          fakeWindow.applied = { name: name, value: value };
        }
      },
      getElementById: function (id) { return id === "theme-color" ? metaStub(fakeWindow) : null; }
    }
  };
  new Function("window", SOURCE)(fakeWindow);
  return { applied: fakeWindow.applied, color: fakeWindow.color };
}

test("a saved light or dark preference wins over the system setting", function () {
  assert.deepEqual(applyTheme("light", true).applied, { name: "data-theme", value: "light" });
  assert.deepEqual(applyTheme("dark", false).applied, { name: "data-theme", value: "dark" });
});

test("system preference follows the dark mode query", function () {
  assert.deepEqual(applyTheme("system", true).applied, { name: "data-theme", value: "dark" });
  assert.deepEqual(applyTheme("system", false).applied, { name: "data-theme", value: "light" });
});

test("missing, invalid, or blocked storage falls back to the system setting", function () {
  assert.deepEqual(applyTheme(null, true).applied, { name: "data-theme", value: "dark" });
  assert.deepEqual(applyTheme("sepia", false).applied, { name: "data-theme", value: "light" });
});

test("the browser theme color matches the applied theme", function () {
  assert.equal(applyTheme("dark", false).color, "#101512");
  assert.equal(applyTheme("light", true).color, "#f4f6f4");
});

test("a storage error falls back to the system setting", function () {
  const fakeWindow = {
    localStorage: {
      getItem: function () { throw new Error("blocked"); }
    },
    matchMedia: function () { return { matches: true }; },
    document: {
      documentElement: {
        setAttribute: function (name, value) {
          fakeWindow.applied = { name: name, value: value };
        }
      },
      getElementById: function (id) { return id === "theme-color" ? metaStub(fakeWindow) : null; }
    }
  };
  new Function("window", SOURCE)(fakeWindow);

  assert.deepEqual(fakeWindow.applied, { name: "data-theme", value: "dark" });
});
