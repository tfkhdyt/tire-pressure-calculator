<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { LL, locale } from '#lib/i18n/i18n-svelte.js';
	import { selectLocale } from '#lib/i18n/locale.svelte.js';
	import { urlWithLocale } from '#lib/i18n/url.js';

	let busy = $state(false);

	async function onLanguageChange(event) {
		const control = event.currentTarget;
		const nextLocale = control.value;
		busy = true;
		const activated = await selectLocale(nextLocale, page.data.i18nNamespace);
		if (activated) {
			await goto(urlWithLocale(page.url, nextLocale), {
				replaceState: true,
				noScroll: true,
				keepFocus: true,
				shallow: true
			});
		} else {
			control.value = $locale;
		}
		busy = false;
	}
</script>

<div class="theme-control language-control">
	<label for="language">{$LL.common.language()}</label>
	<select id="language" value={$locale} disabled={busy} onchange={onLanguageChange}>
		<option value="en">{$LL.common.english()}</option>
		<option value="id">{$LL.common.indonesian()}</option>
	</select>
</div>
