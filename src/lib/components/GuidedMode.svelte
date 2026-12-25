<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { ArrowLeft, ArrowRight, Calculator, LogOut, RotateCcw } from '@lucide/svelte';
	import ChoiceGroup from './ChoiceGroup.svelte';
	import Field from './Field.svelte';
	import UnitToggle from './UnitToggle.svelte';
	import {
		FIELD_META,
		tireWidthLabel,
		totalWeightHint,
		totalWeightLabel,
		weightDisplayRule,
		widthDisplayRule
	} from '#lib/calculator/fields.js';
	import { WEIGHT_UNIT_OPTIONS } from '#lib/units.js';
	import { GUIDED_STEPS } from '#lib/calculator/guided.js';
	import {
		bikeTypeOptions,
		conditionOptions,
		priorityOptions,
		surfaceOptions,
		tubeTypeOptions,
		wheelSizeOptions
	} from '#lib/calculator/options.js';
	import type { ChoiceOption, PhotoCredit } from '#lib/calculator/options.js';
	import type { CalculatorState } from '#lib/calculator/state.svelte.js';

	const OPTION_GROUPS: Record<string, ChoiceOption[]> = {
		bikeType: bikeTypeOptions,
		wheelSize: wheelSizeOptions,
		tubeType: tubeTypeOptions,
		surface: surfaceOptions
	};

	let {
		calc,
		onexit,
		onstartover = undefined,
		completed = $bindable(false)
	}: {
		calc: CalculatorState;
		onexit: () => void;
		onstartover?: () => void | Promise<void>;
		completed?: boolean;
	} = $props();

	let stepIndex: number = $state(0);
	let errors: Record<string, string> = $state({});
	let headingEl: HTMLElement | null = $state(null);
	let completeHeadingEl: HTMLElement | null = $state(null);

	const step = $derived(GUIDED_STEPS[stepIndex]);
	const isLast = $derived(stepIndex === GUIDED_STEPS.length - 1);
	const canProceed = $derived(calc.isGuidedStepFilled(step.key));
	const optionCredits = $derived(
		(OPTION_GROUPS[step.key] ?? [])
			.map((option) => option.photo?.credit)
			.filter((credit): credit is PhotoCredit => Boolean(credit))
	);
	const frontLabel = $derived(
		tireWidthLabel('tireWidthFront', {
			sameTireWidth: calc.sameTireWidth,
			unit: calc.tireWidthUnit
		})
	);
	const rearLabel = $derived(
		tireWidthLabel('tireWidthRear', {
			sameTireWidth: calc.sameTireWidth,
			unit: calc.tireWidthUnit
		})
	);
	const frontDisplay = $derived(widthDisplayRule('tireWidthFront', calc.tireWidthUnit));
	const rearDisplay = $derived(widthDisplayRule('tireWidthRear', calc.tireWidthUnit));
	const weightDisplay = $derived(weightDisplayRule(calc.weightUnit));
	const weightLabel = $derived(totalWeightLabel(calc.weightUnit));
	const weightHint = $derived(totalWeightHint(calc.weightUnit));
	const weightExample = $derived(
		calc.weightUnit === 'lb'
			? '165 lb rider + 22 lb bicycle + 4 lb water = 191 lb.'
			: '75 kg rider + 10 kg bicycle + 2 kg water = 87 kg.'
	);

	function applyGuidedDefaults(): void {
		if (String(calc.values.conditions ?? '').trim() === '') {
			calc.values.conditions = 'mixed';
		}
		if (String(calc.values.priority ?? '').trim() === '') {
			calc.values.priority = 'balanced';
		}
	}

	onMount(() => {
		applyGuidedDefaults();
		tick().then(() => headingEl?.focus());
	});

	function clearError(key: string): void {
		if (!errors[key]) return;
		const next = { ...errors };
		delete next[key];
		errors = next;
	}

	function onFieldInput(event: Event): void {
		const target = event.target;
		if (!(target instanceof HTMLElement)) return;
		const key = target.id;
		if (!key) return;
		clearError(key);
		if (key in calc.values) calc.onInput(key);
	}

	function choose(key: string, value: string): void {
		calc.values[key] = value;
		calc.onInput(key);
		clearError(key);
	}

	function setDifferentRear(checked: boolean): void {
		calc.sameTireWidth = !checked;
		calc.onInput('tireWidthFront');
		calc.onInput('tireWidthRear');
		clearError('tireWidthRear');
	}

	function onTireWidthUnit(value: string): void {
		calc.setTireWidthUnit(value);
		clearError('tireWidthFront');
		clearError('tireWidthRear');
	}

	async function focusFirstError(): Promise<void> {
		await tick();
		const key = Object.keys(errors)[0];
		if (key) document.getElementById(key)?.focus();
	}

	async function next(): Promise<void> {
		const stepErrors = calc.validateGuidedStep(step.key);
		errors = stepErrors;
		if (Object.keys(stepErrors).length > 0) {
			await focusFirstError();
			return;
		}

		stepIndex += 1;
		errors = {};
		await tick();
		headingEl?.focus();
	}

	async function back(): Promise<void> {
		if (stepIndex === 0) return;
		stepIndex -= 1;
		errors = {};
		await tick();
		headingEl?.focus();
	}

	async function skipRim(): Promise<void> {
		calc.values.rimInternalWidth = '';
		calc.onInput('rimInternalWidth');
		errors = {};
		stepIndex += 1;
		await tick();
		headingEl?.focus();
	}

	function stepIndexForField(key: string): number {
		if (key === 'tireWidthFront' || key === 'tireWidthRear') {
			return GUIDED_STEPS.findIndex((item) => item.key === 'tireWidth');
		}
		return GUIDED_STEPS.findIndex((item) => item.key === key);
	}

	async function calculateFinal(): Promise<void> {
		const stepErrors = calc.validateGuidedStep(step.key);
		errors = stepErrors;
		if (Object.keys(stepErrors).length > 0) {
			await focusFirstError();
			return;
		}

		calc.submit();
		if (!calc.output) {
			const firstInvalid = [
				...Object.keys(calc.errors),
				...calc.missing.map((item) => item.key)
			][0];
			const targetIndex = firstInvalid ? stepIndexForField(firstInvalid) : -1;
			if (targetIndex >= 0) {
				stepIndex = targetIndex;
				errors = calc.validateGuidedStep(GUIDED_STEPS[targetIndex].key);
				await focusFirstError();
				return;
			}
		}

		completed = true;
		await tick();
		const narrow =
			typeof window !== 'undefined' &&
			window.matchMedia?.('(max-width: 880px)').matches === true;
		if (narrow) {
			document.getElementById('resultsHeading')?.focus();
		} else {
			completeHeadingEl?.focus();
		}
	}

	async function onSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (isLast) {
			await calculateFinal();
		} else {
			await next();
		}
	}

	async function changeAnswers(): Promise<void> {
		completed = false;
		stepIndex = GUIDED_STEPS.length - 1;
		errors = {};
		await tick();
		headingEl?.focus();
	}

	async function startOver(): Promise<void> {
		await onstartover?.();
		applyGuidedDefaults();
		stepIndex = 0;
		errors = {};
		completed = false;
		await tick();
		headingEl?.focus();
	}
