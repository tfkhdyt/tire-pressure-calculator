<script lang="ts">
	import {
		formatPressure,
		formatRange,
		formatSecondaryPressure
	} from '#lib/calculator/logic.js';
	import type { CalculatorState } from '#lib/calculator/state.svelte.js';

	let { calc }: { calc: CalculatorState } = $props();

	const view = $derived.by(() => {
		if (!calc.output) return null;
		const { params, result } = calc.output;
		const widthNote = (source: string) =>
			source === 'measured'
				? ' (measured)'
				: source === 'estimated'
					? ' (estimated from tire width)'
					: '';
		return {
			frontText: formatPressure(result.targetFront),
			rearText: formatPressure(result.targetRear),
			frontRangeText: formatRange(result.rangeFrontLow, result.rangeFrontHigh),
			rearRangeText: formatRange(result.rangeRearLow, result.rangeRearHigh),
			frontFloorText: formatPressure(result.floorFront),
			rearFloorText: formatPressure(result.floorRear),
			frontAlt: '(' + formatSecondaryPressure(result.targetFront) + ')',
			rearAlt: '(' + formatSecondaryPressure(result.targetRear) + ')',
			frontWidthNote: widthNote(result.widthSourceFront),
			rearWidthNote: widthNote(result.widthSourceRear),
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
				Front {view ? view.result.frontLoad : '--'} kg / Rear {view ? view.result.rearLoad : '--'} kg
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
					Hookless rims have a maximum safe pressure of 72.5 psi (5.0 bar). Pressure is capped for
					safety.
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
		<h3>Signs to Adjust by 2 psi</h3>
		<ul>
			<li><strong>Add 2 psi</strong> if you feel a rim hit, corner squirm, or get a pinch flat.</li>
			<li>
				<strong>Lower 2 psi</strong> (above minimum safe pressure) if the handlebars buzz or the tires
				bounce on cracks.
			</li>
		</ul>
	</div>
</section>
