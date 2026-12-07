<script>
	import { onMount, tick } from 'svelte';
	import { Save, FolderOpen, Pencil, Trash2 } from '@lucide/svelte';
	import {
		deleteSetup,
		emptySetupStore,
		findSetup,
		nameError,
		readSetupStore,
		renameSetup,
		saveSetup,
		writeSetupStore
	} from '#lib/saved-setups.js';

	let { calc } = $props();

	const STORAGE_MESSAGES = {
		saved: 'Browser storage is unavailable. The setup was not saved.',
		renamed: 'Browser storage is unavailable. The setup was not renamed.',
		deleted: 'Browser storage is unavailable. The setup was not deleted.'
	};

	let store = $state(emptySetupStore());
	let selectedName = $state('');
	let status = $state('');
	let dialogMode = $state('');
	let dialogName = $state('');
	let dialogError = $state('');
	let dialogEl = $state(null);
	let dialogInput = $state(null);

	onMount(() => {
		store = readSetupStore();
	});

	const setups = $derived(store.setups);
	const hasSelection = $derived(
		selectedName !== '' && setups.some((setup) => setup.name === selectedName)
	);
	const selectedSetup = $derived(findSetup(setups, selectedName));
	const placeholderText = $derived(
		setups.length === 0 ? 'No saved setups yet' : 'Select a saved setup...'
	);
	const dialogTitle = $derived(
		dialogMode === 'delete' ? 'Delete setup' : dialogMode === 'rename' ? 'Rename setup' : 'Save setup'
	);
	const dialogNameLabel = $derived(dialogMode === 'rename' ? 'New setup name' : 'Setup name');
	const dialogExisting = $derived(findSetup(setups, dialogName));
	const dialogWillUpdate = $derived(
		dialogMode === 'save' && Boolean(dialogExisting && dialogExisting === selectedSetup)
	);
	const dialogHint = $derived.by(() => {
		if (dialogMode === 'rename') return 'The new name must not match another saved setup.';
		if (dialogName.trim() === '') return 'Enter a name to save the current inputs as a new setup.';
		if (dialogWillUpdate) return 'Saving replaces the stored inputs of this setup.';
		if (dialogExisting) return 'This name belongs to another saved setup. Choose another name.';
		return 'Saving creates a new setup.';
	});
	const dialogConfirmLabel = $derived(
		dialogMode === 'delete' ? 'Delete' : dialogMode === 'rename' ? 'Rename' : 'Save'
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
		return findSetup(store.setups, selectedName);
	}

	function persist(result) {
		const written = writeSetupStore(result.store);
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
		const setup = findSelected();
		dialogMode = mode;
		dialogName = setup ? setup.name : '';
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
				document.getElementById('cancelSetupDialogBtn')?.focus();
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
			setDialogError('Enter a name for this setup.');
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

		const existing = findSetup(store.setups, name);
		const updating = Boolean(existing && existing === selectedSetup);
		if (existing && !updating) {
			setDialogError('A setup named "' + name + '" already exists. Choose another name.');
			dialogInput?.focus();
			return;
		}

		const result = saveSetup(store, {
			name,
			values: calc.setupValues(),
			sameTireWidth: calc.sameTireWidth
		});
		if (!persist(result)) {
			setDialogError(STORAGE_MESSAGES.saved);
			return;
		}

		selectedName = name;
		closeDialog();
		showStatus(updating ? 'Setup "' + name + '" updated.' : 'Setup "' + name + '" saved.');
	}

	function load() {
		const setup = findSelected();
		if (!setup) return;
		calc.toolbarStatus = '';
		calc.applySetup(setup);
		showStatus('Setup "' + setup.name + '" loaded.');
	}

	function startSave() {
		openDialog('save');
	}

	function startRename() {
		openDialog('rename');
	}

	function rename() {
		const setup = findSelected();
		if (!setup) return;

		const name = dialogName.trim();
		if (name === '') {
			setDialogError('Enter a new name for this setup.');
			dialogInput?.focus();
			return;
		}

		const lengthError = nameError(name);
		if (lengthError) {
			setDialogError(lengthError);
			dialogInput?.focus();
			return;
		}

		if (name.toLowerCase() === setup.name.toLowerCase()) {
			closeDialog();
			showStatus('The name is unchanged.');
			return;
		}

		const target = findSetup(store.setups, name);
		if (target && target !== setup) {
			setDialogError('A setup named "' + name + '" already exists. Choose another name.');
			dialogInput?.focus();
			return;
		}

		const result = renameSetup(store, setup.name, name);
		if (!persist(result)) {
			setDialogError(STORAGE_MESSAGES.renamed);
			return;
		}

		selectedName = name;
		closeDialog();
		showStatus('Setup renamed to "' + name + '".');
	}

	function startDelete() {
		openDialog('delete');
	}

	function remove() {
		const setup = findSelected();
		if (!setup) return;

		const result = deleteSetup(store, setup.name);
		if (!persist(result)) {
			setDialogError(STORAGE_MESSAGES.deleted);
			return;
		}

		selectedName = '';
		closeDialog();
		showStatus('Setup deleted.');
	}

	export function reset() {
		selectedName = '';
		dialogMode = '';
		dialogName = '';
		setDialogError('');
	}
