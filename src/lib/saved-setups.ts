import { ALL_KEYS, inferTireWidthMode } from '#lib/calculator/fields.js';
import type { TireWidthMode, TireWidthUnit } from '#lib/calculator/fields.js';

export { ALL_KEYS };

export interface SavedSetup {
	name: string;
	values: Record<string, string>;
	sameTireWidth: boolean;
	tireWidthMode: TireWidthMode;
	tireWidthUnit: TireWidthUnit;
	/** True when a removed protection priority was mapped. */
	legacyPriority?: boolean;
}

export interface SetupInput {
	name: string;
	values: Record<string, string>;
	sameTireWidth: boolean;
	tireWidthMode?: TireWidthMode;
	tireWidthUnit?: TireWidthUnit;
}

export interface SetupStore {
	version: number;
	setups: SavedSetup[];
}

export interface StorageReader {
	getItem(key: string): string | null;
}

export interface StorageWriter {
	setItem(key: string, value: string): void;
}

export type StorageLike = StorageReader & StorageWriter;

/**
 * The storage key keeps its old value so saved data from earlier versions
 * still loads. The stored shape now uses `setups`, and old `presets` data is
 * read as a fallback.
 */
export const SETUPS_KEY = 'presets';
export const SETUP_VERSION = 1;
export const SETUP_NAME_MAX = 60;

export function emptySetupStore(): SetupStore {
	return { version: SETUP_VERSION, setups: [] };
}

export function sortSetups(setups: SavedSetup[]): SavedSetup[] {
	return setups.slice().sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Accept both the current `setups` array and the old `presets` array so data
 * written by an earlier version is kept.
 */
export function sanitizeSetupStore(raw: unknown): SetupStore {
	const store = emptySetupStore();
	if (!raw || typeof raw !== 'object') return store;

	const record = raw as Record<string, unknown>;
	const source = Array.isArray(record.setups)
		? record.setups
		: Array.isArray(record.presets)
			? record.presets
			: null;
	if (!source) return store;

	const seen: Record<string, boolean> = Object.create(null);

	for (const item of source) {
		if (!item || typeof item !== 'object') continue;
		const entry = item as Record<string, unknown>;
		const name = typeof entry.name === 'string' ? entry.name.trim() : '';
		if (name === '' || name.length > SETUP_NAME_MAX) continue;
		const key = name.toLowerCase();
		if (seen[key]) continue;

		const values: Record<string, string> = {};
		const sourceValues =
			entry.values && typeof entry.values === 'object'
				? (entry.values as Record<string, unknown>)
				: {};
		let legacyPriority = false;
		for (const k of ALL_KEYS) {
			const rawValue = sourceValues[k];
			let value = typeof rawValue === 'string' ? rawValue : '';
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
		const setup: SavedSetup = {
			name,
			values,
			sameTireWidth: entry.sameTireWidth === true,
			tireWidthMode:
				entry.tireWidthMode === 'nominal' || entry.tireWidthMode === 'measured'
					? entry.tireWidthMode
					: inferTireWidthMode(values),
			tireWidthUnit: entry.tireWidthUnit === 'in' ? 'in' : 'mm'
		};
		if (legacyPriority) {
			setup.legacyPriority = true;
		}
		store.setups.push(setup);
	}

	store.setups = sortSetups(store.setups);
	return store;
}

export function readSetupStore(storage?: StorageReader): SetupStore {
	try {
		const target = storage || globalThis.localStorage;
		const saved = target.getItem(SETUPS_KEY);
		if (saved === null) return emptySetupStore();
		return sanitizeSetupStore(JSON.parse(saved));
	} catch (error) {
		return emptySetupStore();
	}
}

export function writeSetupStore(store: SetupStore, storage?: StorageWriter): { ok: boolean } {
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

export function findSetup(setups: SavedSetup[], name: string): SavedSetup | undefined {
	if (typeof name !== 'string' || name.trim() === '') return undefined;
	const target = name.trim().toLowerCase();
	return setups.find((setup) => setup.name.toLowerCase() === target);
}

export function nameError(name: unknown): string | null {
	if (typeof name !== 'string' || name.trim() === '') {
		return 'Enter a name for this setup.';
	}
	if (name.trim().length > SETUP_NAME_MAX) {
		return 'Use ' + SETUP_NAME_MAX + ' characters or fewer for the name.';
	}
	return null;
}

export function saveSetup(
	store: SetupStore,
	setup: SetupInput
): { store: SetupStore; outcome: string; replaced: boolean } {
	const name = setup.name.trim();
	const existing = findSetup(store.setups, name);
	const copy: SavedSetup = {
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

export function renameSetup(
	store: SetupStore,
	selectedName: string,
	newName: string
): { store: SetupStore; outcome: string; replaced: boolean } {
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
			} satisfies SavedSetup;
		});

	return {
		store: { version: SETUP_VERSION, setups: sortSetups(setups) },
		outcome: 'renamed',
		replaced
	};
}

export function deleteSetup(
	store: SetupStore,
	name: string
): { store: SetupStore; outcome: string } {
	const setup = findSetup(store.setups, name);
	if (!setup) return { store, outcome: 'missing' };
	const setups = store.setups.filter((item) => item !== setup);
	return {
		store: { version: SETUP_VERSION, setups: sortSetups(setups) },
		outcome: 'deleted'
	};
}
