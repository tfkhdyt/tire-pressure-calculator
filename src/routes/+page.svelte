<script lang="ts">
	import { onMount } from 'svelte';
	import StartScreen from '#lib/components/StartScreen.svelte';
	import '#lib/styles/calculator.css';

	onMount(() => {
		if (new URLSearchParams(window.location.search).has('s')) {
			window.location.replace('/calculator' + window.location.search);
		}
	});
</script>

<div class="layout start-layout">
	<div class="inputs-panel">
		<StartScreen />
	</div>
</div>
