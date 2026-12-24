<script lang="ts">
	import { Check, Compass, SlidersHorizontal } from '@lucide/svelte';
</script>

<section class="start-card hero" aria-labelledby="startHeading">
	<div class="hero-inner">
		<p class="hero-eyebrow">Simple tire pressure estimates</p>
		<h2 id="startHeading">Find the right pressure for every ride.</h2>
		<span class="hero-rule" aria-hidden="true"></span>
		<p class="start-intro">
			Estimate front and rear tire pressure from your weight, bicycle, tires, surface, and conditions.
			You get a recommended pressure, a safe range, and the minimum safe pressure for each wheel.
		</p>
		<ul class="hero-points" aria-label="What the calculator gives you">
			<li>
				<Check size={18} strokeWidth={2} aria-hidden="true" />
				Front and rear separately
			</li>
			<li>
				<Check size={18} strokeWidth={2} aria-hidden="true" />
				Shows the range and safety limits
			</li>
			<li>
				<Check size={18} strokeWidth={2} aria-hidden="true" />
				Runs on your device and works offline
			</li>
		</ul>

		<div class="hero-choice">
			<h3>Choose how to start</h3>
			<p class="hero-choice-note">
				Both options use the same calculation and give the same Recommended pressure.
			</p>
			<div class="start-options">
				<a
					class="mode-option mode-option--primary"
					id="guidedModeBtn"
					href="/calculator?mode=guided"
				>
					<span class="mode-icon" aria-hidden="true">
						<Compass size={26} strokeWidth={1.75} />
					</span>
					<span class="mode-copy">
						<strong>Guided mode</strong>
						<span class="mode-badge">Recommended for beginners</span>
						<span>Answer simple questions one at a time. Each step explains what to look for.</span>
					</span>
				</a>

				<a class="mode-option" id="standardFormBtn" href="/calculator?mode=standard">
					<span class="mode-icon" aria-hidden="true">
						<SlidersHorizontal size={26} strokeWidth={1.75} />
					</span>
					<span class="mode-copy">
						<strong>Standard form</strong>
						<span>Show all inputs at once. Good when you know your wheel and tire details.</span>
					</span>
				</a>
			</div>
		</div>
	</div>
</section>
