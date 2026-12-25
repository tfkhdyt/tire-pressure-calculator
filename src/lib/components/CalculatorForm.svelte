<script lang="ts">
	import { tick } from 'svelte';
	import { Calculator, Compass, Eraser } from '@lucide/svelte';
	import ChoiceGroup from './ChoiceGroup.svelte';
	import Field from './Field.svelte';
	import TireWidthSetup from './TireWidthSetup.svelte';
	import UnitToggle from './UnitToggle.svelte';
	import {
		bikeTypeOptions,
		conditionOptions,
		priorityOptions,
		surfaceOptions,
		tubeTypeOptions,
		wheelSizeOptions
	} from '#lib/calculator/options.js';
	import {
		FIELD_META,
		tireWidthLabel,
		totalWeightHint,
		totalWeightLabel,
		weightDisplayRule,
		widthDisplayRule
	} from '#lib/calculator/fields.js';
	import { WEIGHT_UNIT_OPTIONS } from '#lib/units.js';
	import type { CalculatorState } from '#lib/calculator/state.svelte.js';

	let {
		calc,
		onclear,
		onguided
	}: { calc: CalculatorState; onclear: () => void; onguided: () => void } = $props();

	function choose(key: string, value: string): void {
		calc.values[key] = value;
		calc.onInput(key);
	}

	function onFieldInput(event: Event): void {
		if (event.target instanceof HTMLElement) {
			calc.onInput(event.target.id);
		}
	}

	const frontKey = $derived(
		calc.tireWidthMode === 'measured' ? 'measuredWidthFront' : 'tireWidthFront'
	);
	const rearKey = $derived(
		calc.tireWidthMode === 'measured' ? 'measuredWidthRear' : 'tireWidthRear'
	);
	const frontLabel = $derived(
		tireWidthLabel(frontKey, {
			sameTireWidth: calc.sameTireWidth,
			unit: calc.tireWidthUnit
		})
	);
	const rearLabel = $derived(
		tireWidthLabel(rearKey, {
			sameTireWidth: calc.sameTireWidth,
			unit: calc.tireWidthUnit
		})
	);
	const frontDisplay = $derived(widthDisplayRule(frontKey, calc.tireWidthUnit));
	const rearDisplay = $derived(widthDisplayRule(rearKey, calc.tireWidthUnit));
	const weightDisplay = $derived(weightDisplayRule(calc.weightUnit));
	const weightLabel = $derived(totalWeightLabel(calc.weightUnit));
	const weightHint = $derived(totalWeightHint(calc.weightUnit));

	async function onSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		calc.submit();
		await tick();
		const key = calc.firstInvalidKey;
		if (key) document.getElementById(key)?.focus();
	}
</script>

