<script>
	import { onMount } from 'svelte';
	import { Save, FolderOpen, Pencil, Trash2 } from '@lucide/svelte';
	import {
		deletePreset,
		emptyPresetStore,
		findPreset,
		nameError,
		readPresetStore,
		renamePreset,
		savePreset,
		writePresetStore
	} from '#lib/presets.js';

	let { calc } = $props();

	const STORAGE_MESSAGES = {
		saved: 'Browser storage is unavailable. The preset was not saved.',
		renamed: 'Browser storage is unavailable. The preset was not renamed.',
		deleted: 'Browser storage is unavailable. The preset was not deleted.'
	};

	let store = $state(emptyPresetStore());
	let selectedName = $state('');
	let presetName = $state('');
	let status = $state('');
	let nameErrorText = $state('');

	onMount(() => {
		store = readPresetStore();
	});

	const presets = $derived(store.presets);
	const hasSelection = $derived(
		selectedName !== '' && presets.some((preset) => preset.name === selectedName)
	);
	const placeholderText = $derived(
		presets.length === 0 ? 'No saved presets yet' : 'Select a preset...'
	);

	function showStatus(message) {
		status = message;
		window.setTimeout(() => {
			if (status === message) status = '';
		}, 3000);
	}

	function setNameError(message) {
		nameErrorText = message;
	}

	function findSelected() {
		return findPreset(store.presets, selectedName);
	}

	function persist(result) {
		const written = writePresetStore(result.store);
		if (!written.ok) {
			showStatus(STORAGE_MESSAGES[result.outcome]);
			return false;
		}
		store = result.store;
		return true;
	}

	function focusName() {
		document.getElementById('presetName')?.focus();
	}

	function focusFirstInvalid() {
		const key = calc.firstInvalidKey;
		if (key) document.getElementById(key)?.focus();
	}

	function onSelectChange(event) {
		selectedName = event.currentTarget.value;
		const preset = findSelected();
		presetName = preset ? preset.name : '';
		setNameError('');
	}

	function onNameInput() {
		setNameError('');
	}

	function save() {
		const name = presetName.trim();
		if (name === '') {
			setNameError('Enter a name for this preset.');
			focusName();
			return;
		}

		const lengthError = nameError(name);
		if (lengthError) {
			setNameError(lengthError);
			focusName();
			return;
		}

		if (!calc.canSave) {
			showStatus('Fix the invalid inputs before saving.');
			calc.submit();
			focusFirstInvalid();
			return;
		}
		setNameError('');

		const existing = findPreset(store.presets, name);
		if (existing && !window.confirm('A preset named "' + name + '" already exists. Overwrite it?')) {
			return;
		}

		const result = savePreset(store, {
			name,
			values: calc.presetValues(),
			sameTireWidth: calc.sameTireWidth
		});
		if (!persist(result)) return;

		selectedName = name;
		showStatus('Preset "' + name + '" saved.');
	}

	function load() {
		const preset = findSelected();
		if (!preset) return;
		calc.toolbarStatus = '';
		calc.applyPreset(preset);
		presetName = preset.name;
		setNameError('');
		showStatus('Preset "' + preset.name + '" loaded.');
	}

	function rename() {
		const preset = findSelected();
		if (!preset) return;

		const name = presetName.trim();
		if (name === '') {
			setNameError('Enter a new name for this preset.');
			focusName();
			return;
		}

		const lengthError = nameError(name);
		if (lengthError) {
			setNameError(lengthError);
			focusName();
			return;
		}
		setNameError('');

		if (name.toLowerCase() === preset.name.toLowerCase()) {
			showStatus('The name is unchanged.');
			return;
		}

		const target = findPreset(store.presets, name);
		if (
			target &&
			target !== preset &&
			!window.confirm('A preset named "' + name + '" already exists. Replace it?')
		) {
			return;
		}

		const result = renamePreset(store, preset.name, name);
		if (!persist(result)) return;

		selectedName = name;
		showStatus('Preset renamed.');
	}

	function remove() {
		const preset = findSelected();
		if (!preset) return;
		if (!window.confirm('Delete preset "' + preset.name + '"? This cannot be undone.')) return;

		const result = deletePreset(store, preset.name);
		if (!persist(result)) return;

		presetName = '';
		selectedName = '';
		setNameError('');
		showStatus('Preset deleted.');
	}

	export function reset() {
		presetName = '';
		selectedName = '';
		setNameError('');
	}
</script>

<details class="card preset-card">
	<summary><h2>Presets</h2></summary>
	<div class="preset-card-body">
		<div class="field">
			<label for="presetName">Preset name</label>
			<input
				type="text"
				id="presetName"
				form="calc-form"
				maxlength="60"
				placeholder="For example: Gravel, dry road"
				aria-describedby="hint-presetName err-presetName"
				aria-invalid={nameErrorText ? 'true' : undefined}
				class:invalid={Boolean(nameErrorText)}
				bind:value={presetName}
				oninput={onNameInput}
			/>
			<span class="hint" id="hint-presetName">
				Save and load stay in this browser. Names must be unique. Save is available once every
				calculator input is complete and valid.
			</span>
			<span class="field-error" id="err-presetName" aria-live="polite">{nameErrorText}</span>
		</div>

		<div class="field">
			<label for="presetSelect">Saved presets</label>
			<select
				id="presetSelect"
				form="calc-form"
				value={selectedName}
				disabled={presets.length === 0}
				onchange={onSelectChange}
			>
				<option value="">{placeholderText}</option>
				{#each presets as preset (preset.name)}
					<option value={preset.name}>{preset.name}</option>
				{/each}
			</select>
		</div>

		<div class="toolbar preset-actions">
			<button type="button" class="btn" id="savePresetBtn" disabled={!calc.canSave} onclick={save}>
				<Save class="btn-icon" size={20} strokeWidth={1.75} aria-hidden="true" focusable="false" />
				Save preset
			</button>
			<button
				type="button"
				class="btn"
				id="loadPresetBtn"
				disabled={!hasSelection}
				onclick={load}
			>
				<FolderOpen
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Load preset
			</button>
			<button
				type="button"
				class="btn"
				id="renamePresetBtn"
				disabled={!hasSelection}
				onclick={rename}
			>
				<Pencil
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Rename preset
			</button>
			<button
				type="button"
				class="btn"
				id="deletePresetBtn"
				disabled={!hasSelection}
				onclick={remove}
			>
				<Trash2
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Delete preset
			</button>
		</div>

		<p class="status-msg preset-status" id="presetStatus" role="status" aria-live="polite">
			{status}
		</p>
	</div>
</details>
