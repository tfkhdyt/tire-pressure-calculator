(function (global) {
  "use strict";

  const PRESETS_KEY = "presets";
  const PRESET_VERSION = 1;
  const PRESET_NAME_MAX = 60;

  const ALL_KEYS = [
    "totalWeight", "bikeType", "wheelSize", "rimInternalWidth",
    "tireWidthFront", "tireWidthRear", "tubeType", "surface", "priority", "unit"
  ];

  function emptyPresetStore() {
    return { version: PRESET_VERSION, presets: [] };
  }

  function sortPresets(presets) {
    return presets.slice().sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
  }

  function sanitizePresetStore(raw) {
    const store = emptyPresetStore();
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.presets)) return store;
    const seen = Object.create(null);

    raw.presets.forEach(function (item) {
      if (!item || typeof item !== "object") return;
      const name = typeof item.name === "string" ? item.name.trim() : "";
      if (name === "" || name.length > PRESET_NAME_MAX) return;
      const key = name.toLowerCase();
      if (seen[key]) return;

      const source = item.values && typeof item.values === "object" ? item.values : {};
      const values = {};
      ALL_KEYS.forEach(function (k) {
        values[k] = typeof source[k] === "string" ? source[k] : "";
      });

      seen[key] = true;
      store.presets.push({
        name: name,
        values: values,
        sameTireWidth: item.sameTireWidth === true
      });
    });

    store.presets = sortPresets(store.presets);
    return store;
  }

  function readPresetStore(storage) {
    try {
      const saved = (storage || global.localStorage).getItem(PRESETS_KEY);
      if (saved === null) return emptyPresetStore();
      return sanitizePresetStore(JSON.parse(saved));
    } catch (error) {
      return emptyPresetStore();
    }
  }

  function writePresetStore(store, storage) {
    try {
      (storage || global.localStorage).setItem(PRESETS_KEY, JSON.stringify(store));
      return { ok: true };
    } catch (error) {
      return { ok: false };
    }
  }

  function findPreset(presets, name) {
    if (typeof name !== "string" || name.trim() === "") return undefined;
    const target = name.trim().toLowerCase();
    return presets.find(function (preset) {
      return preset.name.toLowerCase() === target;
    });
  }

  function nameError(name) {
    if (typeof name !== "string" || name.trim() === "") {
      return "Enter a name for this preset.";
    }
    if (name.trim().length > PRESET_NAME_MAX) {
      return "Use " + PRESET_NAME_MAX + " characters or fewer for the name.";
    }
    return null;
  }

  function savePreset(store, preset) {
    const name = preset.name.trim();
    const existing = findPreset(store.presets, name);
    const copy = {
      name: name,
      values: Object.assign({}, preset.values),
      sameTireWidth: preset.sameTireWidth === true
    };
    const presets = store.presets.slice();
    if (existing) {
      presets[presets.indexOf(existing)] = copy;
    } else {
      presets.push(copy);
    }
    return {
      store: { version: PRESET_VERSION, presets: sortPresets(presets) },
      outcome: "saved",
      replaced: Boolean(existing)
    };
  }

  function renamePreset(store, selectedName, newName) {
    const preset = findPreset(store.presets, selectedName);
    if (!preset) return { store: store, outcome: "missing", replaced: false };

    const name = newName.trim();
    if (name.toLowerCase() === preset.name.toLowerCase()) {
      return { store: store, outcome: "unchanged", replaced: false };
    }

    const target = findPreset(store.presets, name);
    const replaced = Boolean(target && target !== preset);
    const presets = store.presets.filter(function (item) {
      return !replaced || item !== target;
    }).map(function (item) {
      if (item !== preset) return item;
      return {
        name: name,
        values: Object.assign({}, item.values),
        sameTireWidth: item.sameTireWidth === true
      };
    });

    return {
      store: { version: PRESET_VERSION, presets: sortPresets(presets) },
      outcome: "renamed",
      replaced: replaced
    };
  }

  function deletePreset(store, name) {
    const preset = findPreset(store.presets, name);
    if (!preset) return { store: store, outcome: "missing" };
    const presets = store.presets.filter(function (item) {
      return item !== preset;
    });
    return {
      store: { version: PRESET_VERSION, presets: sortPresets(presets) },
      outcome: "deleted"
    };
  }

  global.PresetLogic = {
    PRESETS_KEY: PRESETS_KEY,
    PRESET_VERSION: PRESET_VERSION,
    PRESET_NAME_MAX: PRESET_NAME_MAX,
    ALL_KEYS: ALL_KEYS,
    emptyPresetStore: emptyPresetStore,
    sortPresets: sortPresets,
    sanitizePresetStore: sanitizePresetStore,
    readPresetStore: readPresetStore,
    writePresetStore: writePresetStore,
    findPreset: findPreset,
    nameError: nameError,
    savePreset: savePreset,
    renamePreset: renamePreset,
    deletePreset: deletePreset
  };
})(typeof window !== "undefined" ? window : globalThis);
