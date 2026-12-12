<script>
	import { tick } from 'svelte';
	import { Calculator, Eraser } from '@lucide/svelte';
	import Field from './Field.svelte';
	import { FIELD_META, SELECT_OPTIONS } from '#lib/calculator/fields.js';
	import { localizedOptions, validationMessage } from '#lib/calculator/text.js';
	import { LL, locale } from '#lib/i18n/i18n-svelte.js';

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
		<h2>{$LL.form.title()}</h2>
		<div class="grid-2">
			<h3 class="group-heading">{$LL.form.loadAndBike()}</h3>

			<Field
				id="totalWeight"
				label={$LL.fields.totalWeight.label()}
				help={$LL.fields.totalWeight.help()}
				tip={$LL.fields.totalWeight.tip()}
				hint={$LL.fields.totalWeight.hint()}
				required
				type="number"
				min={FIELD_META.totalWeight.min}
				max={FIELD_META.totalWeight.max}
				step={FIELD_META.totalWeight.step}
				placeholder={$LL.fields.totalWeight.placeholder()}
				inputmode={FIELD_META.totalWeight.inputmode}
				bind:value={calc.values.totalWeight}
				invalid={calc.isInvalid('totalWeight', true)}
				error={validationMessage($LL, $locale, calc.errors.totalWeight)}
			/>

			<Field
				id="bikeType"
				label={$LL.fields.bikeType.label()}
				tip={$LL.fields.bikeType.tip()}
				required
				placeholder={$LL.common.select()}
				options={localizedOptions($LL, 'bikeType', SELECT_OPTIONS.bikeType)}
				bind:value={calc.values.bikeType}
				invalid={calc.isInvalid('bikeType', true)}
				error={validationMessage($LL, $locale, calc.errors.bikeType)}
			/>

			<Field
				id="wheelSize"
				label={$LL.fields.wheelSize.label()}
				tip={$LL.fields.wheelSize.tip()}
				required
				placeholder={$LL.common.select()}
				options={localizedOptions($LL, 'wheelSize', SELECT_OPTIONS.wheelSize)}
				bind:value={calc.values.wheelSize}
				invalid={calc.isInvalid('wheelSize', true)}
				error={validationMessage($LL, $locale, calc.errors.wheelSize)}
			/>

			<Field
				id="rimInternalWidth"
				label={$LL.fields.rimInternalWidth.label()}
				help={$LL.fields.rimInternalWidth.help()}
				tip={$LL.fields.rimInternalWidth.tip()}
				hint={$LL.fields.rimInternalWidth.hint()}
				type="number"
				min={FIELD_META.rimInternalWidth.min}
				max={FIELD_META.rimInternalWidth.max}
				step={FIELD_META.rimInternalWidth.step}
				placeholder={$LL.fields.rimInternalWidth.placeholder()}
				inputmode={FIELD_META.rimInternalWidth.inputmode}
				bind:value={calc.values.rimInternalWidth}
				invalid={calc.isInvalid('rimInternalWidth', false)}
				error={validationMessage($LL, $locale, calc.errors.rimInternalWidth)}
			/>

			<h3 class="group-heading">{$LL.form.tires()}</h3>

			<Field
				id="tireWidthFront"
				label={calc.sameTireWidth
					? $LL.fields.tireWidthFront.label()
					: $LL.fields.tireWidthFront.labelWhenSplit()}
				help={$LL.fields.tireWidthFront.help()}
				tip={$LL.fields.tireWidthFront.tip()}
				hint={$LL.fields.tireWidthFront.hint()}
				required
				type="number"
				min={FIELD_META.tireWidthFront.min}
				max={FIELD_META.tireWidthFront.max}
				step={FIELD_META.tireWidthFront.step}
				placeholder={$LL.fields.tireWidthFront.placeholder()}
				inputmode={FIELD_META.tireWidthFront.inputmode}
				bind:value={calc.values.tireWidthFront}
				invalid={calc.isInvalid('tireWidthFront', true)}
				error={validationMessage($LL, $locale, calc.errors.tireWidthFront)}
			>
				<label class="check-row" for="sameTireWidth">
					<input
						type="checkbox"
						id="sameTireWidth"
						bind:checked={calc.sameTireWidth}
						onchange={() => calc.onInput('tireWidthRear')}
					/>
					{$LL.form.sameWidth()}
				</label>
			</Field>

			{#if !calc.sameTireWidth}
				<Field
					id="tireWidthRear"
					label={$LL.fields.tireWidthRear.label()}
					help={$LL.fields.tireWidthRear.help()}
					tip={$LL.fields.tireWidthRear.tip()}
					required
					type="number"
					min={FIELD_META.tireWidthRear.min}
					max={FIELD_META.tireWidthRear.max}
					step={FIELD_META.tireWidthRear.step}
					placeholder={$LL.fields.tireWidthRear.placeholder()}
					inputmode={FIELD_META.tireWidthRear.inputmode}
					bind:value={calc.values.tireWidthRear}
					invalid={calc.isInvalid('tireWidthRear', true)}
					error={validationMessage($LL, $locale, calc.errors.tireWidthRear)}
				/>
			{/if}

			<Field
				id="tubeType"
				label={$LL.fields.tubeType.label()}
				tip={$LL.fields.tubeType.tip()}
				required
				placeholder={$LL.common.select()}
				options={localizedOptions($LL, 'tubeType', SELECT_OPTIONS.tubeType)}
				bind:value={calc.values.tubeType}
				invalid={calc.isInvalid('tubeType', true)}
				error={validationMessage($LL, $locale, calc.errors.tubeType)}
			/>

			<h3 class="group-heading">{$LL.form.roadAndPriority()}</h3>

			<Field
				id="surface"
				label={$LL.fields.surface.label()}
				tip={$LL.fields.surface.tip()}
				required
				placeholder={$LL.common.select()}
				options={localizedOptions($LL, 'surface', SELECT_OPTIONS.surface)}
				bind:value={calc.values.surface}
				invalid={calc.isInvalid('surface', true)}
				error={validationMessage($LL, $locale, calc.errors.surface)}
			/>

			<Field
				id="priority"
				label={$LL.fields.priority.label()}
				tip={$LL.fields.priority.tip()}
				required
				placeholder={$LL.common.select()}
				options={localizedOptions($LL, 'priority', SELECT_OPTIONS.priority)}
				bind:value={calc.values.priority}
				invalid={calc.isInvalid('priority', true)}
				error={validationMessage($LL, $locale, calc.errors.priority)}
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
				{$LL.form.calculate()}
			</button>
			<button type="button" class="btn" id="resetBtn" onclick={onclear}>
				<Eraser class="btn-icon" size={20} strokeWidth={1.75} aria-hidden="true" focusable="false" />
				{$LL.form.clearAll()}
			</button>
		</div>
	</section>
</form>
