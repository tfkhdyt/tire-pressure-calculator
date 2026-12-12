<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import CalculatorForm from '#lib/components/CalculatorForm.svelte';
	import ResultsPanel from '#lib/components/ResultsPanel.svelte';
	import SavedSetupsCard from '#lib/components/SavedSetupsCard.svelte';
	import { createCalculatorState } from '#lib/calculator/state.svelte.js';
	import { urlWithoutShareCode } from '#lib/i18n/url.js';
	import '#lib/styles/calculator.css';

	const calc = createCalculatorState();
	let savedSetupsCard;

	onMount(() => {
		calc.loadFromSearch(window.location.search);
	});

	function clearAll() {
		calc.clearAll();
		savedSetupsCard?.reset();
		if (window.location.search) {
			void goto(urlWithoutShareCode(window.location.href), {
				replaceState: true,
				noScroll: true,
				keepFocus: true,
				shallow: true
			});
		}
	}
</script>

<div class="layout">
	<CalculatorForm {calc} onclear={clearAll} />
	<aside class="results-panel">
		<ResultsPanel {calc} />
		<SavedSetupsCard {calc} bind:this={savedSetupsCard} />
	</aside>
</div>
