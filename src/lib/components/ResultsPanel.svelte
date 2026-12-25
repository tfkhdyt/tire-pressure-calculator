<script lang="ts">
	import { Download } from '@lucide/svelte';
	import {
		formatPressure,
		formatPressureLimit,
		formatPressureValue,
		formatRange,
		formatSecondaryPressure,
		formatWeight
	} from '#lib/calculator/logic.js';
	import {
		CONDITION_NAMES,
		PRIORITY_NAMES,
		SURFACE_NAMES,
		TUBE_NAMES
	} from '#lib/calculator/labels.js';
	import { downloadResultCard } from '#lib/result-card.js';
	import type { CalculatorState } from '#lib/calculator/state.svelte.js';

	let { calc }: { calc: CalculatorState } = $props();
	let downloadError: string = $state('');

	async function onDownloadPng(): Promise<void> {
		downloadError = '';
		const ok = await downloadResultCard(calc);
		if (!ok) downloadError = 'The PNG could not be created in this browser.';
	}

	const view = $derived.by(() => {
		if (!calc.output) return null;
		const { params, result } = calc.output;
		const pressureUnit = calc.pressureUnit;
		const weightUnit = calc.weightUnit;
		const details = result.details;
		const widthNote = (source: string) =>
			source === 'measured'
				? ' (measured)'
				: source === 'estimated'
					? ' (estimated from tire width)'
					: '';
		const percent = (value: number) =>
			String(Math.round(value * 1000) / 10) + '%';
		const factor = (value: number) => value.toFixed(2);
		const hooklessLimit = formatPressureLimit(72.5, pressureUnit);
		return {
			frontText: formatPressure(result.targetFront, pressureUnit),
			rearText: formatPressure(result.targetRear, pressureUnit),
			frontRangeText: formatRange(result.rangeFrontLow, result.rangeFrontHigh, pressureUnit),
			rearRangeText: formatRange(result.rangeRearLow, result.rangeRearHigh, pressureUnit),
			frontFloorText: formatPressure(result.floorFront, pressureUnit),
			rearFloorText: formatPressure(result.floorRear, pressureUnit),
			frontFloorAlt: formatSecondaryPressure(result.floorFront, pressureUnit),
			rearFloorAlt: formatSecondaryPressure(result.floorRear, pressureUnit),
			frontAlt: '(' + formatSecondaryPressure(result.targetFront, pressureUnit) + ')',
			rearAlt: '(' + formatSecondaryPressure(result.targetRear, pressureUnit) + ')',
			frontWidthNote: widthNote(result.widthSourceFront),
			rearWidthNote: widthNote(result.widthSourceRear),
			frontWidthText: result.effWidthFront + ' mm' + widthNote(result.widthSourceFront),
			rearWidthText: result.effWidthRear + ' mm' + widthNote(result.widthSourceRear),
			frontLoadText: formatWeight(result.frontLoad, weightUnit),
			rearLoadText: formatWeight(result.rearLoad, weightUnit),
			adjustStep: formatPressure(2, pressureUnit),
			hooklessLimit,
			priorityName: PRIORITY_NAMES[params.priority] ?? params.priority,
			surfaceName: SURFACE_NAMES[params.surface] ?? params.surface,
			conditionName: CONDITION_NAMES[params.conditions] ?? params.conditions,
			tubeName: TUBE_NAMES[params.tubeType] ?? params.tubeType,
			priorityFactorText: factor(details.priorityFactor),
			surfaceFactorText: factor(details.surfaceFactor),
			conditionFactorText: factor(details.conditionFactor),
			sharedFactorText: factor(details.sharedFactor),
			tubeFactorText: factor(details.tubeFactor),
			floorFactorText: factor(details.floorFactor),
			frontShareText: percent(details.frontShare),
			rearShareText: percent(details.rearShare),
			baseFrontText: formatPressureValue(details.baseFront, pressureUnit),
			baseRearText: formatPressureValue(details.baseRear, pressureUnit),
			preTubeFrontText: formatPressureValue(details.preTubeFront, pressureUnit),
			preTubeRearText: formatPressureValue(details.preTubeRear, pressureUnit),
			postTubeFrontText: formatPressureValue(details.postTubeFront, pressureUnit),
			postTubeRearText: formatPressureValue(details.postTubeRear, pressureUnit),
			maxPressureText:
				params.tubeType === 'tubeless_hookless'
					? 'Hookless cap: ' + hooklessLimit
					: 'No cap',
			result,
			params
		};
	});

	const announcement = $derived(
		view
			? 'Front recommended pressure ' +
					view.frontText +
					', range ' +
					view.frontRangeText +
					'. Rear recommended pressure ' +
					view.rearText +
					', range ' +
					view.rearRangeText +
					'.'
			: ''
	);

	const widthDesc = $derived(
		view
			? view.params.tireWidthFront === view.params.tireWidthRear
				? view.params.tireWidthFront + ' mm'
				: view.params.tireWidthFront + ' mm to ' + view.params.tireWidthRear + ' mm'
			: ''
	);
