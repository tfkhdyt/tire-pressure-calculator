<script>
	import {
		formatPressure,
		formatRange,
		formatSecondaryPressure
	} from '#lib/calculator/logic.js';
	import { missingFieldLabel, validationMessage } from '#lib/calculator/text.js';
	import { formatNumber } from '#lib/i18n/format.js';
	import { LL, locale } from '#lib/i18n/i18n-svelte.js';

	let { calc } = $props();

	const view = $derived.by(() => {
		if (!calc.output) return null;
		const { params, result } = calc.output;
		return {
			frontText: formatPressure(result.targetFront, $locale),
			rearText: formatPressure(result.targetRear, $locale),
			frontRangeText: formatRange(result.rangeFrontLow, result.rangeFrontHigh, $locale, $LL.results.rangeWord()),
			rearRangeText: formatRange(result.rangeRearLow, result.rangeRearHigh, $locale, $LL.results.rangeWord()),
			frontFloorText: formatPressure(result.floorFront, $locale),
			rearFloorText: formatPressure(result.floorRear, $locale),
			frontAlt: '(' + formatSecondaryPressure(result.targetFront, $locale) + ')',
			rearAlt: '(' + formatSecondaryPressure(result.targetRear, $locale) + ')',
			frontLoad: formatNumber(result.frontLoad, $locale, {
				minimumFractionDigits: 1,
				maximumFractionDigits: 1
			}),
			rearLoad: formatNumber(result.rearLoad, $locale, {
				minimumFractionDigits: 1,
				maximumFractionDigits: 1
			}),
			frontWidth: formatNumber(result.effWidthFront, $locale, {
				minimumFractionDigits: 1,
				maximumFractionDigits: 1
			}),
			rearWidth: formatNumber(result.effWidthRear, $locale, {
				minimumFractionDigits: 1,
				maximumFractionDigits: 1
			}),
			result,
			params
		};
	});

	const announcement = $derived(
		view
			? $LL.results.announcement({
					front: view.frontText,
					frontRange: view.frontRangeText,
					rear: view.rearText,
					rearRange: view.rearRangeText
				})
			: ''
	);

	const widthDesc = $derived.by(() => {
		if (!view) return '';
		const front = formatNumber(view.params.tireWidthFront, $locale);
		if (view.params.tireWidthFront === view.params.tireWidthRear) return front + ' mm';
		return $LL.results.widthRange({
			front,
			rear: formatNumber(view.params.tireWidthRear, $locale)
		});
	});
</script>

<section class="card">
	<h2>{$LL.results.title()}</h2>
	<p class="visually-hidden" id="resultAnnouncement" role="status" aria-live="polite">
		{announcement}
	</p>

	<div class="pressure-boxes">
		<div class="pressure-box">
			<div class="pressure-label">{$LL.results.front()}</div>
			<div class="pressure-value" id="frontTarget">{view ? view.frontText : '--'}</div>
			<div class="pressure-alt" id="frontAlt">{view ? view.frontAlt : ''}</div>
			<div class="pressure-range" id="frontRange">
				{$LL.results.range({ value: view ? view.frontRangeText : '--' })}
			</div>
			<div class="pressure-floor" id="frontFloor">
				{$LL.results.minimumSafe({ value: view ? view.frontFloorText : '--' })}
			</div>
		</div>
		<div class="pressure-box">
			<div class="pressure-label">{$LL.results.rear()}</div>
			<div class="pressure-value" id="rearTarget">{view ? view.rearText : '--'}</div>
			<div class="pressure-alt" id="rearAlt">{view ? view.rearAlt : ''}</div>
			<div class="pressure-range" id="rearRange">
				{$LL.results.range({ value: view ? view.rearRangeText : '--' })}
			</div>
			<div class="pressure-floor" id="rearFloor">
				{$LL.results.minimumSafe({ value: view ? view.rearFloorText : '--' })}
			</div>
		</div>
	</div>

	<div class="meta-grid" id="metaGrid">
		<div class="meta-item">
			<strong>{$LL.results.wheelLoad()}</strong>
			<span>
				{$LL.results.wheelLoadValue({
					front: view ? view.frontLoad : '--',
					rear: view ? view.rearLoad : '--'
				})}
			</span>
		</div>
		<div class="meta-item">
			<strong>{$LL.results.effectiveWidth()}</strong>
			<span>
				{#if view?.result.rimEstimated}
					{$LL.results.effectiveWidthEstimatedValue({
						front: view.frontWidth,
						rear: view.rearWidth
					})}
				{:else}
					{$LL.results.effectiveWidthValue({
						front: view ? view.frontWidth : '--',
						rear: view ? view.rearWidth : '--'
					})}
				{/if}
			</span>
		</div>
	</div>

	<div id="alertsArea">
		{#if calc.shareCodeError}
			<div class="notice danger">
				<h3>{$LL.results.shareCodeInvalidTitle()}</h3>
				<p>{$LL.validation[calc.shareCodeError]()}</p>
			</div>
		{/if}
		{#if calc.showMissing && Object.keys(calc.errors).length > 0}
			<div class="notice danger">
				<h3>{$LL.results.fixInvalidTitle()}</h3>
				<ul>
					{#each Object.values(calc.errors) as error}
						<li>{validationMessage($LL, $locale, error)}</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if calc.showMissing && calc.missing.length > 0}
			<div class="notice info">
				<h3>{$LL.results.requiredFieldsTitle()}</h3>
				<p>
					{$LL.results.requiredFieldsValue({
						fields: calc.missing.map((item) => missingFieldLabel($LL, item)).join(', ')
					})}
				</p>
			</div>
		{/if}

		{#if view && view.result.hooklessCapped}
			<div class="notice danger">
				<h3>{$LL.results.hooklessTitle()}</h3>
				<p>{$LL.results.hooklessBody()}</p>
			</div>
		{/if}

		{#if view && (view.params.tubeType === 'tpu_gravel' || view.params.tubeType === 'tpu_light')}
			<div class="notice info">
				<h3>{$LL.results.tpuTitle()}</h3>
				<ul>
					<li>{$LL.results.tpuWidth({ width: widthDesc })}</li>
					<li>{$LL.results.tpuPump()}</li>
					<li>{$LL.results.tpuCheck()}</li>
				</ul>
			</div>
		{/if}
	</div>

	<div class="notice info">
		<h3>{$LL.results.adjustTitle()}</h3>
		<ul>
			<li><strong>{$LL.results.addStrong()}</strong>{$LL.results.addText()}</li>
			<li><strong>{$LL.results.lowerStrong()}</strong>{$LL.results.lowerText()}</li>
		</ul>
	</div>
</section>
