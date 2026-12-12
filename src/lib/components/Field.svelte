<script>
	import { tooltip, toggleTip } from '#lib/tooltip.svelte.js';
	import { LL, locale } from '#lib/i18n/i18n-svelte.js';

	let {
		id,
		label,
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
		value = $bindable(''),
		children
	} = $props();

	const describedby = $derived(
		[hint ? `hint-${id}` : '', tip ? `tip-${id}` : ''].filter(Boolean).join(' ')
	);
	const open = $derived(tooltip.open === id);
	const inputType = $derived(
		type === 'number' && ($locale === 'id' || String(value).includes(',')) ? 'text' : type
	);
</script>

<div class="field">
	<div class="label-row">
		<label for={id}>
			{label}{#if required}<span class="req" aria-hidden="true">*</span><span class="visually-hidden">{$LL.common.required()}</span>{/if}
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
					<span aria-hidden="true">?</span><span class="visually-hidden">{$LL.common.helpFor({ label: help || label })}</span>
				</button>
				<span class="tip-bubble" id="tip-{id}" role="tooltip">{tip}</span>
			</span>
		{/if}
	</div>

	{#if type === 'number'}
		<input
			type={inputType}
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
	{:else}
		<select
			id={id}
			bind:value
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
