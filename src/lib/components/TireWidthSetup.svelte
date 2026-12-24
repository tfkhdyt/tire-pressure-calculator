<script lang="ts">
	import { Ruler, RulerDimensionLine } from '@lucide/svelte';
	import ChoiceGroup from './ChoiceGroup.svelte';
	import { FIELD_META } from '#lib/calculator/fields.js';
	import type { CalculatorState } from '#lib/calculator/state.svelte.js';

	let { calc }: { calc: CalculatorState } = $props();

	const modeOptions = [
		{
			value: 'nominal',
			title: 'Nominal width',
			subtitle: 'From the tire sidewall',
			icon: Ruler
		},
		{
			value: 'measured',
			title: 'Measured width',
			subtitle: 'From the mounted casing',
			icon: RulerDimensionLine
		}
	];
</script>

<div class="tire-width-setup">
	<ChoiceGroup
		id="tireWidthMode"
		label={FIELD_META.tireWidthMode.label}
		tip={FIELD_META.tireWidthMode.tip}
		options={modeOptions}
		variant="cards"
		value={calc.tireWidthMode}
		onChange={(value) => calc.setTireWidthMode(value)}
	/>
</div>
