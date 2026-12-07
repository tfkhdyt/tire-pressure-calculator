<script>
	import { onMount, tick } from 'svelte';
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
	let status = $state('');
	let dialogMode = $state('');
	let dialogName = $state('');
	let dialogError = $state('');
	let dialogEl = $state(null);
	let dialogInput = $state(null);

	onMount(() => {
		store = readPresetStore();
	});

	const presets = $derived(store.presets);
	const hasSelection = $derived(
		selectedName !== '' && presets.some((preset) => preset.name === selectedName)
	);
	const selectedPreset = $derived(findPreset(presets, selectedName));
	const placeholderText = $derived(
		presets.length === 0 ? 'No saved presets yet' : 'Select a preset...'
	);
	const dialogTitle = $derived(
		dialogMode === 'delete'
			? 'Delete preset'
			: dialogMode === 'rename'
				? 'Rename preset'
				: 'Save preset'
	);
	const dialogNameLabel = $derived(dialogMode === 'rename' ? 'New preset name' : 'Preset name');
	const dialogExisting = $derived(findPreset(presets, dialogName));
	const dialogWillUpdate = $derived(
		dialogMode === 'save' && Boolean(dialogExisting && dialogExisting === selectedPreset)
	);
	const dialogHint = $derived.by(() => {
		if (dialogMode === 'rename') return 'The new name must not match another preset.';
		if (dialogName.trim() === '') return 'Enter a name to save the current inputs as a new preset.';
		if (dialogWillUpdate) return 'Saving replaces the stored inputs of this preset.';
		if (dialogExisting) return 'This name belongs to another preset. Choose another name.';
		return 'Saving creates a new preset.';
	});
	const dialogConfirmLabel = $derived(
		dialogMode === 'delete'
			? 'Delete preset'
			: dialogMode === 'rename'
				? 'Rename preset'
				: 'Save preset'
	);

	function showStatus(message) {
		status = message;
		window.setTimeout(() => {
			if (status === message) status = '';
		}, 3000);
	}

	function setDialogError(message) {
		dialogError = message;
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

	function focusFirstInvalid() {
		const key = calc.firstInvalidKey;
		if (key) document.getElementById(key)?.focus();
	}

	function openDialog(mode) {
		const preset = findSelected();
		dialogMode = mode;
		dialogName = preset ? preset.name : '';
		setDialogError('');

		tick().then(() => {
			if (!dialogEl) return;
			if (!dialogEl.open) {
				if (typeof dialogEl.showModal === 'function') {
					dialogEl.showModal();
				} else {
					dialogEl.setAttribute('open', '');
				}
			}
			if (mode === 'delete') {
				document.getElementById('cancelPresetDialogBtn')?.focus();
				return;
			}
			dialogInput?.focus();
			if (mode === 'rename') dialogInput?.select();
		});
	}

	function resetDialog() {
		dialogMode = '';
		dialogName = '';
		setDialogError('');
	}

	function closeDialog() {
		if (!dialogEl) return;
		if (typeof dialogEl.close === 'function' && dialogEl.open) {
			dialogEl.close();
			return;
		}
		dialogEl.removeAttribute('open');
		resetDialog();
	}

	function onDialogInput() {
		setDialogError('');
	}

	function onDialogSubmit(event) {
		event.preventDefault();
		if (dialogMode === 'save') {
			save();
		} else if (dialogMode === 'rename') {
			rename();
		} else if (dialogMode === 'delete') {
			remove();
		}
	}

	function save() {
		const name = dialogName.trim();
		if (name === '') {
			setDialogError('Enter a name for this preset.');
			dialogInput?.focus();
			return;
		}

		const lengthError = nameError(name);
		if (lengthError) {
			setDialogError(lengthError);
			dialogInput?.focus();
			return;
		}

		if (!calc.canSave) {
			closeDialog();
			showStatus('Fix the invalid inputs before saving.');
			calc.submit();
			focusFirstInvalid();
			return;
		}

		const existing = findPreset(store.presets, name);
		const updating = Boolean(existing && existing === selectedPreset);
		if (existing && !updating) {
			setDialogError('A preset named "' + name + '" already exists. Choose another name.');
			dialogInput?.focus();
			return;
		}

		const result = savePreset(store, {
			name,
			values: calc.presetValues(),
			sameTireWidth: calc.sameTireWidth
		});
		if (!persist(result)) {
			setDialogError(STORAGE_MESSAGES.saved);
			return;
		}

		selectedName = name;
		closeDialog();
		showStatus(updating ? 'Preset "' + name + '" updated.' : 'Preset "' + name + '" saved.');
	}

	function load() {
		const preset = findSelected();
		if (!preset) return;
		calc.toolbarStatus = '';
		calc.applyPreset(preset);
		showStatus('Preset "' + preset.name + '" loaded.');
	}

	function startSave() {
		openDialog('save');
	}

	function startRename() {
		openDialog('rename');
	}

	function rename() {
		const preset = findSelected();
		if (!preset) return;

		const name = dialogName.trim();
		if (name === '') {
			setDialogError('Enter a new name for this preset.');
			dialogInput?.focus();
			return;
		}

		const lengthError = nameError(name);
		if (lengthError) {
			setDialogError(lengthError);
			dialogInput?.focus();
			return;
		}

		if (name.toLowerCase() === preset.name.toLowerCase()) {
			closeDialog();
			showStatus('The name is unchanged.');
			return;
		}

		const target = findPreset(store.presets, name);
		if (target && target !== preset) {
			setDialogError('A preset named "' + name + '" already exists. Choose another name.');
			dialogInput?.focus();
			return;
		}

		const result = renamePreset(store, preset.name, name);
		if (!persist(result)) {
			setDialogError(STORAGE_MESSAGES.renamed);
			return;
		}

		selectedName = name;
		closeDialog();
		showStatus('Preset renamed to "' + name + '".');
	}

	function startDelete() {
		openDialog('delete');
	}

	function remove() {
		const preset = findSelected();
		if (!preset) return;

		const result = deletePreset(store, preset.name);
		if (!persist(result)) {
			setDialogError(STORAGE_MESSAGES.deleted);
			return;
		}

		selectedName = '';
		closeDialog();
		showStatus('Preset deleted.');
	}

	export function reset() {
		selectedName = '';
		dialogMode = '';
		dialogName = '';
		setDialogError('');
	}
</script>

<details class="card preset-card">
	<summary><h2>Presets</h2></summary>
	<div class="preset-card-body">
		<div class="field">
			<label for="presetSelect">Saved presets</label>
			<select
				id="presetSelect"
				form="calc-form"
				value={selectedName}
				disabled={presets.length === 0}
				onchange={(event) => (selectedName = event.currentTarget.value)}
			>
				<option value="">{placeholderText}</option>
				{#each presets as preset (preset.name)}
					<option value={preset.name}>{preset.name}</option>
				{/each}
			</select>
		</div>

		<span class="hint preset-save-hint" id="hint-savePreset">
			Saved presets stay in this browser. When you select a preset, Save starts with its name.
		</span>

		<div class="toolbar preset-actions">
			<button
				type="button"
				class="btn"
				id="savePresetBtn"
				disabled={!calc.canSave}
				aria-haspopup="dialog"
				aria-describedby="hint-savePreset"
				onclick={startSave}
			>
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
				aria-haspopup="dialog"
				onclick={startRename}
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
				aria-haspopup="dialog"
				onclick={startDelete}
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

{#if dialogMode}
	<dialog
		bind:this={dialogEl}
		class="preset-dialog"
		aria-labelledby="presetDialogTitle"
		onclose={resetDialog}
	>
		<form class="preset-dialog-form" onsubmit={onDialogSubmit}>
			<h2 id="presetDialogTitle">{dialogTitle}</h2>

			{#if dialogMode === 'delete'}
				<p class="preset-dialog-text">
					Delete preset "{selectedPreset?.name}"? This cannot be undone.
				</p>
				<span class="field-error" id="err-presetDialogName" aria-live="polite">
					{dialogError}
				</span>
			{:else}
				<div class="field">
					<label for="presetDialogName">{dialogNameLabel}</label>
					<input
						type="text"
						id="presetDialogName"
						bind:this={dialogInput}
						maxlength="60"
						placeholder="For example: Gravel, dry road"
						aria-describedby="hint-presetDialogName err-presetDialogName"
						aria-invalid={dialogError ? 'true' : undefined}
						class:invalid={Boolean(dialogError)}
						bind:value={dialogName}
						oninput={onDialogInput}
					/>
					<span class="hint" id="hint-presetDialogName">{dialogHint}</span>
					<span class="field-error" id="err-presetDialogName" aria-live="polite">
						{dialogError}
					</span>
				</div>
			{/if}

			<div class="toolbar preset-dialog-actions">
				<button type="submit" class="btn" id="confirmPresetDialogBtn">
					{dialogConfirmLabel}
				</button>
				<button type="button" class="btn" id="cancelPresetDialogBtn" onclick={closeDialog}>
					Cancel
				</button>
			</div>
		</form>
	</dialog>
{/if}
