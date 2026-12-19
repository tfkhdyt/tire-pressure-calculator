<script>
	import { onMount } from 'svelte';
	import CalculatorForm from '#lib/components/CalculatorForm.svelte';
	import ResultsPanel from '#lib/components/ResultsPanel.svelte';
	import SavedSetupsCard from '#lib/components/SavedSetupsCard.svelte';
	import { createCalculatorState } from '#lib/calculator/state.svelte.js';
	import '#lib/styles/calculator.css';

	const calc = createCalculatorState();
	let savedSetupsCard;

	onMount(() => {
		calc.loadFromSearch(window.location.search);
	});

	function clearAll() {
		calc.clearAll();
		savedSetupsCard?.reset();
		if (window.history.replaceState && window.location.search) {
			window.history.replaceState({}, '', window.location.pathname);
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
