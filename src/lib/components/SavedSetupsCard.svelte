<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { Save, FolderOpen, Pencil, Trash2, Share2, Copy } from '@lucide/svelte';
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
	import type { SetupStore } from '#lib/saved-setups.js';
	import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';
	import type { CalculatorState } from '#lib/calculator/state.svelte.js';

	type DialogMode = '' | 'save' | 'rename' | 'delete' | 'share';

	let {
		calc,
		onopenform = undefined
	}: { calc: CalculatorState; onopenform?: () => void } = $props();

	const STORAGE_MESSAGES: Record<string, string> = {
		saved: 'Browser storage is unavailable. The setup was not saved.',
		renamed: 'Browser storage is unavailable. The setup was not renamed.',
		deleted: 'Browser storage is unavailable. The setup was not deleted.'
	};

	let store: SetupStore = $state(emptySetupStore());
	let selectedName: string = $state('');
	let status: string = $state('');
	let dialogMode = $state<DialogMode>('');
	let dialogName: string = $state('');
	let dialogError: string = $state('');
	let dialogStatus: string = $state('');
	let shareCode: string = $state('');
	let shareLink: string = $state('');
	let codeInput: string = $state('');
	let codeError: string = $state('');
	let dialogEl: HTMLDialogElement | null = $state(null);
	let dialogInput: HTMLInputElement | null = $state(null);
	let detailsEl: HTMLDetailsElement | null = $state(null);
	let wasShared = false;

	onMount(() => {
		store = readSetupStore();
	});

	$effect(() => {
		if (calc.sharedSetup && !wasShared && detailsEl) {
			wasShared = true;
			detailsEl.open = true;
		} else if (!calc.sharedSetup) {
			wasShared = false;
		}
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
		dialogMode === 'delete'
			? 'Delete setup'
			: dialogMode === 'rename'
				? 'Rename setup'
				: dialogMode === 'share'
					? 'Share setup'
					: 'Save setup'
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

	function showStatus(message: string): void {
		status = message;
		window.setTimeout(() => {
			if (status === message) status = '';
		}, 3000);
	}

	function setDialogError(message: string): void {
		dialogError = message;
	}

	function findSelected() {
		return findSetup(store.setups, selectedName);
	}

	function persist(result: { store: SetupStore; outcome: string }): boolean {
		const written = writeSetupStore(result.store);
		if (!written.ok) {
			showStatus(STORAGE_MESSAGES[result.outcome]);
			return false;
		}
		store = result.store;
		return true;
	}

	function focusFirstInvalid(): void {
		const key = calc.firstInvalidKey;
		if (key) document.getElementById(key)?.focus();
	}

	function formatShareCode(code: string | null): string {
		return code ? (code.match(/.{1,4}/g) ?? []).join('-') : '';
	}

	function extractShareCode(text: string): string {
		const value = text.trim();
		if (value === '') return '';
		try {
			const url = new URL(value);
			return url.searchParams.get('s') ?? value;
		} catch (error) {
			return value;
		}
	}

	function loadFromCode(event: SubmitEvent): void {
		event.preventDefault();
		calc.shareCodeError = '';
		const code = extractShareCode(codeInput);
		if (code === '') {
			codeError = 'Paste a Share code or link.';
			return;
		}

		const setup = decodeShareCode(code);
		if (!setup) {
			codeError = 'This Share code is not valid. Check that you copied all of it.';
			return;
		}

		codeError = '';
		codeInput = '';
		calc.sharedSetup = setup;
		calc.applySetup(setup, { showMissing: false });
		onopenform?.();
		if (detailsEl) detailsEl.open = true;
		showStatus('Share code loaded.');
	}

	function openDialog(mode: DialogMode, name?: string): void {
		const setup = findSelected();
		dialogMode = mode;
		dialogName = name ?? (setup ? setup.name : '');
		dialogStatus = '';
		setDialogError('');
		shareCode = '';
		shareLink = '';

		if (mode === 'share' && setup) {
			const code = encodeShareCode(setup);
			const link = calc.shareUrlForSetup(
				setup,
				window.location.origin,
				window.location.pathname
			);
			if (!code || !link) {
				dialogMode = '';
				showStatus('This setup cannot be shared. Check its values.');
				return;
			}
			shareCode = formatShareCode(code);
			shareLink = link;
		}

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
			if (mode === 'share') {
				document.getElementById('copyShareCodeBtn')?.focus();
				return;
			}
			dialogInput?.focus();
			if (mode === 'rename') dialogInput?.select();
		});
	}

	function resetDialog(): void {
		dialogMode = '';
		dialogName = '';
		dialogStatus = '';
		shareCode = '';
		shareLink = '';
		setDialogError('');
	}

	function closeDialog(): void {
		if (!dialogEl) return;
		if (typeof dialogEl.close === 'function' && dialogEl.open) {
			dialogEl.close();
			return;
		}
		dialogEl.removeAttribute('open');
		resetDialog();
	}

	function onDialogInput(): void {
		setDialogError('');
	}

	function onDialogSubmit(event: SubmitEvent): void {
		event.preventDefault();
		if (dialogMode === 'save') {
			save();
		} else if (dialogMode === 'rename') {
			rename();
		} else if (dialogMode === 'delete') {
			remove();
		} else if (dialogMode === 'share') {
			closeDialog();
		}
	}

	async function copy(text: string, message: string): Promise<void> {
		if (!text) return;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			try {
				await navigator.clipboard.writeText(text);
				dialogStatus = message;
			} catch (error) {
				dialogStatus = 'Copy failed.';
			}
		} else {
			dialogStatus = 'Clipboard is not available.';
		}
	}

	function save(): void {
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
			sameTireWidth: calc.sameTireWidth,
			tireWidthMode: calc.tireWidthMode,
			tireWidthUnit: calc.tireWidthUnit
		});
		if (!persist(result)) {
			setDialogError(STORAGE_MESSAGES.saved);
			return;
		}

		selectedName = name;
		calc.sharedSetup = null;
		closeDialog();
		showStatus(updating ? 'Setup "' + name + '" updated.' : 'Setup "' + name + '" saved.');
	}

	function load(): void {
		const setup = findSelected();
		if (!setup) return;
		calc.sharedSetup = null;
		calc.applySetup(setup);
		onopenform?.();
		showStatus('Setup "' + setup.name + '" loaded.');
	}

	function startSave(): void {
		openDialog('save');
	}

	function startShare(): void {
		openDialog('share');
	}

	function startRename(): void {
		openDialog('rename');
	}

	function rename(): void {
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

	function startDelete(): void {
		openDialog('delete');
	}

	function remove(): void {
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

	function addShared(): void {
		const setup = calc.sharedSetup;
		if (!setup) return;

		const existing = findSetup(store.setups, setup.name);
		if (existing) {
			openDialog('save', setup.name);
			setDialogError('A setup named "' + setup.name + '" already exists. Choose another name.');
			return;
		}

		const result = saveSetup(store, setup);
		if (!persist(result)) {
			showStatus(STORAGE_MESSAGES.saved);
			return;
		}

		selectedName = setup.name;
		calc.sharedSetup = null;
		showStatus('Setup "' + setup.name + '" saved.');
	}

	export function reset(): void {
		selectedName = '';
		dialogMode = '';
		dialogName = '';
		dialogStatus = '';
		shareCode = '';
		shareLink = '';
		setDialogError('');
	}
</script>

<details class="card saved-setup-card" bind:this={detailsEl}>
	<summary><h2>Saved setups</h2></summary>
	<div class="saved-setup-card-body">
		{#if calc.sharedSetup}
			<div class="notice info shared-setup-notice">
				<p>Shared setup "{calc.sharedSetup.name}" loaded.</p>
				<button type="button" class="btn" id="addSharedSetupBtn" onclick={addShared}>
					<Save
						class="btn-icon"
						size={20}
						strokeWidth={1.75}
						aria-hidden="true"
						focusable="false"
					/>
					Add to saved setups
				</button>
			</div>
		{/if}

		<form class="share-code-load" autocomplete="off" onsubmit={loadFromCode}>
			<div class="field">
				<label for="shareCodeInput">Load from Share code</label>
				<input
					type="text"
					id="shareCodeInput"
					bind:value={codeInput}
					placeholder="Paste a code or link"
					autocomplete="off"
					aria-describedby="hint-shareCodeInput err-shareCodeInput"
					aria-invalid={codeError ? 'true' : undefined}
					class:invalid={Boolean(codeError)}
					oninput={() => (codeError = '')}
				/>
				<span class="hint" id="hint-shareCodeInput">
					Paste a code from another rider, or the full link.
				</span>
				<span class="field-error" id="err-shareCodeInput" aria-live="polite">
					{codeError}
				</span>
			</div>

			<div class="toolbar">
				<button type="submit" class="btn" id="loadShareCodeBtn">Load code</button>
			</div>
		</form>

		<div class="field">
			<label for="setupSelect">Saved setups</label>
			<select
				id="setupSelect"
				data-picker-select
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
				id="shareSetupBtn"
				disabled={!hasSelection}
				aria-haspopup="dialog"
				onclick={startShare}
			>
				<Share2
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Share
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

			{#if dialogMode === 'share'}
				<p class="saved-setup-dialog-text">
					Share "{selectedSetup?.name}" with this code. The code holds the setup and does not expire.
				</p>

				<div class="field">
					<label for="shareCode">Share code</label>
					<input
						type="text"
						id="shareCode"
						class="share-code-field"
						readonly
						value={shareCode}
						aria-describedby="hint-shareCode"
					/>
					<span class="hint" id="hint-shareCode">Anyone with this code can load the setup.</span>
				</div>

				<div class="toolbar saved-setup-dialog-actions">
					<button
						type="button"
						class="btn"
						id="copyShareCodeBtn"
						onclick={() => copy(shareCode, 'Share code copied.')}
					>
						<Copy
							class="btn-icon"
							size={20}
							strokeWidth={1.75}
							aria-hidden="true"
							focusable="false"
						/>
						Copy code
					</button>
				</div>

				<!-- The id avoids "share" and "link" because ad blocker cosmetic filters hide such elements. -->
				<div class="field">
					<label for="setupUrl">Share link</label>
					<input
						type="text"
						id="setupUrl"
						class="share-code-field"
						readonly
						value={shareLink}
					/>
				</div>

				<div class="toolbar saved-setup-dialog-actions">
					<button
						type="button"
						class="btn"
						id="copyShareLinkBtn"
						onclick={() => copy(shareLink, 'Share link copied.')}
					>
						<Copy
							class="btn-icon"
							size={20}
							strokeWidth={1.75}
							aria-hidden="true"
							focusable="false"
						/>
						Copy link
					</button>
					<button type="button" class="btn" id="closeShareDialogBtn" onclick={closeDialog}>
						Close
					</button>
				</div>

				<p class="status-msg share-dialog-status" role="status" aria-live="polite">
					{dialogStatus}
				</p>
			{:else if dialogMode === 'delete'}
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
						aria-describedby={dialogError
							? 'err-setupDialogName'
							: 'hint-setupDialogName err-setupDialogName'}
						aria-invalid={dialogError ? 'true' : undefined}
						class:invalid={Boolean(dialogError)}
						bind:value={dialogName}
						oninput={onDialogInput}
					/>
					{#if !dialogError}
						<span class="hint" id="hint-setupDialogName">{dialogHint}</span>
					{/if}
					<span class="field-error" id="err-setupDialogName" aria-live="polite">
						{dialogError}
					</span>
				</div>
			{/if}

			{#if dialogMode !== 'share'}
				<div class="toolbar saved-setup-dialog-actions">
					<button type="submit" class="btn" id="confirmSetupDialogBtn">
						{dialogConfirmLabel}
					</button>
					<button type="button" class="btn" id="cancelSetupDialogBtn" onclick={closeDialog}>
						Cancel
					</button>
				</div>
			{/if}
		</form>
	</dialog>
{/if}
