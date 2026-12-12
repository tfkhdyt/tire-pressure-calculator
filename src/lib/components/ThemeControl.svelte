<script>
	import { setTheme, themeState } from '#lib/theme.svelte.js';
	import { LL } from '#lib/i18n/i18n-svelte.js';

	let { id, class: className = '' } = $props();
</script>

<div class="theme-control {className}">
	<label for={id}>{$LL.theme.label()}</label>
	<select
		{id}
		data-theme-control
		value={themeState.preference}
		onchange={(event) => setTheme(event.currentTarget.value)}
	>
		<option value="system">{$LL.theme.system()}</option>
		<option value="light">{$LL.theme.light()}</option>
		<option value="dark">{$LL.theme.dark()}</option>
	</select>
</div>
