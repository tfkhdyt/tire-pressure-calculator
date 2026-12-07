const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
function loadLogic() {
  const fakeWindow = {};
  const source = fs.readFileSync(path.join(__dirname, "assets", "scripts", "presets.js"), "utf8");
  new Function("window", source)(fakeWindow);
  return { logic: fakeWindow.PresetLogic };
}

function makeStorage(initial) {
  const data = new Map(Object.entries(initial || {}));
  return {
    getItem: function (key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem: function (key, value) {
      data.set(key, String(value));
    },
    data: data
  };
}

function makePreset(name) {
  return {
    name: name,
    values: { totalWeight: "70", unit: "psi" },
    sameTireWidth: true
  };
}

function makeStore(names) {
  return {
    version: 1,
    presets: names.map(function (name) { return makePreset(name); })
  };
}

function namesOf(store) {
  return store.presets.map(function (preset) { return preset.name; });
}

test("sanitize drops invalid entries, deduplicates names, and sorts", function () {
  const logic = loadLogic().logic;
  const longName = "a".repeat(61);
  const raw = {
    presets: [
      null,
      "not an object",
      { name: "", values: {} },
      { name: longName, values: {} },
      { name: "Zeta", values: { unit: "bar" }, sameTireWidth: true },
      { name: " zeta ", values: { unit: 7 }, sameTireWidth: 1 },
      { name: "Alpha", values: { totalWeight: "80" } }
    ]
  };

  const store = logic.sanitizePresetStore(raw);
  assert.deepEqual(namesOf(store), ["Alpha", "Zeta"]);
  assert.equal(store.version, 1);
  assert.equal(store.presets[0].sameTireWidth, false);
  assert.equal(Object.keys(store.presets[0].values).length, logic.ALL_KEYS.length);
  assert.equal(store.presets[0].values.totalWeight, "80");
  assert.equal(store.presets[1].values.unit, "bar");
  assert.equal(store.presets[1].values.totalWeight, "");
});

test("sortPresets returns a sorted copy without changing the input", function () {
  const logic = loadLogic().logic;
  const input = [makePreset("Zulu"), makePreset("alpha"), makePreset("Mike")];
  const sorted = logic.sortPresets(input);

  assert.deepEqual(namesOf({ presets: sorted }), ["alpha", "Mike", "Zulu"]);
  assert.deepEqual(input.map(function (item) { return item.name; }), ["Zulu", "alpha", "Mike"]);
});

test("findPreset matches names case-insensitively after trimming", function () {
  const logic = loadLogic().logic;
  const presets = [makePreset("Gravel")];

  assert.equal(logic.findPreset(presets, "  gravel  "), presets[0]);
  assert.equal(logic.findPreset(presets, ""), undefined);
  assert.equal(logic.findPreset(presets, "Road"), undefined);
});

test("readPresetStore handles missing, corrupt, and throwing storage", function () {
  const logic = loadLogic().logic;
  const empty = { version: 1, presets: [] };

  assert.deepEqual(logic.readPresetStore(makeStorage()), empty);
  assert.deepEqual(logic.readPresetStore(makeStorage({ presets: "{oops" })), empty);
  assert.deepEqual(logic.readPresetStore({
    getItem: function () { throw new Error("blocked"); }
  }), empty);

  const valid = JSON.stringify({ presets: [makePreset("Wet")] });
  assert.deepEqual(namesOf(logic.readPresetStore(makeStorage({ presets: valid }))), ["Wet"]);
});

test("writePresetStore reports success and failure through injected storage", function () {
  const logic = loadLogic().logic;
  const storage = makeStorage();
  const store = makeStore(["One"]);

  assert.deepEqual(logic.writePresetStore(store, storage), { ok: true });
  assert.equal(JSON.parse(storage.data.get("presets")).presets.length, 1);

  const failing = {
    setItem: function () { throw new Error("full"); }
  };
  assert.deepEqual(logic.writePresetStore(store, failing), { ok: false });
});

test("savePreset creates or replaces by name without mutating the input", function () {
  const logic = loadLogic().logic;
  const store = makeStore(["Beta"]);

  const created = logic.savePreset(store, makePreset("Alpha"));
  assert.deepEqual(namesOf(created.store), ["Alpha", "Beta"]);
  assert.equal(created.replaced, false);
  assert.deepEqual(namesOf(store), ["Beta"]);

  const replaced = logic.savePreset(created.store, makePreset(" beta "));
  assert.deepEqual(namesOf(replaced.store), ["Alpha", "beta"]);
  assert.equal(replaced.replaced, true);
  assert.deepEqual(namesOf(created.store), ["Alpha", "Beta"]);
});

test("renamePreset handles unchanged names and removes a displaced preset", function () {
  const logic = loadLogic().logic;
  const store = makeStore(["Alpha", "Beta", "Gamma"]);

  const unchanged = logic.renamePreset(store, "alpha", "ALPHA");
  assert.equal(unchanged.outcome, "unchanged");
  assert.equal(unchanged.store, store);

  const missing = logic.renamePreset(store, "Missing", "New");
  assert.equal(missing.outcome, "missing");

  const renamed = logic.renamePreset(store, "Alpha", "BETA");
  assert.equal(renamed.outcome, "renamed");
  assert.equal(renamed.replaced, true);
  assert.deepEqual(namesOf(renamed.store), ["BETA", "Gamma"]);
  assert.equal(renamed.store.presets[0].values.totalWeight, "70");
  assert.deepEqual(namesOf(store), ["Alpha", "Beta", "Gamma"]);
});

test("deletePreset removes only the target without mutating the input", function () {
  const logic = loadLogic().logic;
  const store = makeStore(["Alpha", "Beta"]);

  const deleted = logic.deletePreset(store, " alpha ");
  assert.equal(deleted.outcome, "deleted");
  assert.deepEqual(namesOf(deleted.store), ["Beta"]);
  assert.deepEqual(namesOf(store), ["Alpha", "Beta"]);

  const missing = logic.deletePreset(store, "Missing");
  assert.equal(missing.outcome, "missing");
});

test("nameError enforces the 60 character limit", function () {
  const logic = loadLogic().logic;

  assert.equal(logic.nameError("a".repeat(60)), null);
  assert.match(logic.nameError("a".repeat(61)), /60 characters or fewer/);
  assert.match(logic.nameError("   "), /Enter a name/);
});
