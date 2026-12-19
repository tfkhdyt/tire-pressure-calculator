<script>
	import { tick } from 'svelte';
	import {
		Armchair,
		Calculator,
		CloudRain,
		CloudSun,
		Eraser,
		Gauge,
		Scale,
		Sun
	} from '@lucide/svelte';
	import ChoiceGroup from './ChoiceGroup.svelte';
	import Field from './Field.svelte';
	import TireWidthSetup from './TireWidthSetup.svelte';
	import UnitToggle from './UnitToggle.svelte';
	import { FIELD_META, tireWidthLabel, widthDisplayRule } from '#lib/calculator/fields.js';

	let { calc, onclear } = $props();

	const bikeTypeOptions = [
		{ value: 'gravel', title: 'Gravel', subtitle: 'Endurance road' },
		{ value: 'road_aero', title: 'Race road', subtitle: 'Aero, drop bar' },
		{ value: 'hybrid', title: 'Upright', subtitle: 'Flat bar or MTB' },
		{ value: 'folding', title: 'Folding', subtitle: 'Compact bicycle' }
	];

	const wheelSizeOptions = [
		{ value: '622', title: '700c / 29 in', subtitle: '622 mm' },
		{ value: '584', title: '650b / 27.5 in', subtitle: '584 mm' },
		{ value: '559', title: '26 in', subtitle: '559 mm' },
		{ value: '507', title: '24 in', subtitle: '507 mm' },
		{ value: '406', title: '20 in', subtitle: '406 mm' },
		{ value: '349', title: '16 in', subtitle: '349 mm' }
	];

	const tubeTypeOptions = [
		{ value: 'butyl', title: 'Butyl tube', subtitle: 'Standard tube' },
		{ value: 'tpu', title: 'TPU tube', subtitle: 'Light tube' },
		{ value: 'tubeless_hooked', title: 'Tubeless', subtitle: 'Hooked rim' },
		{ value: 'tubeless_hookless', title: 'Tubeless', subtitle: 'Hookless rim' }
	];

	const surfaceOptions = [
		{ value: 'smooth_asphalt', title: 'Smooth', subtitle: 'Pavement' },
		{ value: 'cracked_asphalt', title: 'Worn', subtitle: 'Pavement' },
		{ value: 'deep_holes', title: 'Poor', subtitle: 'Pavement' },
		{ value: 'rough_gravel', title: 'Rough', subtitle: 'Gravel or dirt' }
	];

	const conditionOptions = [
		{ value: 'dry', title: 'Dry', icon: Sun },
		{ value: 'mixed', title: 'Mixed', icon: CloudSun },
		{ value: 'wet', title: 'Wet', icon: CloudRain }
	];

	const priorityOptions = [
		{ value: 'comfort', title: 'Comfort', subtitle: 'Absorb bumps', icon: Armchair },
		{ value: 'balanced', title: 'Balanced', subtitle: 'Comfort and speed', icon: Scale },
		{ value: 'efficiency', title: 'Efficiency', subtitle: 'Low flex for speed', icon: Gauge }
	];

	function choose(key, value) {
		calc.values[key] = value;
		calc.onInput(key);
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

	async function onSubmit(event) {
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
