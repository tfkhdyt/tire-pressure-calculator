<script>
	import { page } from '$app/state';
	import { LL } from '#lib/i18n/i18n-svelte.js';
	import { localizedHref } from '#lib/i18n/url.js';
	import { translationList } from '#lib/i18n/list.js';
	import '#lib/styles/methodology.css';
</script>

<section class="card" aria-labelledby="contents-heading">
	<h2 id="contents-heading">{$LL.methodology.contents.heading()}</h2>
	<ul>
		{#each translationList($LL.methodology.contents.items) as item}
			<li><a href={item.href()}>{item.label()}</a></li>
		{/each}
	</ul>
</section>

<section class="card" id="why" aria-labelledby="why-heading">
	<h2 id="why-heading">{$LL.methodology.why.heading()}</h2>
	<p>{$LL.methodology.why.intro()}</p>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					{#each translationList($LL.methodology.why.comparison.headings) as heading}
						<th scope="col">{heading()}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each translationList($LL.methodology.why.comparison.rows) as row}
					<tr>
						<th scope="row">{row.label()}</th>
						{#each translationList(row.cells) as cell}
							<td>{cell()}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<h3>{$LL.methodology.why.gives.heading()}</h3>
	<ul>
		<li>
			<span class="term">{$LL.methodology.why.gives.audit.term()}</span>
			{$LL.methodology.why.gives.audit.text()}
		</li>
		<li>
			<span class="term">{$LL.methodology.why.gives.bounds.term()}</span>
			{$LL.methodology.why.gives.bounds.text()}
		</li>
		<li>
			<span class="term">{$LL.methodology.why.gives.goal.term()}</span>
			{$LL.methodology.why.gives.goal.text()}
		</li>
		<li>
			<span class="term">{$LL.methodology.why.gives.tubes.term()}</span>
			{$LL.methodology.why.gives.tubes.text()}
		</li>
		<li>
			<span class="term">{$LL.methodology.why.gives.wheels.term()}</span>
			{$LL.methodology.why.gives.wheels.text()}
		</li>
		<li>
			<span class="term">{$LL.methodology.why.gives.access.term()}</span>
			{$LL.methodology.why.gives.access.beforeLink()}
			<a href="#share">{$LL.methodology.why.gives.access.link()}</a>
			{$LL.methodology.why.gives.access.afterLink()}
		</li>
	</ul>

	<h3>{$LL.methodology.why.otherTools.heading()}</h3>
	<p>{$LL.methodology.why.otherTools.text()}</p>
</section>

<section class="card" id="inputs" aria-labelledby="inputs-heading">
	<h2 id="inputs-heading">{$LL.methodology.inputs.heading()}</h2>
	<p>
		{$LL.methodology.inputs.baseline.before()}
		<strong>{$LL.methodology.inputs.baseline.front()}</strong>
		{$LL.methodology.inputs.baseline.middle()}
		<strong>{$LL.methodology.inputs.baseline.rear()}</strong>.
		{$LL.methodology.inputs.baseline.after()}
	</p>
	<p>
		{$LL.methodology.inputs.intro.beforeWheelLoad()}
		<span class="term">{$LL.methodology.inputs.intro.wheelLoad()}</span>
		{$LL.methodology.inputs.intro.between()}
		<span class="term">{$LL.methodology.inputs.intro.effectiveWidth()}</span>
		{$LL.methodology.inputs.intro.after()}
	</p>

	<h3>{$LL.methodology.inputs.totalWeight.heading()}</h3>
	<p>{$LL.methodology.inputs.totalWeight.text()}</p>

	<h3>{$LL.methodology.inputs.bicycleType.heading()}</h3>
	<p>
		{$LL.methodology.inputs.bicycleType.before()}
		<span class="term">{$LL.methodology.inputs.bicycleType.term()}</span>
		{$LL.methodology.inputs.bicycleType.after()}
	</p>

	<h3>{$LL.methodology.inputs.wheelSize.heading()}</h3>
	<p>{$LL.methodology.inputs.wheelSize.text()}</p>

	<h3>{$LL.methodology.inputs.rimWidth.heading()}</h3>
	<p>{$LL.methodology.inputs.rimWidth.text()}</p>

	<h3>{$LL.methodology.inputs.tireWidth.heading()}</h3>
	<p>
		{$LL.methodology.inputs.tireWidth.before()}
		<span class="term">{$LL.methodology.inputs.tireWidth.term()}</span>
		{$LL.methodology.inputs.tireWidth.after()}
	</p>

	<h3>{$LL.methodology.inputs.tubeSystem.heading()}</h3>
	<p>{$LL.methodology.inputs.tubeSystem.text()}</p>

	<h3>{$LL.methodology.inputs.surface.heading()}</h3>
	<p>{$LL.methodology.inputs.surface.text()}</p>

	<h3>{$LL.methodology.inputs.priority.heading()}</h3>
	<p>{$LL.methodology.inputs.priority.text()}</p>

	<h3>{$LL.methodology.inputs.quickReference.heading()}</h3>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					{#each translationList($LL.methodology.inputs.quickReference.headings) as heading}
						<th scope="col">{heading()}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each translationList($LL.methodology.inputs.quickReference.rows) as row}
					<tr>
						<th scope="row">{row.label()}</th>
						{#each translationList(row.cells) as cell}
							<td>{cell()}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<section class="card" id="algorithm" aria-labelledby="algorithm-heading">
	<h2 id="algorithm-heading">{$LL.methodology.algorithm.heading()}</h2>

	<h3>{$LL.methodology.algorithm.idea.heading()}</h3>
	<p>{$LL.methodology.algorithm.idea.text()}</p>

	<h3>{$LL.methodology.algorithm.step1.heading()}</h3>
	<p>{$LL.methodology.algorithm.step1.text()}</p>
	<pre><code>front share = 0.5 + 0.5 x (bicycle share - 0.5)
rear share  = 1 - front share
front load  = total weight x front share
rear load   = total weight x rear share</code></pre>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					{#each translationList($LL.methodology.algorithm.step1.table.headings) as heading}
						<th scope="col">{heading()}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each translationList($LL.methodology.algorithm.step1.table.rows) as row}
					<tr>
						<th scope="row">{row.label()}</th>
						{#each translationList(row.cells) as cell}
							<td>{cell()}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="notice info">
		<strong>{$LL.methodology.algorithm.step1.notice.lead()}</strong>
		{$LL.methodology.algorithm.step1.notice.text()}
	</p>

	<h3>{$LL.methodology.algorithm.step2.heading()}</h3>
	<p>{$LL.methodology.algorithm.step2.text()}</p>
	<pre><code>rim width if blank = clamp(tire width x 0.55, 15, 32) mm
effective width    = tire width + 0.4 x (rim width - 0.5 x tire width)
                   = 0.8 x tire width + 0.4 x rim width</code></pre>
	<p>{$LL.methodology.algorithm.step2.example()}</p>

	<h3>{$LL.methodology.algorithm.step3.heading()}</h3>
	<p>{$LL.methodology.algorithm.step3.text()}</p>
	<pre><code>base psi = 30.0
         x (wheel load / 30.55 kg)^0.80
         x (40.8 mm / effective width)^1.58
         x (622 mm / wheel size)^0.22</code></pre>
	<p>{$LL.methodology.algorithm.step3.explanation()}</p>

	<h3>{$LL.methodology.algorithm.step4.heading()}</h3>
	<p>{$LL.methodology.algorithm.step4.text()}</p>
	<pre><code>pre tube = base x priority factor x surface factor
target   = pre tube x tube factor</code></pre>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					{#each translationList($LL.methodology.algorithm.step4.table.headings) as heading}
						<th scope="col">{heading()}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each translationList($LL.methodology.algorithm.step4.table.rows) as row}
					<tr>
						{#each translationList(row.cells) as cell}
							<td>{cell()}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<h3>{$LL.methodology.algorithm.step5.heading()}</h3>
	<p>{$LL.methodology.algorithm.step5.text()}</p>
	<pre><code>floor factor          = 0.84 for tubeless, 0.935 otherwise
minimum safe pressure = round(pre tube x floor factor)
target                = max(minimum safe pressure, round(target))</code></pre>
	<p>{$LL.methodology.algorithm.step5.explanation()}</p>

	<h3>{$LL.methodology.algorithm.step6.heading()}</h3>
	<p>{$LL.methodology.algorithm.step6.text()}</p>

	<h3>{$LL.methodology.algorithm.step7.heading()}</h3>
	<p>{$LL.methodology.algorithm.step7.text()}</p>

	<h3>{$LL.methodology.algorithm.step8.heading()}</h3>
	<p>{$LL.methodology.algorithm.step8.text()}</p>
</section>

<section class="card" id="example" aria-labelledby="example-heading">
	<h2 id="example-heading">{$LL.methodology.example.heading()}</h2>
	<p>{$LL.methodology.example.text()}</p>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					{#each translationList($LL.methodology.example.table.headings) as heading}
						<th scope="col">{heading()}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each translationList($LL.methodology.example.table.rows) as row}
					<tr>
						<th scope="row">{row.label()}</th>
						{#each translationList(row.cells) as cell}
							<td>{cell()}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<section class="card" id="share" aria-labelledby="share-heading">
	<h2 id="share-heading">{$LL.methodology.share.heading()}</h2>
	<p>
		{$LL.methodology.share.intro.beforeCode()}
		<span class="term">{$LL.methodology.share.intro.code()}</span>
		{$LL.methodology.share.intro.betweenCodeSetup()}
		<span class="term">{$LL.methodology.share.intro.setup()}</span>.
		{$LL.methodology.share.intro.betweenSetupLink()}
		<span class="term">{$LL.methodology.share.intro.link()}</span>
		{$LL.methodology.share.intro.beforeQuery()}
		<code>{$LL.methodology.share.intro.query()}</code>.
		{$LL.methodology.share.intro.afterQuery()}
	</p>
	<p>{$LL.methodology.share.language()}</p>

	<h3>{$LL.methodology.share.create.heading()}</h3>
	<ol>
		<li>
			{$LL.methodology.share.create.open.before()}
			<a href={localizedHref('/', page.url)}>{$LL.methodology.share.create.open.link()}</a>
			{$LL.methodology.share.create.open.after()}
		</li>
		<li>
			{$LL.methodology.share.create.save.before()}
			<strong>{$LL.methodology.share.create.save.button()}</strong>
			{$LL.methodology.share.create.save.after()}
		</li>
		<li>
			{$LL.methodology.share.create.select.before()}
			<strong>{$LL.methodology.share.create.select.button()}</strong>{$LL.methodology.share.create.select.after()}
		</li>
		<li>{$LL.methodology.share.create.copy()}</li>
	</ol>

	<h3>{$LL.methodology.share.open.heading()}</h3>
	<p>
		{$LL.methodology.share.open.beforeLoad()}
		<strong>{$LL.methodology.share.open.load()}</strong>.
		{$LL.methodology.share.open.between()}
		<strong>{$LL.methodology.share.open.add()}</strong>{$LL.methodology.share.open.after()}
	</p>
	<p>{$LL.methodology.share.snapshot()}</p>

	<h3>{$LL.methodology.share.payload.heading()}</h3>
	<p>{$LL.methodology.share.payload.intro()}</p>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					{#each translationList($LL.methodology.share.payload.table.headings) as heading}
						<th scope="col">{heading()}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each translationList($LL.methodology.share.payload.table.rows) as row}
					<tr>
						<th scope="row">{row.label()}</th>
						{#each translationList(row.cells) as cell}
							<td>{cell()}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p>{$LL.methodology.share.payload.details()}</p>

	<h3>{$LL.methodology.share.encoding.heading()}</h3>
	<p>{$LL.methodology.share.encoding.text()}</p>
	<p>{$LL.methodology.share.encoding.exampleIntro()}</p>
	<pre><code>041G-WNVF-E9NP-AS10-CNW6-2VBG-DHJT-03R0-001G-20D4-0T20-6CNZ</code></pre>
	<p>{$LL.methodology.share.encoding.linkIntro()}</p>
	<pre><code>https://tire-pressure.hidayat.dev/?s=041GWNVFE9NPAS10CNW62VBGDHJT03R0001G20D40T206CNZ</code></pre>
	<p>{$LL.methodology.share.encoding.lengths()}</p>

	<h3>{$LL.methodology.share.checks.heading()}</h3>
	<ol>
		{#each translationList($LL.methodology.share.checks.items) as item}
			<li>{item()}</li>
		{/each}
	</ol>
	<p>{$LL.methodology.share.checks.failure()}</p>

	<h3>{$LL.methodology.share.omitted.heading()}</h3>
	<p>{$LL.methodology.share.omitted.text()}</p>

	<h3>{$LL.methodology.share.limits.heading()}</h3>
	<ul>
		{#each translationList($LL.methodology.share.limits.items) as item}
			<li>{item()}</li>
		{/each}
	</ul>
</section>

<section class="card" id="limits" aria-labelledby="limits-heading">
	<h2 id="limits-heading">{$LL.methodology.modelLimits.heading()}</h2>
	<ul>
		{#each translationList($LL.methodology.modelLimits.items) as item}
			<li>{item()}</li>
		{/each}
	</ul>
</section>

<section class="card" id="sources" aria-labelledby="sources-heading">
	<h2 id="sources-heading">{$LL.methodology.sources.heading()}</h2>
	<p>{$LL.methodology.sources.text()}</p>
	<ul>
		{#each translationList($LL.methodology.sources.links) as link}
			<li><a href={link.href()}>{link.title()}</a></li>
		{/each}
	</ul>
</section>
