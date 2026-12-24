<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tooltip, toggleTip } from '#lib/tooltip.svelte.js';
	import type { SelectOption } from '#lib/calculator/fields.js';

	let {
		id,
		label,
		class: className = '',
		help = '',
		tip = '',
		hint = '',
		required = false,
		invalid = false,
		error = '',
		type = 'select',
		options = [],
		placeholder = '',
		min,
		max,
		step,
		inputmode,
		onchange = undefined,
		addon = undefined,
		value = $bindable(''),
		children = undefined
	}: {
		id: string;
		label: string;
		class?: string;
		help?: string;
		tip?: string;
		hint?: string;
		required?: boolean;
		invalid?: boolean;
		error?: string;
		type?: 'select' | 'number';
		options?: SelectOption[];
		placeholder?: string;
		min?: number;
		max?: number;
		step?: number;
		inputmode?: 'decimal' | 'numeric' | 'text' | 'search' | 'email' | 'tel' | 'url' | 'none';
		onchange?: (event: Event) => void;
		addon?: Snippet;
		value?: string;
		children?: Snippet;
	} = $props();

	const describedby = $derived(
		[hint ? `hint-${id}` : '', tip ? `tip-${id}` : ''].filter(Boolean).join(' ')
	);
	const open = $derived(tooltip.open === id);
</script>

<div class="field {className}">
	<div class="label-row">
		<label for={id}>
			{label}{#if required}<span class="req" aria-hidden="true">*</span><span class="visually-hidden">{' (required)'}</span>{/if}
		</label>
		{#if tip}
			<span class="tip-wrap" class:open>
				<button
					type="button"
					class="tip-btn"
					tabindex="-1"
					aria-expanded={open}
					aria-controls="tip-{id}"
					onclick={(event) => {
						event.stopPropagation();
						toggleTip(id);
					}}
				>
					<span aria-hidden="true">?</span><span class="visually-hidden">Help for {help || label}</span>
				</button>
				<span class="tip-bubble" id="tip-{id}" role="tooltip">{tip}</span>
			</span>
		{/if}
	</div>

	{#if type === 'number'}
		<div class="input-row">
			<input
				type="number"
				id={id}
				bind:value
				{inputmode}
				{min}
				{max}
				{step}
				{placeholder}
				required={required}
				aria-required={required ? 'true' : undefined}
				aria-invalid={invalid ? 'true' : undefined}
				aria-describedby={describedby || undefined}
				class:invalid
			/>
			{@render addon?.()}
		</div>
	{:else}
		<select
			id={id}
			bind:value
			onchange={(event) => onchange?.(event)}
			required={required}
			aria-required={required ? 'true' : undefined}
			aria-invalid={invalid ? 'true' : undefined}
			aria-describedby={describedby || undefined}
			class:invalid
		>
			{#if placeholder}
				<option value="">{placeholder}</option>
			{/if}
			{#each options as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	{/if}

	{#if hint}
		<span class="hint" id="hint-{id}">{hint}</span>
	{/if}

	{@render children?.()}

	<span class="field-error" id="err-{id}" aria-live="polite">{error}</span>
</div>