</script>

<section class="card">
	<h2 id="resultsHeading" tabindex="-1">Recommended pressure</h2>
	<p class="visually-hidden" id="resultAnnouncement" role="status" aria-live="polite">
		{announcement}
	</p>

	<div class="pressure-unit-row">
		<label for="pressureUnit">Pressure unit</label>
		<select
			id="pressureUnit"
			value={calc.pressureUnit}
			onchange={(event) => calc.setPressureUnit(event.currentTarget.value)}
		>
			<option value="psi">psi</option>
			<option value="bar">bar</option>
			<option value="kpa">kPa</option>
		</select>
	</div>

	<div class="pressure-boxes">
		<div class="pressure-box">
			<div class="pressure-label">Front</div>
			<div class="pressure-value" id="frontTarget">{view ? view.frontText : '--'}</div>
			<div class="pressure-alt" id="frontAlt">{view ? view.frontAlt : ''}</div>
			<div class="pressure-range" id="frontRange">
				Range: {view ? view.frontRangeText : '--'}
			</div>
			<div class="pressure-floor" id="frontFloor">
				Minimum safe pressure: {view ? view.frontFloorText : '--'}
			</div>
		</div>
		<div class="pressure-box">
			<div class="pressure-label">Rear</div>
			<div class="pressure-value" id="rearTarget">{view ? view.rearText : '--'}</div>
			<div class="pressure-alt" id="rearAlt">{view ? view.rearAlt : ''}</div>
			<div class="pressure-range" id="rearRange">
				Range: {view ? view.rearRangeText : '--'}
			</div>
			<div class="pressure-floor" id="rearFloor">
				Minimum safe pressure: {view ? view.rearFloorText : '--'}
			</div>
		</div>
	</div>

	<div class="meta-grid" id="metaGrid">
		<div class="meta-item">
			<strong>Wheel load</strong>
			<span>
				Front {view ? view.frontLoadText : '--'} / Rear {view ? view.rearLoadText : '--'}
			</span>
		</div>
		<div class="meta-item">
			<strong>Effective tire width</strong>
			<span>
				Front {view ? view.result.effWidthFront : '--'} mm{view ? view.frontWidthNote : ''} /
				Rear {view ? view.result.effWidthRear : '--'} mm{view ? view.rearWidthNote : ''}
			</span>
		</div>
	</div>

	{#if view}
		<details class="calc-details" id="calculationDetails">
			<summary>Show calculation</summary>
			<div class="calc-details-body">
				<p class="calc-factors-intro">Each multiplier below changes the base pressure:</p>
				<ul class="calc-factors">
					<li>Priority: {view.priorityName}, multiplier {view.priorityFactorText}</li>
					<li>Surface: {view.surfaceName}, multiplier {view.surfaceFactorText}</li>
					<li>Conditions: {view.conditionName}, multiplier {view.conditionFactorText}</li>
					<li>Tube system: {view.tubeName}, multiplier {view.tubeFactorText}</li>
					<li>Minimum safe pressure multiplier: {view.floorFactorText}</li>
				</ul>
				<div class="calc-table-wrap">
					<table>
						<thead>
							<tr>
								<th scope="col">Step</th>
								<th scope="col">Front</th>
								<th scope="col">Rear</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								<th scope="row">
									Load split (front {view.frontShareText} / rear {view.rearShareText})
								</th>
								<td>{view.frontLoadText}</td>
								<td>{view.rearLoadText}</td>
							</tr>
							<tr>
								<th scope="row">Effective tire width</th>
								<td>{view.frontWidthText}</td>
								<td>{view.rearWidthText}</td>
							</tr>
							<tr>
								<th scope="row">Base pressure</th>
								<td>{view.baseFrontText}</td>
								<td>{view.baseRearText}</td>
							</tr>
							<tr>
								<th scope="row">After priority, surface, and conditions</th>
								<td>{view.preTubeFrontText}</td>
								<td>{view.preTubeRearText}</td>
							</tr>
							<tr>
								<th scope="row">After tube system</th>
								<td>{view.postTubeFrontText}</td>
								<td>{view.postTubeRearText}</td>
							</tr>
							<tr>
								<th scope="row">Minimum safe pressure</th>
								<td>{view.frontFloorText} ({view.frontFloorAlt})</td>
								<td>{view.rearFloorText} ({view.rearFloorAlt})</td>
							</tr>
							<tr>
								<th scope="row">Maximum safe pressure</th>
								<td colspan="2">{view.maxPressureText}</td>
							</tr>
							<tr>
								<th scope="row">Recommended pressure (rounded)</th>
								<td>{view.frontText} {view.frontAlt}</td>
								<td>{view.rearText} {view.rearAlt}</td>
							</tr>
							<tr>
								<th scope="row">Range</th>
								<td>{view.frontRangeText}</td>
								<td>{view.rearRangeText}</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</details>

		<div class="result-actions">
			<button type="button" class="btn" id="downloadPngBtn" onclick={onDownloadPng}>
				<Download
					class="btn-icon"
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					focusable="false"
				/>
				Download PNG
			</button>
			{#if downloadError}
				<p class="field-error" role="alert">{downloadError}</p>
			{/if}
		</div>
	{/if}

	<div id="alertsArea">
		{#if calc.shareCodeError}
			<div class="notice danger">
				<h3>Share Code Not Valid</h3>
				<p>{calc.shareCodeError}</p>
			</div>
		{/if}
		{#if calc.migrationNotice}
			<div class="notice info">
				<h3>Setup Migrated</h3>
				<p>{calc.migrationNotice}</p>
			</div>
		{/if}
		{#if calc.showMissing && Object.keys(calc.errors).length > 0}
			<div class="notice danger">
				<h3>Fix Invalid Values</h3>
				<ul>
					{#each Object.values(calc.errors) as message}
						<li>{message}</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if calc.showMissing && calc.missing.length > 0}
			<div class="notice info">
				<h3>Required Fields Needed</h3>
				<p>{calc.missing.map((item) => item.label).join(', ')}.</p>
			</div>
		{/if}

		{#if view && view.result.hooklessCapped}
			<div class="notice danger">
				<h3>Hookless Rim Limit</h3>
				<p>
					Hookless rims have a maximum safe pressure of
					{view.hooklessLimit}. Pressure is capped for safety.
				</p>
			</div>
		{/if}

		{#if view && view.params.tubeType === 'tpu'}
			<div class="notice info">
				<h3>TPU Tube Rules</h3>
				<ul>
					<li>Use a tube rated for your {widthDesc} tire width, not a narrow road TPU tube.</li>
					<li>Pump only 3 psi to 5 psi outside the tire during installation.</li>
					<li>Check tire pressure and valve core tightness before each ride.</li>
				</ul>
			</div>
		{/if}
	</div>

	<div class="notice info">
		<h3>Signs to Adjust by {view ? view.adjustStep : '2 psi'}</h3>
		<ul>
			<li>
				<strong>Add {view ? view.adjustStep : '2 psi'}</strong> if you feel a rim hit, corner squirm, or
				get a pinch flat.
			</li>
			<li>
				<strong>Lower {view ? view.adjustStep : '2 psi'}</strong> (above minimum safe pressure) if the
				handlebars buzz or the tires bounce on cracks.
			</li>
		</ul>
	</div>
</section>
