import { describe, expect, test } from 'vitest';
import {
	ALL_KEYS,
	deletePreset,
	emptyPresetStore,
	findPreset,
	nameError,
	readPresetStore,
	renamePreset,
	sanitizePresetStore,
	savePreset,
	sortPresets,
	writePresetStore
} from '#lib/presets.js';

function makeStorage(initial) {
	const data = new Map(Object.entries(initial || {}));
	return {
		getItem(key) {
			return data.has(key) ? data.get(key) : null;
		},
		setItem(key, value) {
			data.set(key, String(value));
		},
		data
	};
}

function makePreset(name) {
	return {
		name,
		values: { totalWeight: '70', unit: 'psi' },
		sameTireWidth: true
	};
}

function makeStore(names) {
	return {
		version: 1,
		presets: names.map((name) => makePreset(name))
	};
}

function namesOf(store) {
	return store.presets.map((preset) => preset.name);
}

describe('preset store', () => {
	test('sanitize drops invalid entries, deduplicates names, and sorts', () => {
		const longName = 'a'.repeat(61);
		const raw = {
			presets: [
				null,
				'not an object',
				{ name: '', values: {} },
				{ name: longName, values: {} },
				{ name: 'Zeta', values: { unit: 'bar' }, sameTireWidth: true },
				{ name: ' zeta ', values: { unit: 7 }, sameTireWidth: 1 },
				{ name: 'Alpha', values: { totalWeight: '80' } }
			]
		};

		const store = sanitizePresetStore(raw);
		expect(namesOf(store)).toEqual(['Alpha', 'Zeta']);
		expect(store.version).toBe(1);
		expect(store.presets[0].sameTireWidth).toBe(false);
		expect(Object.keys(store.presets[0].values)).toHaveLength(ALL_KEYS.length);
		expect(store.presets[0].values.totalWeight).toBe('80');
		expect(store.presets[1].values.unit).toBe('bar');
		expect(store.presets[1].values.totalWeight).toBe('');
	});

	test('sortPresets returns a sorted copy without changing the input', () => {
		const input = [makePreset('Zulu'), makePreset('alpha'), makePreset('Mike')];
		const sorted = sortPresets(input);

		expect(namesOf({ presets: sorted })).toEqual(['alpha', 'Mike', 'Zulu']);
		expect(input.map((item) => item.name)).toEqual(['Zulu', 'alpha', 'Mike']);
	});

	test('findPreset matches names case-insensitively after trimming', () => {
		const presets = [makePreset('Gravel')];

		expect(findPreset(presets, '  gravel  ')).toBe(presets[0]);
		expect(findPreset(presets, '')).toBeUndefined();
		expect(findPreset(presets, 'Road')).toBeUndefined();
	});

	test('readPresetStore handles missing, corrupt, and throwing storage', () => {
		const empty = { version: 1, presets: [] };

		expect(readPresetStore(makeStorage())).toEqual(empty);
		expect(readPresetStore(makeStorage({ presets: '{oops' }))).toEqual(empty);
		expect(
			readPresetStore({
				getItem() {
					throw new Error('blocked');
				}
			})
		).toEqual(empty);

		const valid = JSON.stringify({ presets: [makePreset('Wet')] });
		expect(namesOf(readPresetStore(makeStorage({ presets: valid })))).toEqual(['Wet']);
	});

	test('writePresetStore reports success and failure through injected storage', () => {
		const storage = makeStorage();
		const store = makeStore(['One']);

		expect(writePresetStore(store, storage)).toEqual({ ok: true });
		expect(JSON.parse(storage.data.get('presets')).presets).toHaveLength(1);

		const failing = {
			setItem() {
				throw new Error('full');
			}
		};
		expect(writePresetStore(store, failing)).toEqual({ ok: false });
	});

	test('savePreset creates or replaces by name without mutating the input', () => {
		const store = makeStore(['Beta']);

		const created = savePreset(store, makePreset('Alpha'));
		expect(namesOf(created.store)).toEqual(['Alpha', 'Beta']);
		expect(created.replaced).toBe(false);
		expect(namesOf(store)).toEqual(['Beta']);

		const replaced = savePreset(created.store, makePreset(' beta '));
		expect(namesOf(replaced.store)).toEqual(['Alpha', 'beta']);
		expect(replaced.replaced).toBe(true);
		expect(namesOf(created.store)).toEqual(['Alpha', 'Beta']);
	});

	test('renamePreset handles unchanged names and removes a displaced preset', () => {
		const store = makeStore(['Alpha', 'Beta', 'Gamma']);

		const unchanged = renamePreset(store, 'alpha', 'ALPHA');
		expect(unchanged.outcome).toBe('unchanged');
		expect(unchanged.store).toBe(store);

		const missing = renamePreset(store, 'Missing', 'New');
		expect(missing.outcome).toBe('missing');

		const renamed = renamePreset(store, 'Alpha', 'BETA');
		expect(renamed.outcome).toBe('renamed');
		expect(renamed.replaced).toBe(true);
		expect(namesOf(renamed.store)).toEqual(['BETA', 'Gamma']);
		expect(renamed.store.presets[0].values.totalWeight).toBe('70');
		expect(namesOf(store)).toEqual(['Alpha', 'Beta', 'Gamma']);
	});

	test('deletePreset removes only the target without mutating the input', () => {
		const store = makeStore(['Alpha', 'Beta']);

		const deleted = deletePreset(store, ' alpha ');
		expect(deleted.outcome).toBe('deleted');
		expect(namesOf(deleted.store)).toEqual(['Beta']);
		expect(namesOf(store)).toEqual(['Alpha', 'Beta']);

		const missing = deletePreset(store, 'Missing');
		expect(missing.outcome).toBe('missing');
	});

	test('nameError enforces the 60 character limit', () => {
		expect(nameError('a'.repeat(60))).toBeNull();
		expect(nameError('a'.repeat(61))).toMatch(/60 characters or fewer/);
		expect(nameError('   ')).toMatch(/Enter a name/);
	});

	test('emptyPresetStore returns a fresh version 1 store', () => {
		expect(emptyPresetStore()).toEqual({ version: 1, presets: [] });
	});
});
