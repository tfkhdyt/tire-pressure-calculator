<script lang="ts">
	let {
		value = 'mm',
		onChange = undefined
	}: { value?: string; onChange?: (value: string) => void } = $props();
</script>

<div class="unit-toggle" role="radiogroup" aria-label="Tire width unit">
	<label class="unit-option" class:selected={value === 'mm'}>
		<input
			type="radio"
			class="visually-hidden"
			name="tireWidthUnit"
			value="mm"
			checked={value === 'mm'}
			onchange={() => onChange?.('mm')}
		/>
		<span aria-hidden="true">mm</span>
		<span class="visually-hidden">Millimetres</span>
	</label>
	<label class="unit-option" class:selected={value === 'in'}>
		<input
			type="radio"
			class="visually-hidden"
			name="tireWidthUnit"
			value="in"
			checked={value === 'in'}
			onchange={() => onChange?.('in')}
		/>
		<span aria-hidden="true">in</span>
		<span class="visually-hidden">Inches</span>
	</label>
</div>