{#snippet sameWidthCheckbox()}
	<label class="check-row" for="sameTireWidth">
		<input
			type="checkbox"
			id="sameTireWidth"
			bind:checked={calc.sameTireWidth}
			onchange={() => {
				calc.onInput('tireWidthRear');
				calc.onInput('measuredWidthRear');
			}}
		/>
		Same width front and rear
	</label>
{/snippet}

<form
	id="calc-form"
	class="inputs-panel"
	autocomplete="off"
	novalidate
	onsubmit={onSubmit}
	oninput={onFieldInput}
	onchange={onFieldInput}
>
	<section class="card">
		<div class="card-header">
			<h2 id="formHeading" tabindex="-1">Bicycle and Road Setup</h2>
			<button type="button" class="btn guided-mode-btn" id="useGuidedModeBtn" onclick={onguided}>
				<Compass
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Use Guided mode
			</button>
		</div>
		<div class="grid-2">
			<h3 class="group-heading">Load and bike</h3>

			<Field
				id="totalWeight"
				label={weightLabel}
				help={FIELD_META.totalWeight.help}
				tip={FIELD_META.totalWeight.tip}
				hint={weightHint}
				required
				type="number"
				min={weightDisplay.min}
				max={weightDisplay.max}
				step={weightDisplay.step}
				placeholder={weightDisplay.placeholder}
				inputmode={FIELD_META.totalWeight.inputmode}
				bind:value={calc.values.totalWeight}
				invalid={calc.isInvalid('totalWeight', true)}
				error={calc.errors.totalWeight ?? ''}
			>
				{#snippet addon()}
					<UnitToggle
						value={calc.weightUnit}
						onChange={(value) => calc.setWeightUnit(value)}
						name="weightUnit"
						ariaLabel="Weight unit"
						options={WEIGHT_UNIT_OPTIONS}
					/>
				{/snippet}
			</Field>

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

			<ChoiceGroup
				id="bikeType"
				label={FIELD_META.bikeType.label}
				tip={FIELD_META.bikeType.tip}
				required
				options={bikeTypeOptions}
				variant="tiles"
				value={calc.values.bikeType}
				onChange={(value) => choose('bikeType', value)}
				invalid={calc.isInvalid('bikeType', true)}
				error={calc.errors.bikeType ?? ''}
			/>

			<ChoiceGroup
				id="wheelSize"
				label={FIELD_META.wheelSize.label}
				tip={FIELD_META.wheelSize.tip}
				required
				options={wheelSizeOptions}
				variant="chips"
				value={calc.values.wheelSize}
				onChange={(value) => choose('wheelSize', value)}
				invalid={calc.isInvalid('wheelSize', true)}
				error={calc.errors.wheelSize ?? ''}
			/>

			<h3 class="group-heading">Tires</h3>

			<TireWidthSetup {calc} />

			{#if calc.tireWidthMode === 'nominal'}
				<Field
					id="tireWidthFront"
					class={calc.sameTireWidth ? 'field-full' : ''}
					label={frontLabel}
					help={FIELD_META.tireWidthFront.help}
					tip={FIELD_META.tireWidthFront.tip}
					hint={FIELD_META.tireWidthFront.hint}
					required
					type="number"
					min={frontDisplay.min}
					max={frontDisplay.max}
					step={frontDisplay.step}
					placeholder={frontDisplay.placeholder}
					inputmode={FIELD_META.tireWidthFront.inputmode}
					bind:value={calc.values.tireWidthFront}
					invalid={calc.isInvalid('tireWidthFront', true)}
					error={calc.errors.tireWidthFront ?? ''}
				>
					{#snippet addon()}
						<UnitToggle
							value={calc.tireWidthUnit}
							onChange={(value) => calc.setTireWidthUnit(value)}
						/>
					{/snippet}
					{@render sameWidthCheckbox()}
				</Field>

				{#if !calc.sameTireWidth}
					<Field
						id="tireWidthRear"
						label={rearLabel}
						help={FIELD_META.tireWidthRear.help}
						tip={FIELD_META.tireWidthRear.tip}
						hint={FIELD_META.tireWidthRear.hint}
						required
						type="number"
						min={rearDisplay.min}
						max={rearDisplay.max}
						step={rearDisplay.step}
						placeholder={rearDisplay.placeholder}
						inputmode={FIELD_META.tireWidthRear.inputmode}
						bind:value={calc.values.tireWidthRear}
						invalid={calc.isInvalid('tireWidthRear', true)}
						error={calc.errors.tireWidthRear ?? ''}
					/>
				{/if}
			{:else}
				<Field
					id="measuredWidthFront"
					class={calc.sameTireWidth ? 'field-full' : ''}
					label={frontLabel}
					help={FIELD_META.measuredWidthFront.help}
					tip={FIELD_META.measuredWidthFront.tip}
					hint={FIELD_META.measuredWidthFront.hint}
					required
					type="number"
					min={frontDisplay.min}
					max={frontDisplay.max}
					step={frontDisplay.step}
					placeholder={frontDisplay.placeholder}
					inputmode={FIELD_META.measuredWidthFront.inputmode}
					bind:value={calc.values.measuredWidthFront}
					invalid={calc.isInvalid('measuredWidthFront', true)}
					error={calc.errors.measuredWidthFront ?? ''}
				>
					{#snippet addon()}
						<UnitToggle
							value={calc.tireWidthUnit}
							onChange={(value) => calc.setTireWidthUnit(value)}
						/>
					{/snippet}
					{@render sameWidthCheckbox()}
				</Field>

				{#if !calc.sameTireWidth}
					<Field
						id="measuredWidthRear"
						label={rearLabel}
						help={FIELD_META.measuredWidthRear.help}
						tip={FIELD_META.measuredWidthRear.tip}
						hint={FIELD_META.measuredWidthRear.hint}
						required
						type="number"
						min={rearDisplay.min}
						max={rearDisplay.max}
						step={rearDisplay.step}
						placeholder={rearDisplay.placeholder}
						inputmode={FIELD_META.measuredWidthRear.inputmode}
						bind:value={calc.values.measuredWidthRear}
						invalid={calc.isInvalid('measuredWidthRear', true)}
						error={calc.errors.measuredWidthRear ?? ''}
					/>
				{/if}
			{/if}

			<ChoiceGroup
				id="tubeType"
				label={FIELD_META.tubeType.label}
				tip={FIELD_META.tubeType.tip}
				required
				options={tubeTypeOptions}
				variant="tiles"
				value={calc.values.tubeType}
				onChange={(value) => choose('tubeType', value)}
				invalid={calc.isInvalid('tubeType', true)}
				error={calc.errors.tubeType ?? ''}
			/>

			<h3 class="group-heading">Surface and priority</h3>

			<ChoiceGroup
				id="surface"
				label={FIELD_META.surface.label}
				tip={FIELD_META.surface.tip}
				required
				options={surfaceOptions}
				variant="tiles"
				value={calc.values.surface}
				onChange={(value) => choose('surface', value)}
				invalid={calc.isInvalid('surface', true)}
				error={calc.errors.surface ?? ''}
			/>

			<ChoiceGroup
				id="conditions"
				label={FIELD_META.conditions.label}
				tip={FIELD_META.conditions.tip}
				required
				options={conditionOptions}
				variant="segmented"
				value={calc.values.conditions}
				onChange={(value) => choose('conditions', value)}
				invalid={calc.isInvalid('conditions', true)}
				error={calc.errors.conditions ?? ''}
			/>

			<ChoiceGroup
				id="priority"
				label={FIELD_META.priority.label}
				tip={FIELD_META.priority.tip}
				required
				options={priorityOptions}
				variant="tiles"
				columns="three"
				value={calc.values.priority}
				onChange={(value) => choose('priority', value)}
				invalid={calc.isInvalid('priority', true)}
				error={calc.errors.priority ?? ''}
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
