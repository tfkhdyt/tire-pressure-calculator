import { ALL_KEYS, inferTireWidthMode } from '#lib/calculator/fields.js';

export { ALL_KEYS };

/**
 * The storage key keeps its old value so saved data from earlier versions
 * still loads. The stored shape now uses `setups`, and old `presets` data is
 * read as a fallback.
 */
export const SETUPS_KEY = 'presets';
export const SETUP_VERSION = 1;
export const SETUP_NAME_MAX = 60;

/**
 * @typedef {object} SavedSetup
 * @property {string} name
 * @property {Record<string, string>} values
 * @property {boolean} sameTireWidth
 * @property {'nominal' | 'measured'} tireWidthMode
 * @property {'mm' | 'in'} tireWidthUnit
 * @property {boolean} [legacyPriority] True when a removed protection priority was mapped.
 *
 * @typedef {object} SetupStore
 * @property {number} version
 * @property {SavedSetup[]} setups
 */

/** @returns {SetupStore} */
export function emptySetupStore() {
	return { version: SETUP_VERSION, setups: [] };
}

/**
 * @param {SavedSetup[]} setups
 * @returns {SavedSetup[]}
 */
export function sortSetups(setups) {
	return setups.slice().sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Accept both the current `setups` array and the old `presets` array so data
 * written by an earlier version is kept.
 * @param {unknown} raw
 * @returns {SetupStore}
 */
export function sanitizeSetupStore(raw) {
	const store = emptySetupStore();
	if (!raw || typeof raw !== 'object') return store;

	const source = Array.isArray(raw.setups)
		? raw.setups
		: Array.isArray(raw.presets)
			? raw.presets
			: null;
	if (!source) return store;

	const seen = Object.create(null);

	for (const item of source) {
		if (!item || typeof item !== 'object') continue;
		const name = typeof item.name === 'string' ? item.name.trim() : '';
		if (name === '' || name.length > SETUP_NAME_MAX) continue;
		const key = name.toLowerCase();
		if (seen[key]) continue;

		const values = {};
		const sourceValues = item.values && typeof item.values === 'object' ? item.values : {};
		let legacyPriority = false;
		for (const k of ALL_KEYS) {
			let value = typeof sourceValues[k] === 'string' ? sourceValues[k] : '';
			if (k === 'tubeType' && (value === 'tpu_gravel' || value === 'tpu_light')) {
				value = 'tpu';
			}
			if (k === 'priority' && value === 'protection') {
				value = 'balanced';
				legacyPriority = true;
			}
			if (k === 'conditions' && value === '') {
				value = 'mixed';
			}
			values[k] = value;
		}

		seen[key] = true;
		const setup = {
			name,
			values,
			sameTireWidth: item.sameTireWidth === true,
			tireWidthMode:
				item.tireWidthMode === 'nominal' || item.tireWidthMode === 'measured'
					? item.tireWidthMode
					: inferTireWidthMode(values),
			tireWidthUnit: item.tireWidthUnit === 'in' ? 'in' : 'mm'
		};
		if (legacyPriority) {
			setup.legacyPriority = true;
		}
		store.setups.push(setup);
	}

	store.setups = sortSetups(store.setups);
	return store;
}

/**
 * @param {Storage | undefined} storage
 * @returns {SetupStore}
 */
export function readSetupStore(storage) {
	try {
		const target = storage || globalThis.localStorage;
		const saved = target.getItem(SETUPS_KEY);
		if (saved === null) return emptySetupStore();
		return sanitizeSetupStore(JSON.parse(saved));
	} catch (error) {
		return emptySetupStore();
	}
}

/**
 * @param {SetupStore} store
 * @param {Storage | undefined} storage
 * @returns {{ ok: boolean }}
 */
export function writeSetupStore(store, storage) {
	try {
		const target = storage || globalThis.localStorage;
		const cleanStore = {
			version: store.version,
			setups: store.setups.map((setup) => ({
				name: setup.name,
				values: Object.assign({}, setup.values),
				sameTireWidth: setup.sameTireWidth === true,
				tireWidthMode: setup.tireWidthMode === 'measured' ? 'measured' : 'nominal',
				tireWidthUnit: setup.tireWidthUnit === 'in' ? 'in' : 'mm'
			}))
		};
		target.setItem(SETUPS_KEY, JSON.stringify(cleanStore));
		return { ok: true };
	} catch (error) {
		return { ok: false };
	}
}

/**
 * @param {SavedSetup[]} setups
 * @param {string} name
 * @returns {SavedSetup | undefined}
 */
export function findSetup(setups, name) {
	if (typeof name !== 'string' || name.trim() === '') return undefined;
	const target = name.trim().toLowerCase();
	return setups.find((setup) => setup.name.toLowerCase() === target);
}

/**
 * @param {string} name
 * @returns {string | null}
 */
export function nameError(name) {
	if (typeof name !== 'string' || name.trim() === '') {
		return 'Enter a name for this setup.';
	}
	if (name.trim().length > SETUP_NAME_MAX) {
		return 'Use ' + SETUP_NAME_MAX + ' characters or fewer for the name.';
	}
	return null;
}

/**
 * @param {SetupStore} store
 * @param {{
 * 	name: string,
 * 	values: Record<string, string>,
 * 	sameTireWidth: boolean,
 * 	tireWidthMode?: 'nominal' | 'measured',
 * 	tireWidthUnit?: 'mm' | 'in'
 * }} setup
 * @returns {{ store: SetupStore, outcome: string, replaced: boolean }}
 */
export function saveSetup(store, setup) {
	const name = setup.name.trim();
	const existing = findSetup(store.setups, name);
	const copy = {
		name,
		values: Object.assign({}, setup.values),
		sameTireWidth: setup.sameTireWidth === true,
		tireWidthMode: setup.tireWidthMode === 'measured' ? 'measured' : 'nominal',
		tireWidthUnit: setup.tireWidthUnit === 'in' ? 'in' : 'mm'
	};
	const setups = store.setups.slice();
	if (existing) {
		setups[setups.indexOf(existing)] = copy;
	} else {
		setups.push(copy);
	}
	return {
		store: { version: SETUP_VERSION, setups: sortSetups(setups) },
		outcome: 'saved',
		replaced: Boolean(existing)
	};
}

/**
 * @param {SetupStore} store
 * @param {string} selectedName
 * @param {string} newName
 * @returns {{ store: SetupStore, outcome: string, replaced: boolean }}
 */
export function renameSetup(store, selectedName, newName) {
	const setup = findSetup(store.setups, selectedName);
	if (!setup) return { store, outcome: 'missing', replaced: false };

	const name = newName.trim();
	if (name.toLowerCase() === setup.name.toLowerCase()) {
		return { store, outcome: 'unchanged', replaced: false };
	}

	const target = findSetup(store.setups, name);
	const replaced = Boolean(target && target !== setup);
	const setups = store.setups
		.filter((item) => !replaced || item !== target)
		.map((item) => {
			if (item !== setup) return item;
			return {
				name,
				values: Object.assign({}, item.values),
				sameTireWidth: item.sameTireWidth === true,
				tireWidthMode: item.tireWidthMode === 'measured' ? 'measured' : 'nominal',
				tireWidthUnit: item.tireWidthUnit === 'in' ? 'in' : 'mm'
			};
		});

	return {
		store: { version: SETUP_VERSION, setups: sortSetups(setups) },
		outcome: 'renamed',
		replaced
	};
}

/**
 * @param {SetupStore} store
 * @param {string} name
 * @returns {{ store: SetupStore, outcome: string }}
 */
export function deleteSetup(store, name) {
	const setup = findSetup(store.setups, name);
	if (!setup) return { store, outcome: 'missing' };
	const setups = store.setups.filter((item) => item !== setup);
	return {
		store: { version: SETUP_VERSION, setups: sortSetups(setups) },
		outcome: 'deleted'
	};
}
