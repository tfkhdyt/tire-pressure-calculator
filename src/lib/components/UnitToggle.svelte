<script lang="ts">
	import type { UnitOption } from '#lib/units.js';

	const TIRE_WIDTH_OPTIONS: UnitOption[] = [
		{ value: 'mm', short: 'mm', label: 'Millimetres' },
		{ value: 'in', short: 'in', label: 'Inches' }
	];

	let {
		value = 'mm',
		onChange = undefined,
		name = 'tireWidthUnit',
		ariaLabel = 'Tire width unit',
		options = TIRE_WIDTH_OPTIONS
	}: {
		value?: string;
		onChange?: (value: string) => void;
		name?: string;
		ariaLabel?: string;
		options?: UnitOption[];
	} = $props();
</script>

<div class="unit-toggle" role="radiogroup" aria-label={ariaLabel}>
	{#each options as option (option.value)}
		<label class="unit-option" class:selected={value === option.value}>
			<input
				type="radio"
				class="visually-hidden"
				{name}
				value={option.value}
				checked={value === option.value}
				onchange={() => onChange?.(option.value)}
			/>
			<span aria-hidden="true">{option.short}</span>
			<span class="visually-hidden">{option.label}</span>
		</label>
	{/each}
</div>
