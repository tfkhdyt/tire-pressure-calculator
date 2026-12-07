<script>
	import { onMount } from 'svelte';
	import CalculatorForm from '#lib/components/CalculatorForm.svelte';
	import ResultsPanel from '#lib/components/ResultsPanel.svelte';
	import PresetsCard from '#lib/components/PresetsCard.svelte';
	import { createCalculatorState } from '#lib/calculator/state.svelte.js';
	import '#lib/styles/calculator.css';

	const calc = createCalculatorState();
	let presetsCard;

	onMount(() => {
		calc.loadFromQuery(window.location.search);
	});

	function clearAll() {
		calc.clearAll();
		presetsCard?.reset();
		if (window.history.replaceState && window.location.search) {
			window.history.replaceState({}, '', window.location.pathname);
		}
	}
</script>

<div class="layout">
	<CalculatorForm {calc} onclear={clearAll} />
	<aside class="results-panel">
		<ResultsPanel {calc} />
		<PresetsCard {calc} bind:this={presetsCard} />
	</aside>
</div>
