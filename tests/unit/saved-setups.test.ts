import { describe, expect, test } from 'vitest';
import {
	ALL_KEYS,
	deleteSetup,
	emptySetupStore,
	findSetup,
	nameError,
	readSetupStore,
	renameSetup,
	sanitizeSetupStore,
	saveSetup,
	sortSetups,
	writeSetupStore
} from '#lib/saved-setups.js';
import type { SavedSetup, SetupStore } from '#lib/saved-setups.js';

function makeStorage(initial: Record<string, string> = {}) {
	const data = new Map<string, string>(Object.entries(initial));
	return {
		getItem(key: string): string | null {
			const value = data.get(key);
			return value === undefined ? null : value;
		},
		setItem(key: string, value: string): void {
			data.set(key, String(value));
		},
		data
	};
}

function makeSetup(name: string): SavedSetup {
	return {
		name,
		values: { totalWeight: '70' },
		sameTireWidth: true,
		tireWidthMode: 'nominal',
		tireWidthUnit: 'mm'
	};
}

function makeStore(names: string[]): SetupStore {
	return {
		version: 1,
		setups: names.map((name) => makeSetup(name))
	};
}

function namesOf(store: { setups: SavedSetup[] }): string[] {
	return store.setups.map((setup) => setup.name);
}

describe('saved setup store', () => {
	test('sanitize drops invalid entries, deduplicates names, and sorts', () => {
		const longName = 'a'.repeat(61);
		const raw = {
			setups: [
				null,
				'not an object',
				{ name: '', values: {} },
				{ name: longName, values: {} },
				{ name: 'Zeta', values: { totalWeight: '70' }, sameTireWidth: true },
				{ name: ' zeta ', values: { totalWeight: 7 }, sameTireWidth: 1 },
				{ name: 'Alpha', values: { totalWeight: '80' } }
			]
		};

		const store = sanitizeSetupStore(raw);
		expect(namesOf(store)).toEqual(['Alpha', 'Zeta']);
		expect(store.version).toBe(1);
		expect(store.setups[0].sameTireWidth).toBe(false);
		expect(Object.keys(store.setups[0].values)).toHaveLength(ALL_KEYS.length);
		expect(store.setups[0].values.totalWeight).toBe('80');
		expect(store.setups[1].values.totalWeight).toBe('70');
	});

	test('sanitize reads the old presets array from earlier data', () => {
		const store = sanitizeSetupStore({
			version: 1,
			presets: [
				{ name: 'Old setup', values: { totalWeight: '70' }, sameTireWidth: true },
				{ name: 'Second', values: { totalWeight: '80' } }
			]
		});

		expect(namesOf(store)).toEqual(['Old setup', 'Second']);
		expect(store.setups[0].values.totalWeight).toBe('70');
	});

	test('sortSetups returns a sorted copy without changing the input', () => {
		const input = [makeSetup('Zulu'), makeSetup('alpha'), makeSetup('Mike')];
		const sorted = sortSetups(input);

		expect(namesOf({ setups: sorted })).toEqual(['alpha', 'Mike', 'Zulu']);
		expect(input.map((item) => item.name)).toEqual(['Zulu', 'alpha', 'Mike']);
	});

	test('findSetup matches names case-insensitively after trimming', () => {
		const setups = [makeSetup('Gravel')];

		expect(findSetup(setups, '  gravel  ')).toBe(setups[0]);
		expect(findSetup(setups, '')).toBeUndefined();
		expect(findSetup(setups, 'Road')).toBeUndefined();
	});

	test('readSetupStore handles missing, corrupt, and throwing storage', () => {
		const empty = { version: 1, setups: [] };

		expect(readSetupStore(makeStorage())).toEqual(empty);
		expect(readSetupStore(makeStorage({ presets: '{oops' }))).toEqual(empty);
		expect(
			readSetupStore({
				getItem() {
					throw new Error('blocked');
				}
			})
		).toEqual(empty);

		const valid = JSON.stringify({ setups: [makeSetup('Wet')] });
		expect(namesOf(readSetupStore(makeStorage({ presets: valid })))).toEqual(['Wet']);
	});

	test('readSetupStore keeps data from the old presets property', () => {
		const old = JSON.stringify({ presets: [makeSetup('Wet')] });
		expect(namesOf(readSetupStore(makeStorage({ presets: old })))).toEqual(['Wet']);
	});

	test('writeSetupStore reports success and failure through injected storage', () => {
		const storage = makeStorage();
		const store = makeStore(['One']);

		expect(writeSetupStore(store, storage)).toEqual({ ok: true });
		expect(JSON.parse(storage.data.get('presets')!).setups).toHaveLength(1);

		const failing = {
			setItem() {
				throw new Error('full');
			}
		};
		expect(writeSetupStore(store, failing)).toEqual({ ok: false });
	});

	test('saveSetup creates or replaces by name without mutating the input', () => {
		const store = makeStore(['Beta']);

		const created = saveSetup(store, makeSetup('Alpha'));
		expect(namesOf(created.store)).toEqual(['Alpha', 'Beta']);
		expect(created.replaced).toBe(false);
		expect(namesOf(store)).toEqual(['Beta']);

		const replaced = saveSetup(created.store, makeSetup(' beta '));
		expect(namesOf(replaced.store)).toEqual(['Alpha', 'beta']);
		expect(replaced.replaced).toBe(true);
		expect(namesOf(created.store)).toEqual(['Alpha', 'Beta']);
	});

	test('renameSetup handles unchanged names and removes a displaced setup', () => {
		const store = makeStore(['Alpha', 'Beta', 'Gamma']);

		const unchanged = renameSetup(store, 'alpha', 'ALPHA');
		expect(unchanged.outcome).toBe('unchanged');
		expect(unchanged.store).toBe(store);

		const missing = renameSetup(store, 'Missing', 'New');
		expect(missing.outcome).toBe('missing');

		const renamed = renameSetup(store, 'Alpha', 'BETA');
		expect(renamed.outcome).toBe('renamed');
		expect(renamed.replaced).toBe(true);
		expect(namesOf(renamed.store)).toEqual(['BETA', 'Gamma']);
		expect(renamed.store.setups[0].values.totalWeight).toBe('70');
		expect(namesOf(store)).toEqual(['Alpha', 'Beta', 'Gamma']);
	});

	test('deleteSetup removes only the target without mutating the input', () => {
		const store = makeStore(['Alpha', 'Beta']);

		const deleted = deleteSetup(store, ' alpha ');
		expect(deleted.outcome).toBe('deleted');
		expect(namesOf(deleted.store)).toEqual(['Beta']);
		expect(namesOf(store)).toEqual(['Alpha', 'Beta']);

		const missing = deleteSetup(store, 'Missing');
		expect(missing.outcome).toBe('missing');
	});

	test('sanitize fills new defaults and maps legacy values', () => {
		const store = sanitizeSetupStore({
			version: 1,
			setups: [
				{
					name: 'Old setup',
					values: {
						totalWeight: '70',
						tubeType: 'tpu_gravel',
						priority: 'protection'
					},
					sameTireWidth: true
				}
			]
		});
		const setup = store.setups[0];

		expect(setup.values.tubeType).toBe('tpu');
		expect(setup.values.priority).toBe('balanced');
		expect(setup.values.conditions).toBe('mixed');
		expect(setup.values.measuredWidthFront).toBe('');
		expect(setup.values.measuredWidthRear).toBe('');
		expect(setup.legacyPriority).toBe(true);

		const storage = makeStorage();
		writeSetupStore(store, storage);
		const stored: { setups: SavedSetup[] } = JSON.parse(storage.data.get('presets')!);
		expect(stored.setups[0].legacyPriority).toBeUndefined();
		expect(stored.setups[0].values.priority).toBe('balanced');
	});

	test('nameError enforces the 60 character limit', () => {
		expect(nameError('a'.repeat(60))).toBeNull();
		expect(nameError('a'.repeat(61))).toMatch(/60 characters or fewer/);
		expect(nameError('   ')).toMatch(/Enter a name/);
	});

	test('sanitize defaults, infers, and keeps tire width mode and unit', () => {
		const store = sanitizeSetupStore({
			version: 1,
			setups: [
				{
					name: 'Legacy measured',
					values: { measuredWidthFront: '42.5' },
					sameTireWidth: true
				},
				{
					name: 'Inches',
					values: { tireWidthFront: '1.75' },
					sameTireWidth: true,
					tireWidthMode: 'nominal',
					tireWidthUnit: 'in'
				},
				{
					name: 'Explicit nominal',
					values: { tireWidthFront: '40', measuredWidthFront: '42.5' },
					sameTireWidth: true,
					tireWidthMode: 'nominal',
					tireWidthUnit: 'mm'
				},
				{
					name: 'Bad values',
					values: { tireWidthFront: '40' },
					sameTireWidth: true,
					tireWidthMode: 'other',
					tireWidthUnit: 'cm'
				}
			]
		});

		const legacy = findSetup(store.setups, 'Legacy measured')!;
		const inches = findSetup(store.setups, 'Inches')!;
		const nominal = findSetup(store.setups, 'Explicit nominal')!;
		const bad = findSetup(store.setups, 'Bad values')!;

		expect(legacy.tireWidthMode).toBe('measured');
		expect(legacy.tireWidthUnit).toBe('mm');
		expect(inches.tireWidthMode).toBe('nominal');
		expect(inches.tireWidthUnit).toBe('in');
		expect(nominal.tireWidthMode).toBe('nominal');
		expect(bad.tireWidthMode).toBe('nominal');
		expect(bad.tireWidthUnit).toBe('mm');

		const storage = makeStorage();
		writeSetupStore(store, storage);
		const stored: { setups: SavedSetup[] } = JSON.parse(storage.data.get('presets')!);
		const storedLegacy = stored.setups.find((item) => item.name === 'Legacy measured')!;
		const storedInches = stored.setups.find((item) => item.name === 'Inches')!;
		expect(storedLegacy.tireWidthMode).toBe('measured');
		expect(storedInches.tireWidthUnit).toBe('in');
	});

	test('saveSetup and renameSetup keep tire width mode and unit', () => {
		const store = makeStore(['Alpha']);
		const saved = saveSetup(store, {
			name: 'Inch measured',
			values: { ...makeSetup('Inch measured').values },
			sameTireWidth: false,
			tireWidthMode: 'measured',
			tireWidthUnit: 'in'
		});
		const savedSetup = findSetup(saved.store.setups, 'Inch measured')!;
		expect(savedSetup.tireWidthMode).toBe('measured');
		expect(savedSetup.tireWidthUnit).toBe('in');

		const renamed = renameSetup(saved.store, 'Inch measured', 'Inch measured 2');
		const renamedSetup = findSetup(renamed.store.setups, 'Inch measured 2')!;
		expect(renamedSetup.tireWidthMode).toBe('measured');
		expect(renamedSetup.tireWidthUnit).toBe('in');
	});

	test('emptySetupStore returns a fresh version 1 store', () => {
		expect(emptySetupStore()).toEqual({ version: 1, setups: [] });
	});
});
