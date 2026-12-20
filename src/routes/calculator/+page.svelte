<script>
	import { onMount, tick } from 'svelte';
	import CalculatorForm from '#lib/components/CalculatorForm.svelte';
	import GuidedMode from '#lib/components/GuidedMode.svelte';
	import ResultsPanel from '#lib/components/ResultsPanel.svelte';
	import SavedSetupsCard from '#lib/components/SavedSetupsCard.svelte';
	import { createCalculatorState } from '#lib/calculator/state.svelte.js';
	import '#lib/styles/calculator.css';

	const calc = createCalculatorState();
	let savedSetupsCard = $state();
	let mode = $state('standard');
	let guidedComplete = $state(false);

	const showResults = $derived(mode === 'standard' || guidedComplete);
	const showSavedSetups = $derived(mode === 'standard');

	function setModeUrl(nextMode) {
		if (typeof window === 'undefined') return;
		const url = new URL(window.location.href);
		if (nextMode === 'guided') {
			url.searchParams.set('mode', 'guided');
		} else {
			url.searchParams.delete('mode');
		}
		window.history.replaceState({}, '', url.pathname + url.search + url.hash);
	}

	onMount(() => {
		calc.loadFromSearch(window.location.search);
		if (new URLSearchParams(window.location.search).get('mode') === 'guided') {
			calc.setTireWidthMode('nominal');
			mode = 'guided';
		}
	});

	async function openForm({ focus = false } = {}) {
		mode = 'standard';
		setModeUrl('standard');
		if (focus) {
			await tick();
			document.getElementById('formHeading')?.focus();
		}
	}

	function openGuided() {
		calc.setTireWidthMode('nominal');
		guidedComplete = false;
		mode = 'guided';
		setModeUrl('guided');
	}

	function exitGuided() {
		openForm({ focus: true });
	}

	function clearAll() {
		calc.clearAll();
		savedSetupsCard?.reset();
		if (window.history.replaceState && window.location.search) {
			window.history.replaceState({}, '', window.location.pathname);
		}
	}

	function startOverGuided() {
		calc.clearAll({ showMissing: false });
		savedSetupsCard?.reset();
		if (window.history.replaceState && window.location.search) {
			window.history.replaceState({}, '', window.location.pathname + '?mode=guided');
		}
	}
</script>

<div class="layout" class:no-results={!showResults}>
	{#if mode === 'guided'}
		<GuidedMode
			{calc}
			bind:completed={guidedComplete}
			onexit={exitGuided}
			onstartover={startOverGuided}
		/>
	{:else}
		<CalculatorForm {calc} onclear={clearAll} onguided={openGuided} />
	{/if}
	{#if showResults}
		<aside class="results-panel">
			<ResultsPanel {calc} />
			{#if showSavedSetups}
				<SavedSetupsCard
					{calc}
					bind:this={savedSetupsCard}
					onopenform={() => openForm({ focus: true })}
				/>
			{/if}
		</aside>
	{/if}
</div>
