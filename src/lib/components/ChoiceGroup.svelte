<script lang="ts">
	import { Check } from '@lucide/svelte';
	import { tooltip, toggleTip } from '#lib/tooltip.svelte.js';
	import type { ChoiceOption } from '#lib/calculator/options.js';

	let {
		id,
		label,
		tip = '',
		required = false,
		invalid = false,
		error = '',
		variant = 'cards',
		columns = 'two',
		options = [],
		value = '',
		photos = false,
		onChange = undefined
	}: {
		id: string;
		label: string;
		tip?: string;
		required?: boolean;
		invalid?: boolean;
		error?: string;
		variant?: 'cards' | 'tiles' | 'chips' | 'segmented';
		columns?: string;
		options?: ChoiceOption[];
		value?: string;
		photos?: boolean;
		onChange?: (value: string) => void;
	} = $props();

	const open = $derived(tooltip.open === id);
	const groupClass = $derived(
		variant === 'segmented'
			? 'segmented'
			: `choice-grid choice-grid--${variant} choice-grid--${columns}`
	);
	const tipId = $derived('tip-' + id);
	const errorId = $derived('err-' + id);
</script>

<div class="field choice-group" class:invalid>
	<div class="label-row">
		<span class="field-label" id={id + 'Label'}>
			{label}{#if required}<span class="req" aria-hidden="true">*</span><span
					class="visually-hidden"> (required)</span
				>{/if}
		</span>
		{#if tip}
			<span class="tip-wrap" class:open>
				<button
					type="button"
					class="tip-btn"
					tabindex="-1"
					aria-expanded={open}
					aria-controls={tipId}
					onclick={(event) => {
						event.stopPropagation();
						toggleTip(id);
					}}
				>
					<span aria-hidden="true">?</span>
					<span class="visually-hidden">Help for {label}</span>
				</button>
				<span class="tip-bubble" id={tipId} role="tooltip">{tip}</span>
			</span>
		{/if}
	</div>

	<div
		class={groupClass}
		role="radiogroup"
		aria-labelledby={id + 'Label'}
		aria-describedby={tip ? tipId : undefined}
		aria-required={required ? 'true' : undefined}
		aria-invalid={invalid ? 'true' : undefined}
	>
		{#each options as option, index (option.value)}
			{#if variant === 'segmented'}
				<label class="segment" class:selected={value === option.value}>
					<input
						type="radio"
						class="visually-hidden"
						id={index === 0 ? id : `${id}-${option.value}`}
						name={id}
						value={option.value}
						checked={value === option.value}
						onchange={() => onChange?.(option.value)}
					/>
					{#if option.icon}
						{@const Icon = option.icon}
						<span class="segment-icon" aria-hidden="true">
							<Icon size={16} strokeWidth={1.75} />
						</span>
					{/if}
					<span class="segment-title">{option.title}</span>
					{#if option.subtitle}
						<span class="segment-subtitle">{option.subtitle}</span>
					{/if}
				</label>
			{:else if variant === 'cards'}
				<label
					class="choice-card"
					class:selected={value === option.value}
					class:has-photo={photos && option.photo}
				>
					<input
						type="radio"
						class="visually-hidden"
						id={index === 0 ? id : `${id}-${option.value}`}
						name={id}
						value={option.value}
						checked={value === option.value}
						onchange={() => onChange?.(option.value)}
					/>
					<span class="choice-body">
						{#if option.icon}
							{@const Icon = option.icon}
							<span class="choice-icon" aria-hidden="true">
								<Icon size={18} strokeWidth={1.75} />
							</span>
						{/if}
						<span class="choice-copy">
							<strong>{option.title}</strong>
							{#if option.subtitle}
								<span>{option.subtitle}</span>
							{/if}
						</span>
						<span class="choice-check" aria-hidden="true">
							{#if value === option.value}
								<Check size={14} strokeWidth={2} />
							{/if}
						</span>
					</span>
					{#if photos && option.photo}
						<img
							class="choice-photo"
							src={option.photo.src}
							alt={option.photo.alt}
							loading="lazy"
							decoding="async"
						/>
					{/if}
				</label>
			{:else if variant === 'tiles'}
				<label
					class="choice-tile"
					class:selected={value === option.value}
					class:has-photo={photos && option.photo}
				>
					<input
						type="radio"
						class="visually-hidden"
						id={index === 0 ? id : `${id}-${option.value}`}
						name={id}
						value={option.value}
						checked={value === option.value}
						onchange={() => onChange?.(option.value)}
					/>
					<span class="choice-body">
						{#if option.icon}
							{@const Icon = option.icon}
							<span class="tile-icon" aria-hidden="true">
								<Icon size={16} strokeWidth={1.75} />
							</span>
						{/if}
						<span class="tile-copy">
							<strong>{option.title}</strong>
							{#if option.subtitle}
								<span>{option.subtitle}</span>
							{/if}
						</span>
					</span>
					{#if photos && option.photo}
						<img
							class="choice-photo"
							src={option.photo.src}
							alt={option.photo.alt}
							loading="lazy"
							decoding="async"
						/>
					{/if}
				</label>
			{:else}
				<label
					class="choice-chip"
					class:selected={value === option.value}
					class:has-photo={photos && option.photo}
				>
					<input
						type="radio"
						class="visually-hidden"
						id={index === 0 ? id : `${id}-${option.value}`}
						name={id}
						value={option.value}
						checked={value === option.value}
						onchange={() => onChange?.(option.value)}
					/>
					<span class="choice-body">
						<span class="chip-title">{option.title}</span>
						{#if option.subtitle}
							<span class="chip-subtitle">{option.subtitle}</span>
						{/if}
					</span>
					{#if photos && option.photo}
						<img
							class="choice-photo"
							src={option.photo.src}
							alt={option.photo.alt}
							loading="lazy"
							decoding="async"
						/>
					{/if}
				</label>
			{/if}
		{/each}
	</div>

	<span class="field-error" id={errorId} aria-live="polite">{error}</span>
</div>