</script>

<details class="card saved-setup-card">
	<summary><h2>Saved setups</h2></summary>
	<div class="saved-setup-card-body">
		<div class="field">
			<label for="setupSelect">Saved setups</label>
			<select
				id="setupSelect"
				form="calc-form"
				value={selectedName}
				disabled={setups.length === 0}
				onchange={(event) => (selectedName = event.currentTarget.value)}
			>
				<option value="">{placeholderText}</option>
				{#each setups as setup (setup.name)}
					<option value={setup.name}>{setup.name}</option>
				{/each}
			</select>
		</div>

		<span class="hint saved-setup-save-hint" id="hint-saveSetup">
			Saved setups stay in this browser. When you select a saved setup, Save starts with its name.
		</span>

		<div class="toolbar saved-setup-actions">
			<button
				type="button"
				class="btn"
				id="saveSetupBtn"
				disabled={!calc.canSave}
				aria-haspopup="dialog"
				aria-describedby="hint-saveSetup"
				onclick={startSave}
			>
				<Save class="btn-icon" size={20} strokeWidth={1.75} aria-hidden="true" focusable="false" />
				Save
			</button>
			<button type="button" class="btn" id="loadSetupBtn" disabled={!hasSelection} onclick={load}>
				<FolderOpen
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Load
			</button>
			<button
				type="button"
				class="btn"
				id="renameSetupBtn"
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
				Rename
			</button>
			<button
				type="button"
				class="btn"
				id="deleteSetupBtn"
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
				Delete
			</button>
		</div>

		<p class="status-msg saved-setup-status" id="setupStatus" role="status" aria-live="polite">
			{status}
		</p>
	</div>
</details>

{#if dialogMode}
	<dialog
		bind:this={dialogEl}
		class="saved-setup-dialog"
		aria-labelledby="setupDialogTitle"
		onclose={resetDialog}
	>
		<form class="saved-setup-dialog-form" onsubmit={onDialogSubmit}>
			<h2 id="setupDialogTitle">{dialogTitle}</h2>

			{#if dialogMode === 'delete'}
				<p class="saved-setup-dialog-text">
					Delete setup "{selectedSetup?.name}"? This cannot be undone.
				</p>
				<span class="field-error" id="err-setupDialogName" aria-live="polite">
					{dialogError}
				</span>
			{:else}
				<div class="field">
					<label for="setupDialogName">{dialogNameLabel}</label>
					<input
						type="text"
						id="setupDialogName"
						bind:this={dialogInput}
						maxlength="60"
						placeholder="For example: Gravel, dry road"
						aria-describedby="hint-setupDialogName err-setupDialogName"
						aria-invalid={dialogError ? 'true' : undefined}
						class:invalid={Boolean(dialogError)}
						bind:value={dialogName}
						oninput={onDialogInput}
					/>
					<span class="hint" id="hint-setupDialogName">{dialogHint}</span>
					<span class="field-error" id="err-setupDialogName" aria-live="polite">
						{dialogError}
					</span>
				</div>
			{/if}

			<div class="toolbar saved-setup-dialog-actions">
				<button type="submit" class="btn" id="confirmSetupDialogBtn">{dialogConfirmLabel}</button>
				<button type="button" class="btn" id="cancelSetupDialogBtn" onclick={closeDialog}>
					Cancel
				</button>
			</div>
		</form>
	</dialog>
{/if}