</script>

<div class="inputs-panel">
	{#if completed}
		<section class="card guided-complete" aria-labelledby="guidedCompleteHeading">
			<h2 id="guidedCompleteHeading" tabindex="-1" bind:this={completeHeadingEl}>
				Your result is ready
			</h2>
			<p>
				The result panel shows the <strong>Recommended pressure</strong> for the front and rear wheel.
				Start from that pressure. The <strong>Range</strong> shows the band around it. The
				<strong>Minimum safe pressure</strong> is the lowest pressure the estimate allows.
			</p>
			<p>
				<a href="/methodology">Read how the estimate works</a>
			</p>
			<div class="toolbar guided-actions">
				<button type="button" class="btn" id="guidedChangeAnswersBtn" onclick={changeAnswers}>
					Change answers
				</button>
				<button type="button" class="btn" id="guidedExitToFormBtn" onclick={onexit}>
					Exit to standard form
				</button>
				<button type="button" class="btn" id="guidedStartOverBtn" onclick={startOver}>
					<RotateCcw
						class="btn-icon"
						size={20}
						strokeWidth={1.75}
						aria-hidden="true"
						focusable="false"
					/>
					Start over
				</button>
			</div>
		</section>
	{:else}
		<form
			id="guided-form"
			class="guided-form"
			autocomplete="off"
			novalidate
			onsubmit={onSubmit}
			oninput={onFieldInput}
			onchange={onFieldInput}
		>
			<section class="card guided-card" aria-labelledby="guidedStepHeading">
				<div class="guided-top">
					<p class="guided-progress" aria-live="polite">
						Step {stepIndex + 1} of {GUIDED_STEPS.length}
					</p>
					<div class="guided-top-actions">
						<button type="button" class="btn guided-exit-btn" id="guidedExitBtn" onclick={onexit}>
							<LogOut
								class="btn-icon"
								size={20}
								strokeWidth={1.75}
								aria-hidden="true"
								focusable="false"
							/>
							Exit
						</button>
						<button type="button" class="btn" id="guidedStartOverBtn" onclick={startOver}>
							<RotateCcw
								class="btn-icon"
								size={20}
								strokeWidth={1.75}
								aria-hidden="true"
								focusable="false"
							/>
							Start over
						</button>
					</div>
				</div>

				<h2 id="guidedStepHeading" tabindex="-1" bind:this={headingEl}>{step.question}</h2>

				{#if step.key === 'totalWeight'}
					<div class="notice warn guided-safety">
						<h3>Safety note</h3>
						<p>
							This estimate is a starting pressure. The model uses general data, not your own tire
							test. Check the limit printed on the tire and the limit set by the rim maker. If the two
							limits differ, follow the lower value. Then adjust for signs such as squirm, bounce, or
							rim strikes.
						</p>
					</div>
				{/if}

				<p class="guided-help">{step.help}</p>
				<p class="guided-example">
					<strong>Example:</strong> {step.key === 'totalWeight' ? weightExample : step.example}
				</p>

				{#if step.photo}
					<figure class="guided-photo">
						<img
							src={step.photo.src}
							alt={step.photo.alt}
							width={step.photo.width}
							height={step.photo.height}
							loading="lazy"
							decoding="async"
						/>
						<figcaption>
							{step.photo.caption}
							<details class="guided-credit">
								<summary>Photo credit</summary>
								<ul>
									{#each step.photo.credits as credit}
										<li>
											{#if credit.href}
												<a href={credit.href} target="_blank" rel="noreferrer">{credit.label}</a>
											{:else}
												<span>{credit.label}</span>
											{/if}
										</li>
									{/each}
								</ul>
								{#if step.photo.creditNote}
									<p>{step.photo.creditNote}</p>
								{/if}
							</details>
						</figcaption>
					</figure>
				{/if}

				{#if step.key === 'totalWeight'}
					<Field
						id="totalWeight"
						label={weightLabel}
						hint={weightHint}
						required
						type="number"
						min={weightDisplay.min}
						max={weightDisplay.max}
						step={weightDisplay.step}
						placeholder={weightDisplay.placeholder}
						inputmode={FIELD_META.totalWeight.inputmode}
						bind:value={calc.values.totalWeight}
						invalid={Boolean(errors.totalWeight)}
						error={errors.totalWeight ?? ''}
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
				{:else if step.key === 'bikeType'}
					<ChoiceGroup
						id="bikeType"
						label={FIELD_META.bikeType.label}
						required
						options={bikeTypeOptions}
						variant="tiles"
						photos
						value={calc.values.bikeType}
						onChange={(value) => choose('bikeType', value)}
						invalid={Boolean(errors.bikeType)}
						error={errors.bikeType ?? ''}
					/>
				{:else if step.key === 'wheelSize'}
					<ChoiceGroup
						id="wheelSize"
						label={FIELD_META.wheelSize.label}
						required
						options={wheelSizeOptions}
						variant="chips"
						photos
						value={calc.values.wheelSize}
						onChange={(value) => choose('wheelSize', value)}
						invalid={Boolean(errors.wheelSize)}
						error={errors.wheelSize ?? ''}
					/>
				{:else if step.key === 'tireWidth'}
					<Field
						id="tireWidthFront"
						label={frontLabel}
						hint={FIELD_META.tireWidthFront.hint}
						required
						type="number"
						min={frontDisplay.min}
						max={frontDisplay.max}
						step={frontDisplay.step}
						placeholder={frontDisplay.placeholder}
						inputmode={FIELD_META.tireWidthFront.inputmode}
						bind:value={calc.values.tireWidthFront}
						invalid={Boolean(errors.tireWidthFront)}
						error={errors.tireWidthFront ?? ''}
					>
						{#snippet addon()}
							<UnitToggle value={calc.tireWidthUnit} onChange={onTireWidthUnit} />
						{/snippet}
						<label class="check-row" for="guidedDifferentRear">
							<input
								type="checkbox"
								id="guidedDifferentRear"
								checked={!calc.sameTireWidth}
								onchange={(event) => setDifferentRear(event.currentTarget.checked)}
							/>
							The rear tire width is different
						</label>
					</Field>

					{#if !calc.sameTireWidth}
						<Field
							id="tireWidthRear"
							label={rearLabel}
							hint={FIELD_META.tireWidthRear.hint}
							required
							type="number"
							min={rearDisplay.min}
							max={rearDisplay.max}
							step={rearDisplay.step}
							placeholder={rearDisplay.placeholder}
							inputmode={FIELD_META.tireWidthRear.inputmode}
							bind:value={calc.values.tireWidthRear}
							invalid={Boolean(errors.tireWidthRear)}
							error={errors.tireWidthRear ?? ''}
						/>
					{/if}
				{:else if step.key === 'rimInternalWidth'}
					<Field
						id="rimInternalWidth"
						label={FIELD_META.rimInternalWidth.label}
						hint="Optional. Click Skip to leave blank and estimate from tire width."
						type="number"
						min={FIELD_META.rimInternalWidth.min}
						max={FIELD_META.rimInternalWidth.max}
						step={FIELD_META.rimInternalWidth.step}
						placeholder={FIELD_META.rimInternalWidth.placeholder}
						inputmode={FIELD_META.rimInternalWidth.inputmode}
						bind:value={calc.values.rimInternalWidth}
						invalid={Boolean(errors.rimInternalWidth)}
						error={errors.rimInternalWidth ?? ''}
					/>
				{:else if step.key === 'tubeType'}
					<ChoiceGroup
						id="tubeType"
						label={FIELD_META.tubeType.label}
						required
						options={tubeTypeOptions}
						variant="tiles"
						photos
						value={calc.values.tubeType}
						onChange={(value) => choose('tubeType', value)}
						invalid={Boolean(errors.tubeType)}
						error={errors.tubeType ?? ''}
					/>
				{:else if step.key === 'surface'}
					<ChoiceGroup
						id="surface"
						label={FIELD_META.surface.label}
						required
						options={surfaceOptions}
						variant="tiles"
						photos
						value={calc.values.surface}
						onChange={(value) => choose('surface', value)}
						invalid={Boolean(errors.surface)}
						error={errors.surface ?? ''}
					/>
				{:else if step.key === 'conditions'}
					<ChoiceGroup
						id="conditions"
						label={FIELD_META.conditions.label}
						required
						options={conditionOptions}
						variant="segmented"
						value={calc.values.conditions}
						onChange={(value) => choose('conditions', value)}
						invalid={Boolean(errors.conditions)}
						error={errors.conditions ?? ''}
					/>
				{:else if step.key === 'priority'}
					<ChoiceGroup
						id="priority"
						label={FIELD_META.priority.label}
						required
						options={priorityOptions}
						variant="tiles"
						columns="three"
						value={calc.values.priority}
						onChange={(value) => choose('priority', value)}
						invalid={Boolean(errors.priority)}
						error={errors.priority ?? ''}
					/>
				{/if}

				{#if optionCredits.length > 0}
					<details class="guided-credit option-credits">
						<summary>Photo credits</summary>
						<ul>
							{#each optionCredits as credit}
								<li>
									{#if credit.href}
										<a href={credit.href} target="_blank" rel="noreferrer">{credit.label}</a>
									{:else}
										<span>{credit.label}</span>
									{/if}
								</li>
							{/each}
						</ul>
					</details>
				{/if}

				<div class="guided-step-actions">
					<button
						type="button"
						class="btn guided-back-btn"
						id="guidedBackBtn"
						onclick={back}
						disabled={stepIndex === 0}
					>
						<ArrowLeft
							class="btn-icon"
							size={20}
							strokeWidth={1.75}
							aria-hidden="true"
							focusable="false"
						/>
						Back
					</button>
					{#if step.key === 'rimInternalWidth'}
						<button
							type="button"
							class="btn guided-skip-btn"
							id="guidedSkipBtn"
							onclick={skipRim}
						>
							Skip
						</button>
					{/if}
					<button
						type="submit"
						class="btn btn-primary guided-next-btn"
						id="guidedNextBtn"
						disabled={!canProceed}
					>
						{#if isLast}
							<Calculator
								class="btn-icon"
								size={20}
								strokeWidth={1.75}
								aria-hidden="true"
								focusable="false"
							/>
							Calculate
						{:else}
							Next
							<ArrowRight
								class="btn-icon"
								size={20}
								strokeWidth={1.75}
								aria-hidden="true"
								focusable="false"
							/>
						{/if}
					</button>
				</div>
			</section>
		</form>
	{/if}
</div>
