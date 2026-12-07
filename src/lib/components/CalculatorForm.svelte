<script>
	import { tick } from 'svelte';
	import { Calculator, Eraser } from '@lucide/svelte';
	import Field from './Field.svelte';
	import { FIELD_META, SELECT_OPTIONS } from '#lib/calculator/fields.js';

	let { calc, onclear } = $props();

	async function onSubmit(event) {
		event.preventDefault();
		calc.submit();
		await tick();
		const key = calc.firstInvalidKey;
		if (key) document.getElementById(key)?.focus();
	}
</script>

<form
	id="calc-form"
	class="inputs-panel"
	autocomplete="off"
	novalidate
	onsubmit={onSubmit}
	oninput={(event) => calc.onInput(event.target.id)}
	onchange={(event) => calc.onInput(event.target.id)}
>
	<section class="card">
		<h2>Bicycle and Road Setup</h2>
		<div class="grid-2">
			<h3 class="group-heading">Load and bike</h3>

			<Field
				id="totalWeight"
				label={FIELD_META.totalWeight.label}
				help={FIELD_META.totalWeight.help}
				tip={FIELD_META.totalWeight.tip}
				hint={FIELD_META.totalWeight.hint}
				required
				type="number"
				min={FIELD_META.totalWeight.min}
				max={FIELD_META.totalWeight.max}
				step={FIELD_META.totalWeight.step}
				placeholder={FIELD_META.totalWeight.placeholder}
				inputmode={FIELD_META.totalWeight.inputmode}
				bind:value={calc.values.totalWeight}
				invalid={calc.isInvalid('totalWeight', true)}
				error={calc.errors.totalWeight ?? ''}
			/>

			<Field
				id="bikeType"
				label={FIELD_META.bikeType.label}
				tip={FIELD_META.bikeType.tip}
				required
				placeholder="Select..."
				options={SELECT_OPTIONS.bikeType}
				bind:value={calc.values.bikeType}
				invalid={calc.isInvalid('bikeType', true)}
				error={calc.errors.bikeType ?? ''}
			/>

			<Field
				id="wheelSize"
				label={FIELD_META.wheelSize.label}
				tip={FIELD_META.wheelSize.tip}
				required
				placeholder="Select..."
				options={SELECT_OPTIONS.wheelSize}
				bind:value={calc.values.wheelSize}
				invalid={calc.isInvalid('wheelSize', true)}
				error={calc.errors.wheelSize ?? ''}
			/>

			<Field
				id="rimInternalWidth"
				label={FIELD_META.rimInternalWidth.label}
				help={FIELD_META.rimInternalWidth.help}
				tip={FIELD_META.rimInternalWidth.tip}
				hint={FIELD_META.rimInternalWidth.hint}
				type="number"
				min={FIELD_META.rimInternalWidth.min}
				max={FIELD_META.rimInternalWidth.max}
				step={FIELD_META.rimInternalWidth.step}
				placeholder={FIELD_META.rimInternalWidth.placeholder}
				inputmode={FIELD_META.rimInternalWidth.inputmode}
				bind:value={calc.values.rimInternalWidth}
				invalid={calc.isInvalid('rimInternalWidth', false)}
				error={calc.errors.rimInternalWidth ?? ''}
			/>

			<h3 class="group-heading">Tires</h3>

			<Field
				id="tireWidthFront"
				label={calc.sameTireWidth
					? FIELD_META.tireWidthFront.label
					: FIELD_META.tireWidthFront.labelWhenSplit}
				help={FIELD_META.tireWidthFront.help}
				tip={FIELD_META.tireWidthFront.tip}
				hint={FIELD_META.tireWidthFront.hint}
				required
				type="number"
				min={FIELD_META.tireWidthFront.min}
				max={FIELD_META.tireWidthFront.max}
				step={FIELD_META.tireWidthFront.step}
				placeholder={FIELD_META.tireWidthFront.placeholder}
				inputmode={FIELD_META.tireWidthFront.inputmode}
				bind:value={calc.values.tireWidthFront}
				invalid={calc.isInvalid('tireWidthFront', true)}
				error={calc.errors.tireWidthFront ?? ''}
			>
				<label class="check-row" for="sameTireWidth">
					<input
						type="checkbox"
						id="sameTireWidth"
						bind:checked={calc.sameTireWidth}
						onchange={() => calc.onInput('tireWidthRear')}
					/>
					Same width front and rear
				</label>
			</Field>

			{#if !calc.sameTireWidth}
				<Field
					id="tireWidthRear"
					label={FIELD_META.tireWidthRear.label}
					help={FIELD_META.tireWidthRear.help}
					tip={FIELD_META.tireWidthRear.tip}
					required
					type="number"
					min={FIELD_META.tireWidthRear.min}
					max={FIELD_META.tireWidthRear.max}
					step={FIELD_META.tireWidthRear.step}
					placeholder={FIELD_META.tireWidthRear.placeholder}
					inputmode={FIELD_META.tireWidthRear.inputmode}
					bind:value={calc.values.tireWidthRear}
					invalid={calc.isInvalid('tireWidthRear', true)}
					error={calc.errors.tireWidthRear ?? ''}
				/>
			{/if}

			<Field
				id="tubeType"
				label={FIELD_META.tubeType.label}
				tip={FIELD_META.tubeType.tip}
				required
				placeholder="Select..."
				options={SELECT_OPTIONS.tubeType}
				bind:value={calc.values.tubeType}
				invalid={calc.isInvalid('tubeType', true)}
				error={calc.errors.tubeType ?? ''}
			/>

			<h3 class="group-heading">Road and priority</h3>

			<Field
				id="surface"
				label={FIELD_META.surface.label}
				tip={FIELD_META.surface.tip}
				required
				placeholder="Select..."
				options={SELECT_OPTIONS.surface}
				bind:value={calc.values.surface}
				invalid={calc.isInvalid('surface', true)}
				error={calc.errors.surface ?? ''}
			/>

			<Field
				id="priority"
				label={FIELD_META.priority.label}
				tip={FIELD_META.priority.tip}
				required
				placeholder="Select..."
				options={SELECT_OPTIONS.priority}
				bind:value={calc.values.priority}
				invalid={calc.isInvalid('priority', true)}
				error={calc.errors.priority ?? ''}
			/>

			<Field
				id="unit"
				label={FIELD_META.unit.label}
				tip={FIELD_META.unit.tip}
				required
				placeholder="Select..."
				options={SELECT_OPTIONS.unit}
				bind:value={calc.values.unit}
				invalid={calc.isInvalid('unit', true)}
				error={calc.errors.unit ?? ''}
			/>
		</div>

		<div class="toolbar form-actions">
			<button type="submit" class="btn" id="calculateBtn" disabled={!calc.canCalculate}>
				<Calculator
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Calculate
			</button>
			<button type="button" class="btn" id="resetBtn" onclick={onclear}>
				<Eraser class="btn-icon" size={20} strokeWidth={1.75} aria-hidden="true" focusable="false" />
				Clear All
			</button>
		</div>
	</section>
</form>
