<script>
	import { ClipboardCheck, Link } from '@lucide/svelte';
	import {
		formatPressure,
		formatRange,
		formatSecondaryPressure
	} from '#lib/calculator/logic.js';

	let { calc } = $props();

	const view = $derived.by(() => {
		if (!calc.output) return null;
		const { params, result } = calc.output;
		return {
			frontText: formatPressure(result.targetFront, params.unit),
			rearText: formatPressure(result.targetRear, params.unit),
			frontRangeText: formatRange(result.rangeFrontLow, result.rangeFrontHigh, params.unit),
			rearRangeText: formatRange(result.rangeRearLow, result.rangeRearHigh, params.unit),
			frontFloorText: formatPressure(result.floorFront, params.unit),
			rearFloorText: formatPressure(result.floorRear, params.unit),
			frontAlt: '(' + formatSecondaryPressure(result.targetFront, params.unit) + ')',
			rearAlt: '(' + formatSecondaryPressure(result.targetRear, params.unit) + ')',
			widthNote: result.rimEstimated ? ' (estimated from tire width)' : '',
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

	async function copy(text, successMessage) {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			try {
				await navigator.clipboard.writeText(text);
				calc.showToolbarStatus(successMessage);
			} catch (error) {
				calc.showToolbarStatus('Copy failed.');
			}
		} else {
			calc.showToolbarStatus('Clipboard is not available.');
		}
	}

	function copyResult() {
		if (calc.copyText) copy(calc.copyText, 'Result copied.');
	}

	function copyLink() {
		copy(calc.shareUrl(window.location.origin, window.location.pathname), 'Share link copied.');
	}
</script>

<section class="card">
	<h2>Recommended pressure</h2>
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
				Front {view ? view.result.effWidthFront : '--'} mm / Rear {view
					? view.result.effWidthRear
					: '--'} mm{view ? view.widthNote : ''}
			</span>
		</div>
	</div>

	<div class="toolbar">
		<button
			type="button"
			class="btn"
			id="copyResultBtn"
			hidden={!view}
			disabled={!view}
			onclick={copyResult}
		>
			<ClipboardCheck
				class="btn-icon"
				size={20}
				strokeWidth={1.75}
				aria-hidden="true"
				focusable="false"
			/>
			Copy Result
		</button>
		<button
			type="button"
			class="btn"
			id="copyLinkBtn"
			hidden={!view}
			disabled={!view}
			onclick={copyLink}
		>
			<Link class="btn-icon" size={20} strokeWidth={1.75} aria-hidden="true" focusable="false" />
			Copy Share Link
		</button>
		<span class="status-msg" id="toolbarStatus" role="status">{calc.toolbarStatus}</span>
	</div>

	<div id="alertsArea">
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

		{#if view && (view.params.tubeType === 'tpu_gravel' || view.params.tubeType === 'tpu_light')}
			<div class="notice info">
				<h3>TPU Tube Rules</h3>
				<ul>
					<li>Use a tube rated for your {widthDesc} tire width, not a narrow road TPU tube.</li>
					<li>Pump only 3 psi to 5 psi outside the tire during installation.</li>
					<li>Check cold pressure and valve core tightness before each ride.</li>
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
