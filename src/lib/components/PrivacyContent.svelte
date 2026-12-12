<script>
	import { LL } from '#lib/i18n/i18n-svelte.js';
	import { translationList } from '#lib/i18n/list.js';
	import '#lib/styles/privacy.css';
</script>

<section class="card" aria-labelledby="short-heading">
	<h2 id="short-heading">{$LL.privacy.short.heading()}</h2>
	<div class="notice info">
		<p>
			<strong>{$LL.privacy.short.lead()}</strong>
			{$LL.privacy.short.text()}
		</p>
		<p>{$LL.privacy.short.claims()}</p>
		<p>{$LL.privacy.short.share()}</p>
	</div>
</section>

<section class="card" id="owner" aria-labelledby="owner-heading">
	<h2 id="owner-heading">{$LL.privacy.owner.heading()}</h2>
	<p>
		{$LL.privacy.owner.beforeLink()}
		<a href="https://hidayat.dev">{$LL.privacy.owner.link()}</a>{$LL.privacy.owner.afterLink()}
	</p>
	<p>{$LL.privacy.owner.effectiveDate()}</p>
</section>

<section class="card" id="on-device" aria-labelledby="on-device-heading">
	<h2 id="on-device-heading">{$LL.privacy.onDevice.heading()}</h2>
	<p>{$LL.privacy.onDevice.intro()}</p>

	<h3>{$LL.privacy.onDevice.theme.heading()}</h3>
	<p>{$LL.privacy.onDevice.theme.text()}</p>

	<h3>{$LL.privacy.onDevice.saved.heading()}</h3>
	<p>{$LL.privacy.onDevice.saved.text()}</p>

	<h3>{$LL.privacy.onDevice.share.heading()}</h3>
	<p>
		{$LL.privacy.onDevice.share.beforeClear()}
		<strong>{$LL.privacy.onDevice.share.clearAll()}</strong>
		{$LL.privacy.onDevice.share.afterClear()}
	</p>
	<p>
		{$LL.privacy.onDevice.share.loadBefore()}
		<strong>{$LL.privacy.onDevice.share.load()}</strong>{$LL.privacy.onDevice.share.loadAfter()}
	</p>

	<h3>{$LL.privacy.onDevice.language.heading()}</h3>
	<p>{$LL.privacy.onDevice.language.selection()}</p>
	<p>{$LL.privacy.onDevice.language.override()}</p>
	<p>{$LL.privacy.onDevice.language.detection()}</p>

	<h3>{$LL.privacy.onDevice.clipboard.heading()}</h3>
	<p>{$LL.privacy.onDevice.clipboard.text()}</p>
</section>

<section class="card" id="not-collected" aria-labelledby="not-collected-heading">
	<h2 id="not-collected-heading">{$LL.privacy.notCollected.heading()}</h2>
	<ul>
		{#each translationList($LL.privacy.notCollected.items) as item}
			<li>{item()}</li>
		{/each}
	</ul>
	<p>{$LL.privacy.notCollected.closing()}</p>
</section>

<section class="card" id="changes" aria-labelledby="changes-heading">
	<h2 id="changes-heading">{$LL.privacy.changes.heading()}</h2>
	<p>{$LL.privacy.changes.text()}</p>
</section>

<section class="card" id="contact" aria-labelledby="contact-heading">
	<h2 id="contact-heading">{$LL.privacy.contact.heading()}</h2>
	<p>{$LL.privacy.contact.text()}</p>
	<ul>
		{#each translationList($LL.privacy.contact.items) as item}
			<li>{item.label()} <a href={item.href()}>{item.text()}</a></li>
		{/each}
	</ul>
</section>
