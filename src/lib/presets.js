export const PRESETS_KEY = 'presets';
export const PRESET_VERSION = 1;
export const PRESET_NAME_MAX = 60;

export const ALL_KEYS = [
	'totalWeight',
	'bikeType',
	'wheelSize',
	'rimInternalWidth',
	'tireWidthFront',
	'tireWidthRear',
	'tubeType',
	'surface',
	'priority',
	'unit'
];

/**
 * @typedef {object} Preset
 * @property {string} name
 * @property {Record<string, string>} values
 * @property {boolean} sameTireWidth
 *
 * @typedef {object} PresetStore
 * @property {number} version
 * @property {Preset[]} presets
 */

/** @returns {PresetStore} */
export function emptyPresetStore() {
	return { version: PRESET_VERSION, presets: [] };
}

/**
 * @param {Preset[]} presets
 * @returns {Preset[]}
 */
export function sortPresets(presets) {
	return presets.slice().sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * @param {unknown} raw
 * @returns {PresetStore}
 */
export function sanitizePresetStore(raw) {
	const store = emptyPresetStore();
	if (!raw || typeof raw !== 'object' || !Array.isArray(raw.presets)) return store;
	const seen = Object.create(null);

	for (const item of raw.presets) {
		if (!item || typeof item !== 'object') continue;
		const name = typeof item.name === 'string' ? item.name.trim() : '';
		if (name === '' || name.length > PRESET_NAME_MAX) continue;
		const key = name.toLowerCase();
		if (seen[key]) continue;

		const source = item.values && typeof item.values === 'object' ? item.values : {};
		const values = {};
		for (const k of ALL_KEYS) {
			values[k] = typeof source[k] === 'string' ? source[k] : '';
		}

		seen[key] = true;
		store.presets.push({
			name,
			values,
			sameTireWidth: item.sameTireWidth === true
		});
	}

	store.presets = sortPresets(store.presets);
	return store;
}

/**
 * @param {Storage | undefined} storage
 * @returns {PresetStore}
 */
export function readPresetStore(storage) {
	try {
		const target = storage || globalThis.localStorage;
		const saved = target.getItem(PRESETS_KEY);
		if (saved === null) return emptyPresetStore();
		return sanitizePresetStore(JSON.parse(saved));
	} catch (error) {
		return emptyPresetStore();
	}
}

/**
 * @param {PresetStore} store
 * @param {Storage | undefined} storage
 * @returns {{ ok: boolean }}
 */
export function writePresetStore(store, storage) {
	try {
		const target = storage || globalThis.localStorage;
		target.setItem(PRESETS_KEY, JSON.stringify(store));
		return { ok: true };
	} catch (error) {
		return { ok: false };
	}
}

/**
 * @param {Preset[]} presets
 * @param {string} name
 * @returns {Preset | undefined}
 */
export function findPreset(presets, name) {
	if (typeof name !== 'string' || name.trim() === '') return undefined;
	const target = name.trim().toLowerCase();
	return presets.find((preset) => preset.name.toLowerCase() === target);
}

/**
 * @param {string} name
 * @returns {string | null}
 */
export function nameError(name) {
	if (typeof name !== 'string' || name.trim() === '') {
		return 'Enter a name for this preset.';
	}
	if (name.trim().length > PRESET_NAME_MAX) {
		return 'Use ' + PRESET_NAME_MAX + ' characters or fewer for the name.';
	}
	return null;
}

/**
 * @param {PresetStore} store
 * @param {{ name: string, values: Record<string, string>, sameTireWidth: boolean }} preset
 * @returns {{ store: PresetStore, outcome: string, replaced: boolean }}
 */
export function savePreset(store, preset) {
	const name = preset.name.trim();
	const existing = findPreset(store.presets, name);
	const copy = {
		name,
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
		outcome: 'saved',
		replaced: Boolean(existing)
	};
}

/**
 * @param {PresetStore} store
 * @param {string} selectedName
 * @param {string} newName
 * @returns {{ store: PresetStore, outcome: string, replaced: boolean }}
 */
export function renamePreset(store, selectedName, newName) {
	const preset = findPreset(store.presets, selectedName);
	if (!preset) return { store, outcome: 'missing', replaced: false };

	const name = newName.trim();
	if (name.toLowerCase() === preset.name.toLowerCase()) {
		return { store, outcome: 'unchanged', replaced: false };
	}

	const target = findPreset(store.presets, name);
	const replaced = Boolean(target && target !== preset);
	const presets = store.presets
		.filter((item) => !replaced || item !== target)
		.map((item) => {
			if (item !== preset) return item;
			return {
				name,
				values: Object.assign({}, item.values),
				sameTireWidth: item.sameTireWidth === true
			};
		});

	return {
		store: { version: PRESET_VERSION, presets: sortPresets(presets) },
		outcome: 'renamed',
		replaced
	};
}

/**
 * @param {PresetStore} store
 * @param {string} name
 * @returns {{ store: PresetStore, outcome: string }}
 */
export function deletePreset(store, name) {
	const preset = findPreset(store.presets, name);
	if (!preset) return { store, outcome: 'missing' };
	const presets = store.presets.filter((item) => item !== preset);
	return {
		store: { version: PRESET_VERSION, presets: sortPresets(presets) },
		outcome: 'deleted'
	};
}
