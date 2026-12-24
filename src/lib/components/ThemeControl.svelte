<script lang="ts">
	import { setTheme, themeState } from '#lib/theme.svelte.js';

	let { id, class: className = '' }: { id: string; class?: string } = $props();
</script>

<div class="theme-control {className}">
	<label for={id}>Theme</label>
	<select
		{id}
		data-theme-control
		value={themeState.preference}
		onchange={(event) => setTheme(event.currentTarget.value)}
	>
		<option value="system">System</option>
		<option value="light">Light</option>
		<option value="dark">Dark</option>
	</select>
</div>
