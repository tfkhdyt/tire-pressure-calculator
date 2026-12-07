const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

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
      }
    }
  };
  const source = fs.readFileSync(path.join(__dirname, "assets", "scripts", "theme.js"), "utf8");
  new Function("window", source)(fakeWindow);
  return fakeWindow.applied;
}

test("a saved light or dark preference wins over the system setting", function () {
  assert.deepEqual(applyTheme("light", true), { name: "data-theme", value: "light" });
  assert.deepEqual(applyTheme("dark", false), { name: "data-theme", value: "dark" });
});

test("system preference follows the dark mode query", function () {
  assert.deepEqual(applyTheme("system", true), { name: "data-theme", value: "dark" });
  assert.deepEqual(applyTheme("system", false), { name: "data-theme", value: "light" });
});

test("missing, invalid, or blocked storage falls back to the system setting", function () {
  assert.deepEqual(applyTheme(null, true), { name: "data-theme", value: "dark" });
  assert.deepEqual(applyTheme("sepia", false), { name: "data-theme", value: "light" });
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
      }
    }
  };
  const source = fs.readFileSync(path.join(__dirname, "assets", "scripts", "theme.js"), "utf8");
  new Function("window", source)(fakeWindow);

  assert.deepEqual(fakeWindow.applied, { name: "data-theme", value: "dark" });
});
