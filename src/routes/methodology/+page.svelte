<script lang="ts">
	import '#lib/styles/methodology.css';
</script>

<section class="card" aria-labelledby="contents-heading">
	<h2 id="contents-heading">On this page</h2>
	<ul>
		<li><a href="#why">Why use this calculator</a></li>
		<li><a href="#inputs">How each input changes the result</a></li>
		<li><a href="#algorithm">The algorithm</a></li>
		<li><a href="#example">Worked example</a></li>
		<li><a href="#validation">Validation against public calculators</a></li>
		<li><a href="#share">Share a setup</a></li>
		<li><a href="#limits">Limits of this model</a></li>
		<li><a href="#sources">Sources for the comparison</a></li>
	</ul>
</section>

<section class="card" id="why" aria-labelledby="why-heading">
	<h2 id="why-heading">Why use this calculator</h2>
	<p>
		Popular calculators give good starting pressures. They answer different questions. SILCA solves
		for the pressure where surface impedance starts to slow the bike down. Wolf Tooth looks for the
		lowest pressure that still suits the terrain and equipment. SRAM and Zipp give a starting point for
		a chosen ride type and rim. This calculator shows its full arithmetic, gives safety bounds for each
		wheel, and lets you state your goal.
	</p>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">Calculator</th>
					<th scope="col">Question it answers</th>
					<th scope="col">Main inputs it asks for</th>
					<th scope="col">What its pages explain</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">This calculator</th>
					<td>What pressure fits the load, tire volume, surface, conditions, and your stated goal?</td>
					<td>
						Total weight, bicycle type, wheel size, rim internal width, nominal or measured tire
						width, tube system, surface, conditions, and priority.
					</td>
					<td>Every coefficient, exponent, multiplier, and the calibration point. All of it is on this page.</td>
				</tr>
				<tr>
					<th scope="row">SILCA Pro</th>
					<td>
						How high can we inflate before surface impedance takes over and rolling resistance rises
						again?
					</td>
					<td>System weight, riding surface, tire size, and bike type.</td>
					<td>
						The reasoning behind the breakpoint idea and links to its rolling resistance field tests.
					</td>
				</tr>
				<tr>
					<th scope="row">Wolf Tooth</th>
					<td>What is the lowest pressure consistent with terrain, riding style, and equipment?</td>
					<td>
						Weight, tire setup, casing type, riding conditions, inflation and riding temperature,
						wheel size, and measured or sidewall tire width for each wheel.
					</td>
					<td>
						Its low pressure philosophy and a description of each setting, including temperature
						compensation.
					</td>
				</tr>
				<tr>
					<th scope="row">SRAM or Zipp AXS</th>
					<td>What starting pressure fits this ride type, tire, casing, wheel diameter, and rim?</td>
					<td>
						Ride type, dry or wet surface, system weight, front and rear tire width, tire casing,
						wheel diameter, rim type, and inner rim width.
					</td>
					<td>How to find each input. The calculator runs in the AXS app or on the web.</td>
				</tr>
			</tbody>
		</table>
	</div>

	<h3>What this gives you</h3>
	<ul>
		<li>
			<span class="term">You can audit the number.</span> The formula, the calibration point, and every
			multiplier are written below. The result panel also has a closed Show calculation disclosure with
			the load split, effective width, base pressure, each factor, the floor, the cap, and the rounded
			values for each wheel. You can repeat the arithmetic yourself before you trust the result.
		</li>
		<li>
			<span class="term">You get bounds, not a bare number.</span> Each wheel gets a recommended
			pressure, a range, and a minimum safe pressure. A hookless rim has a hard cap.
		</li>
		<li>
			<span class="term">You state the goal.</span> Priority is an input with published factors. SILCA
			optimizes for the impedance breakpoint. Wolf Tooth aims for the lowest workable pressure. SRAM
			gives a starting point for the ride type you pick.
		</li>
		<li>
			<span class="term">The tube system changes the result here.</span> SILCA states that tire style
			does not change its breakpoint pressure. Here the tube system changes the multiplier and the
			minimum safe pressure.
		</li>
		<li>
			<span class="term">Both wheels are separate.</span> Front and rear use their own load and
			their own tire width. With the same width checkbox on, one tire width applies to both wheels.
		</li>
		<li>
			<span class="term">Nothing stands between you and the number.</span> This is one progressive web
			app. It installs to your device and works offline. No account or product catalog is needed. A
			<a href="#share">Share code</a> carries every input, so one link reproduces the exact result.
		</li>
		<li>
			<span class="term">You can save the result card.</span> The Download PNG button in the result panel
			draws the setup, the front and rear results, and the Share code or Share link on your device. The
			image is saved as a PNG file.
		</li>
	</ul>

	<h3>When another tool fits better</h3>
	<p>
		Pick a different calculator if you need temperature compensation, brand or casing specific tables, or
		a breakpoint derived from rolling resistance tests. This calculator does not model temperature,
		casing stiffness, or rolling resistance, and it has no brand specific tables.
	</p>
</section>

<section class="card" id="inputs" aria-labelledby="inputs-heading">
	<h2 id="inputs-heading">How each input changes the result</h2>
	<p>
		All examples below start from one setup. That setup is 75 kg total weight, a gravel or endurance road
		bicycle, a 700c or 622 mm wheel, a 22 mm internal rim width, a 40 mm tire on both wheels, tubeless
		on a hooked rim, worn pavement, dry conditions, and balanced priority. It gives
		<strong>33 psi front</strong> and <strong>36 psi rear</strong>. The range is 31 to 35 psi front and 34
		to 38 psi rear. The minimum safe pressure is 30 psi front and 33 psi rear.
	</p>
	<p>
		Each change below alters one input and leaves the rest at this setup. These words follow the project
		glossary. A <span class="term">wheel load</span> is the share of total weight on one wheel. An
		<span class="term">effective tire width</span> is the width used in the estimate. It is the
		measured width when <strong>Tire width input</strong> is set to <strong>Measured width</strong>.
		Otherwise it is an estimate from nominal width and rim width.
	</p>

	<h3>Total weight</h3>
	<p>
		This is rider, bicycle, water, and bags. The model uses kilograms from 35 to 160. The form can show
		kilograms (kg) or pounds (lb). The pound range is 78 to 352 lb, which stays inside the kilogram
		range. More weight raises both pressures. Load enters the base formula with an exponent of 0.80.
		Going from 75 kg to 85 kg raises the front from 33 to 36 psi and the rear from 36 to 40 psi. A
		heavier system needs more internal pressure to keep the tire from deforming too far.
	</p>

	<h3>Pressure unit and weight unit</h3>
	<p>
		<strong>Pressure unit</strong> changes the display of the <strong>Recommended pressure</strong>,
		<strong>Range</strong>, and <strong>Minimum safe pressure</strong> between psi, bar, and kPa. The
		<strong>Recommended pressure</strong> shows a second unit below it: bar when the main unit is psi,
		and psi when the main unit is bar or kPa. <strong>Weight unit</strong> changes the display of the
		<strong>Total weight</strong> input and the <strong>Wheel load</strong> between kg and lb. Both
		settings are display preferences. The estimate still works in psi and kilograms. The settings do
		not change the result and are not stored in a <strong>Share code</strong>.
	</p>

	<h3>Bicycle type</h3>
	<p>
		This sets the <span class="term">wheel load</span> split. Choose gravel or endurance road, race or
		aero road, upright flat bar, or folding. Upright and folding bicycles carry more weight on the rear.
		Aero road carries more on the front than gravel. The calculator moves each share halfway toward an
		even split before it uses it. From the baseline, switching to an upright flat bar bicycle lowers the
		front from 33 to 31 psi and raises the rear from 36 to 38 psi.
	</p>

	<h3>Wheel size</h3>
	<p>
		This is the bead seat diameter in mm. Options run from 622 mm, which is 700c or 29 in, down to 349 mm,
		which is 16 in. Smaller wheels raise pressure. The exponent is 0.22, so the effect is small. Going
		from 622 mm to 584 mm keeps the front at 33 psi and raises the rear from 36 to 37 psi after rounding.
		A smaller wheel has a shorter contact patch, so it needs slightly more pressure for the same load.
	</p>

	<h3>Rim internal width</h3>
	<p>
		This is the distance between the rim walls in mm, from 13 to 35. It is optional. It does not
		change the result when <strong>Measured width</strong> is selected. A wider rim spreads the casing
		and adds air volume, so pressure falls. Going from 22 mm to 28 mm lowers the front from 33 to 30 psi
		and the rear from 36 to 33 psi. Leave it blank and the calculator estimates it as tire width times
		0.55, held between 15 and 32 mm. At a 40 mm tire the estimate is 22 mm, which matches the baseline.
	</p>

	<h3>Tire width</h3>
	<p>
		This is the nominal width, from 23 to 65 mm (0.91 to 2.55 in). Choose <strong>Nominal width</strong>
		in <strong>Tire width input</strong> to enter it. <strong>Tire width unit</strong> switches the
		input between millimetres and inches, and the estimate uses millimetres. It has the strongest
		effect. The exponent on <span class="term">effective tire width</span> is negative 1.58. Going from
		40 mm to 44 mm lowers the front from 33 to 29 psi and the rear from 36 to 32 psi. Going from 40 mm
		to 28 mm raises the front to 50 psi and the rear to 55 psi. A wider tire holds more air and supports
		the load at a lower pressure. Set a different rear width by clearing the same width checkbox.
	</p>

	<h3>Measured tire width</h3>
	<p>
		Choose <strong>Measured width</strong> in <strong>Tire width input</strong> to use it instead of
		nominal width, so only the measured width fields are shown. Measure the widest point of the mounted
		tire casing with calipers. Use a value from 20 to 75 mm (0.79 to 2.95 in) in millimetres or
		inches. The measured width becomes the <span class="term">effective tire width</span> and the rim
		width no longer changes it. This is the most accurate way to account for how a tire sits on a rim.
		With the same width checkbox on, one measured value applies to both wheels.
	</p>
	<p>
		At the baseline, a measured width of 42.5 mm replaces the 40.8 mm estimate and gives 31 psi front and
		34 psi rear. The minimum safe pressure falls to 28 psi front and 31 psi rear because the wider
		effective tire carries the load with less pressure.
	</p>

	<h3>Tube system</h3>
	<p>
		This is the inner tube or tubeless setup inside the tire. The options are butyl, TPU, tubeless on a
		hooked rim, and tubeless on a hookless rim. Tubeless and hookless multiply the base by 0.91. Butyl
		multiplies by 1.00. TPU multiplies by 0.97. Switching from tubeless to butyl raises the front from 33
		to 36 psi and the rear from 36 to 40 psi. Tubeless removes the pinch flat risk, so the tire can work
		at lower pressure. A TPU tube uses the same symmetric range as the other options. A hookless rim
		caps the target at 72 psi.
	</p>

	<h3>Road surface</h3>
	<p>
		This is the condition the bicycle runs on. Worn pavement multiplies by 1.00. Smooth pavement
		multiplies by 1.06. Poor pavement multiplies by 1.08. Rough gravel or dirt road multiplies by 0.94.
		Rough gravel lowers the front from 33 to 31 psi and the rear from 36 to 34 psi. Smooth pavement raises
		them to 35 and 38 psi. Poor pavement raises them to 35 and 39 psi. Rough surfaces favor lower pressure
		for grip and bump absorption. Sharp holes and smooth surfaces favor more pressure for speed or pinch
		protection.
	</p>

	<h3>Conditions</h3>
	<p>
		This is the moisture state of the surface. Dry multiplies by 1.00. Mixed multiplies by 0.95. Wet
		multiplies by 0.90. Wet and mixed conditions lower the target pressure for a larger contact patch and
		more grip. At the baseline, mixed conditions give 31 psi front and 34 psi rear. Wet conditions lower
		the target to the floor and give 30 psi front and 33 psi rear. Conditions do not change the minimum
		safe pressure.
	</p>

	<h3>Priority</h3>
	<p>
		This is your main goal. Comfort multiplies by 1.00. Balanced multiplies by 1.07. Efficiency
		multiplies by 1.14. Comfort gives 31 psi front and 34 psi rear. Efficiency gives 35 and 38 psi.
		Comfort favors a softer tire that absorbs bumps. Efficiency reduces casing flex losses. Priority does
		not change the minimum safe pressure.
	</p>

	<h3>Quick reference table</h3>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">One change from the baseline</th>
					<th scope="col">Front pressure</th>
					<th scope="col">Rear pressure</th>
				</tr>
			</thead>
			<tbody>
				<tr><th scope="row">Baseline</th><td>33 psi</td><td>36 psi</td></tr>
				<tr><th scope="row">Total weight 85 kg</th><td>36 psi</td><td>40 psi</td></tr>
				<tr><th scope="row">Upright flat bar bicycle</th><td>31 psi</td><td>38 psi</td></tr>
				<tr><th scope="row">Wheel 584 mm</th><td>33 psi</td><td>37 psi</td></tr>
				<tr><th scope="row">Rim 28 mm</th><td>30 psi</td><td>33 psi</td></tr>
				<tr><th scope="row">Tire 44 mm</th><td>29 psi</td><td>32 psi</td></tr>
				<tr><th scope="row">Tire 28 mm</th><td>50 psi</td><td>55 psi</td></tr>
				<tr><th scope="row">Measured width 42.5 mm</th><td>31 psi</td><td>34 psi</td></tr>
				<tr><th scope="row">Butyl tube</th><td>36 psi</td><td>40 psi</td></tr>
				<tr><th scope="row">TPU tube</th><td>35 psi</td><td>38 psi</td></tr>
				<tr><th scope="row">Smooth pavement</th><td>35 psi</td><td>38 psi</td></tr>
				<tr><th scope="row">Rough gravel</th><td>31 psi</td><td>34 psi</td></tr>
				<tr><th scope="row">Poor pavement</th><td>35 psi</td><td>39 psi</td></tr>
				<tr><th scope="row">Mixed conditions</th><td>31 psi</td><td>34 psi</td></tr>
				<tr><th scope="row">Wet conditions</th><td>30 psi</td><td>33 psi</td></tr>
				<tr><th scope="row">Comfort priority</th><td>31 psi</td><td>34 psi</td></tr>
				<tr><th scope="row">Efficiency priority</th><td>35 psi</td><td>38 psi</td></tr>
			</tbody>
		</table>
	</div>

</section>

<section class="card" id="algorithm" aria-labelledby="algorithm-heading">
	<h2 id="algorithm-heading">The algorithm</h2>

	<h3>The idea in plain words</h3>
	<p>
		Start from one measured reference setup. Scale the pressure for load, tire volume, and wheel diameter.
		Multiply by your choices for priority, surface, conditions, and tube system. Raise the result to a
		minimum safe pressure if needed. Add a range that scales with target pressure. Apply the hookless cap
		when it applies. Round to whole psi for display. The calculator works in psi internally and converts
		only when it shows the result.
	</p>

	<h3>Step 1: Split the load</h3>
	<p>
		Bicycle type gives a starting front share. The calculator moves it halfway toward an even split. The
		rear takes the rest.
	</p>
	<pre><code>front share = 0.5 + 0.5 x (bicycle share - 0.5)
rear share  = 1 - front share
front load  = total weight x front share
rear load   = total weight x rear share</code></pre>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">Bicycle type</th>
					<th scope="col">Starting front share</th>
					<th scope="col">Share used: front / rear</th>
				</tr>
			</thead>
			<tbody>
				<tr><th scope="row">Gravel or endurance road</th><td>0.44</td><td>0.47 / 0.53</td></tr>
				<tr><th scope="row">Race or aero road</th><td>0.47</td><td>0.485 / 0.515</td></tr>
				<tr><th scope="row">Upright flat bar</th><td>0.38</td><td>0.44 / 0.56</td></tr>
				<tr><th scope="row">Folding</th><td>0.36</td><td>0.43 / 0.57</td></tr>
			</tbody>
		</table>
	</div>
	<p class="notice info">
		<strong>Loads shown in the result.</strong> The wheel load figures beside the result use these same
		shares. For the baseline they show 35.3 kg at the front and 39.8 kg at the rear.
	</p>

	<h3>Step 2: Find the effective tire width</h3>
	<p>
		A measured width replaces the estimate. If no measured width is given, the rim width changes how
		wide the tire sits. If you leave the rim width blank, the calculator estimates it first.
	</p>
	<pre><code>if measured width is present:
effective width = measured width
else:
rim width if blank = clamp(tire width x 0.55, 15, 32) mm
effective width    = tire width + 0.4 x (rim width - 0.5 x tire width)
                   = 0.8 x tire width + 0.4 x rim width</code></pre>
	<p>
		At the baseline without a measured width this is 40 + 0.4 x (22 - 20) = 40.8 mm for each wheel. With
		a measured width of 42.5 mm, the effective width is 42.5 mm for each wheel.
	</p>

	<h3>Step 3: Scale from the calibration point</h3>
	<p>
		The base pressure is a power law from one reference setup. The same reference load is used for both
		wheels.
	</p>
	<pre><code>base psi = 30.0
         x (wheel load / 30.55 kg)^0.80
         x (40.8 mm / effective width)^1.58
         x (622 mm / wheel size)^0.22</code></pre>
	<p>
		The calibration point is a 65 kg rider and bicycle on a gravel type, with a 40 mm tire on a 22 mm rim
		and a 700c wheel. It gives 30.0 psi at the front and about 33.0 psi at the rear. The reference load of
		30.55 kg is 65 kg x 0.47. The rear starts higher because the rear share is 0.53.
	</p>

	<h3>Step 4: Apply the multipliers</h3>
	<p>
		Priority, surface, and conditions multiply together first. The tube system multiplies after that.
	</p>
	<pre><code>pre tube = base x priority factor x surface factor x conditions factor
target   = pre tube x tube factor</code></pre>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">Priority</th><th scope="col">Factor</th>
					<th scope="col">Surface</th><th scope="col">Factor</th>
					<th scope="col">Conditions</th><th scope="col">Factor</th>
					<th scope="col">Tube system</th><th scope="col">Factor</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>Comfort</td><td>1.00</td>
					<td>Worn pavement</td><td>1.00</td>
					<td>Dry</td><td>1.00</td>
					<td>Butyl</td><td>1.00</td>
				</tr>
				<tr>
					<td>Balanced</td><td>1.07</td>
					<td>Smooth pavement</td><td>1.06</td>
					<td>Mixed</td><td>0.95</td>
					<td>TPU</td><td>0.97</td>
				</tr>
				<tr>
					<td>Efficiency</td><td>1.14</td>
					<td>Poor pavement</td><td>1.08</td>
					<td>Wet</td><td>0.90</td>
					<td>Tubeless hooked or hookless</td><td>0.91</td>
				</tr>
				<tr>
					<td></td><td></td>
					<td>Rough gravel</td><td>0.94</td>
					<td></td><td></td>
					<td></td><td></td>
				</tr>
			</tbody>
		</table>
	</div>

	<h3>Step 5: Apply the minimum safe pressure</h3>
	<p>
		The floor uses the base pressure from load, wheel size, and effective tire width. It does not use
		priority, surface, or conditions. This keeps the floor tied to structure and load.
	</p>
	<pre><code>floor factor          = 0.90 for tubeless, 1.00 for tubes
minimum safe pressure = round(base x floor factor)
target                = max(minimum safe pressure, round(target))</code></pre>
	<p>
		At the baseline the base values are 33.64 psi front and 37.03 psi rear. The floors are 30 psi and 33
		psi. The pre tube values are 35.99 psi front and 39.62 psi rear. Both targets stay above their floors.
	</p>

	<h3>Step 6: Set the range</h3>
	<p>
		The range is a 5 percent band around the rounded target, with a minimum of 1 psi. Its low end never
		falls below the minimum safe pressure.
	</p>
	<pre><code>band = max(1, round(target x 0.05))
low  = max(minimum safe pressure, target - band)
high = target + band</code></pre>
	<p>
		At the baseline the band is 2 psi. The ranges are 31 to 35 psi front and 34 to 38 psi rear. A
		hookless rim caps the high end at 72 psi.
	</p>

	<h3>Step 7: Cap a hookless rim</h3>
	<p>
		Only a hookless rim has a cap. Any target above 72.5 psi becomes 72 psi, and its range high end
		never goes above 72 psi. For example, 100 kg total weight, 28 mm tires on a 22 mm rim, poor pavement,
		efficiency priority, dry conditions, and a hookless rim give 72 psi on both wheels with ranges of 68
		to 72 psi.
	</p>

	<h3>Step 8: Round and display</h3>
	<p>
		Targets and floors are whole psi. The result shows the selected <strong>Pressure unit</strong>. It
		uses 0.0689476 bar per psi and 6.894757 kPa per psi. When the selected unit is not psi, the
		secondary value shows psi. The unit changes only the display. Weight shows in kilograms or pounds,
		using 2.2046226218 pounds per kilogram.
	</p>
</section>

<section class="card" id="example" aria-labelledby="example-heading">
	<h2 id="example-heading">Worked example</h2>
	<p>
		Here is the baseline setup followed through every step. The same numbers appear in the quick
		reference table.
	</p>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">Step</th><th scope="col">Front</th><th scope="col">Rear</th>
				</tr>
			</thead>
			<tbody>
				<tr><th scope="row">Load after the split</th><td>35.25 kg</td><td>39.75 kg</td></tr>
				<tr><th scope="row">Effective width</th><td>40.8 mm</td><td>40.8 mm</td></tr>
				<tr><th scope="row">Base pressure</th><td>33.64 psi</td><td>37.03 psi</td></tr>
				<tr><th scope="row">After priority, surface, and conditions, factor 1.07</th><td>35.99 psi</td><td>39.62 psi</td></tr>
				<tr><th scope="row">After tubeless factor 0.91</th><td>32.75 psi</td><td>36.06 psi</td></tr>
				<tr><th scope="row">Minimum safe pressure</th><td>30 psi</td><td>33 psi</td></tr>
				<tr><th scope="row">Rounded target</th><td>33 psi</td><td>36 psi</td></tr>
				<tr><th scope="row">Range</th><td>31 to 35 psi</td><td>34 to 38 psi</td></tr>
			</tbody>
		</table>
	</div>
</section>

<section class="card" id="validation" aria-labelledby="validation-heading">
	<h2 id="validation-heading">Validation against public calculators</h2>
	<p>
		This chart compares the estimate with five public calculators on two shared setups. It is a
		comparison set, not ground truth. Each public tool answers a different question and uses different
		inputs and models.
	</p>
	<ul>
		<li>
			<strong>Gravel setup:</strong> 85 kg total, gravel or endurance road bicycle, 700c wheel, 40 mm
			tire, tubeless on a hooked rim, dry, balanced priority. This calculator uses rough gravel and gives
			35 psi front and 39 psi rear.
		</li>
		<li>
			<strong>Road setup:</strong> 75 kg total, race or aero road bicycle, 700c wheel, 28 mm tire,
			tubeless on a hooked rim, dry, balanced priority. This calculator uses smooth pavement and gives 65
			psi front and 68 psi rear.
		</li>
	</ul>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">Source</th>
					<th scope="col">Gravel setup, front / rear psi</th>
					<th scope="col">Road setup, front / rear psi</th>
				</tr>
			</thead>
			<tbody>
				<tr><th scope="row">This calculator</th><td>35 / 39</td><td>65 / 68</td></tr>
				<tr><th scope="row">SRAM or Zipp</th><td>37.3 / 39.7</td><td>60.6 / 64.5</td></tr>
				<tr><th scope="row">Wolf Tooth</th><td>30.7 / 33.0</td><td>64.7 / 68.1</td></tr>
				<tr><th scope="row">SILCA</th><td>33.0 / 34.5</td><td>74.6 / 76.5</td></tr>
				<tr><th scope="row">Pirelli</th><td>33.0 / 33.0</td><td>75.0 / 75.0</td></tr>
				<tr><th scope="row">Vittoria</th><td>34.1 / 35.9</td><td>61.4 / 63.9</td></tr>
			</tbody>
		</table>
	</div>
	<p>
		The largest difference is 10 psi. The sources disagree in both directions, so there is no single
		bias to correct. For that reason, the calibration point, exponents, and multipliers stay the same.
		The repository file <code>docs/validation.md</code> records the source settings, differences, and
		review date.
	</p>
</section>

<section class="card" id="share" aria-labelledby="share-heading">
	<h2 id="share-heading">Share a setup</h2>
	<p>
		A <span class="term">Share code</span> holds one <span class="term">Saved setup</span>. The code
		carries the setup name, the inputs, the tire width input choice, the tire width unit, and the same
		width choice. A <span class="term">Share link</span> puts the code in the page address as
		<code>?s=</code>. Another rider can open it on another device. The code does not need an account or
		a server.
	</p>

	<h3>Create a Share code</h3>
	<ol>
		<li>Open the <a href="/">calculator</a> and fill the form.</li>
		<li>In the Saved setups card, choose <strong>Save</strong> and name the setup.</li>
		<li>Select the saved setup and choose <strong>Share</strong>.</li>
		<li>Copy the code or the link from the dialog.</li>
	</ol>

	<h3>Open a Share code</h3>
	<p>
		Open the Share link, or open the Saved setups card and paste the code or the full link into
		<strong>Load from Share code</strong>. The form fills, and the estimate appears. The card also offers
		<strong>Add to saved setups</strong>.
	</p>
	<p>
		The code is a snapshot. It does not expire, and it does not change when the saved setup changes. An
		edit to the setup makes a new code.
	</p>

	<h3>What the code holds</h3>
	<p>
		Version 3 is the current format. The code is a compact binary payload, not a JSON object. The bytes
		are packed in this order:
	</p>
	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">Part</th>
					<th scope="col">Size</th>
					<th scope="col">Value</th>
				</tr>
			</thead>
			<tbody>
				<tr><th scope="row">Version</th><td>1 byte</td><td>3</td></tr>
				<tr>
					<th scope="row">Flags</th>
					<td>1 byte</td>
					<td>
						Bit 0: same width. Bit 1: rim width present. Bit 2: Measured width selected. Bit 3:
						Inches selected.
					</td>
				</tr>
				<tr><th scope="row">Name length</th><td>1 byte</td><td>UTF-8 byte count</td></tr>
				<tr><th scope="row">Name</th><td>Variable</td><td>UTF-8</td></tr>
				<tr><th scope="row">Total weight</th><td>2 bytes</td><td>(kg - 35) x 100</td></tr>
				<tr><th scope="row">Bicycle type</th><td>1 byte</td><td>Option index</td></tr>
				<tr><th scope="row">Wheel size</th><td>1 byte</td><td>Option index</td></tr>
				<tr><th scope="row">Tube system</th><td>1 byte</td><td>Option index</td></tr>
				<tr><th scope="row">Surface</th><td>1 byte</td><td>Option index</td></tr>
				<tr><th scope="row">Conditions</th><td>1 byte</td><td>Option index</td></tr>
				<tr><th scope="row">Priority</th><td>1 byte</td><td>Option index</td></tr>
				<tr>
					<th scope="row">Front tire width</th>
					<td>2 bytes</td>
					<td>
						Nominal width: (mm - 23) x 100. Measured width: (mm - 20) x 100. Always in millimetres.
					</td>
				</tr>
				<tr>
					<th scope="row">Rear tire width</th>
					<td>2 bytes, optional</td>
					<td>
						Same encoding as the front tire width. Omitted when the same width flag is on.
					</td>
				</tr>
				<tr>
					<th scope="row">Rim internal width</th>
					<td>2 bytes, optional</td>
					<td>(mm - 13) x 100. Omitted when the input is blank.</td>
				</tr>
				<tr>
					<th scope="row">Checksum</th>
					<td>2 bytes</td>
					<td>CRC-16 CCITT-FALSE over the bytes above</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p>
		The 16-bit numbers are little-endian. Numeric values use two decimals, so every form step is exact.
		A value with more decimals is rounded to two. The code stores tire widths in millimetres. The
		decoder converts them back to inches when the inches flag is on.
	</p>
	<p>
		The decoder still reads version 1 and version 2 codes. A version 1 code gets Mixed for Conditions
		and blank measured widths. A version 2 code uses millimetres, and it selects Measured width when it has
		a measured width or Nominal width when it does not. Old TPU tube values map to the single TPU
		option. A removed protection priority maps to Balanced and shows a notice.
	</p>

	<h3>How the code is encoded</h3>
	<p>
		The payload is encoded with Crockford base32. The alphabet leaves out I, L, O, and U to avoid
		confusion. The display groups the code in four characters with hyphens. The link uses the same code
		without hyphens. The decoder ignores case, hyphens, and whitespace. It also treats I and L as 1, and
		O as 0.
	</p>
	<p>The worked example setup produces this code:</p>
	<pre><code>0C1G-WNVF-E9NP-AS10-CNW6-2VBG-DHJT-03R0-0010-2001-MG38-80YH-FR</code></pre>
	<p>The same code in a link:</p>
	<pre><code>https://tire-pressure.hidayat.dev/?s=0C1GWNVFE9NPAS10CNW62VBGDHJT03R000102001MG3880YHFR</code></pre>
	<p>
		A typical code is about 55 to 65 characters with hyphens, or about 50 without. A long setup name
		makes a longer code.
	</p>

	<h3>How the code is checked</h3>
	<ol>
		<li>The input must be 512 characters or fewer after hyphens and whitespace are removed.</li>
		<li>The input must use only Crockford base32 characters, including the aliases I, L, and O.</li>
		<li>The version byte must be 1, 2, or 3.</li>
		<li>The flag byte must use only the bits for that version.</li>
		<li>The name must be 1 to 60 characters, valid UTF-8, and free of control characters.</li>
		<li>The byte length must match the optional fields.</li>
		<li>The CRC-16 must match the payload.</li>
		<li>Every option index and numeric value must be in the published range.</li>
	</ol>
	<p>
		A code that fails any check is rejected as a whole. The form is not changed, and the page shows an
		error.
	</p>

	<h3>What the code does not hold</h3>
	<p>
		The code does not hold the Recommended pressure, the Range, the Minimum safe pressure, the Theme,
		the Pressure unit, or the Weight unit. The receiver recomputes the estimate from the inputs. The
		theme and both display units stay on each device.
	</p>

	<h3>Limits of a Share code</h3>
	<ul>
		<li>
			The code is a snapshot. It does not expire and cannot be revoked. An edit to the setup makes a
			new code.
		</li>
		<li>The code is not secret. Anyone with it can read the setup.</li>
		<li>Treat the code as untrusted input. The decoder checks every field.</li>
		<li>
			Old input query links are not read. They open an empty form. Use a Share code link.
		</li>
	</ul>
</section>

<section class="card" id="limits" aria-labelledby="limits-heading">
	<h2 id="limits-heading">Limits of this model</h2>
	<ul>
		<li>
			This is an empirical model scaled from one calibration point. It is not derived from first
			principles, and this project contains no tire test data that validates it.
		</li>
		<li>
			The validation chart compares public calculators. Those tools use different methods and answer
			different questions, so they are not a substitute for tire test data.
		</li>
		<li>It does not model temperature, casing stiffness, brand specific tires, or rolling resistance.</li>
		<li>
			The result is a starting pressure. Check the limit printed on the tire and the limit set by the rim
			maker. If the two differ, follow the lower value.
		</li>
		<li>
			Use the result as a starting point. Adjust it for how the tire feels and for signs such as squirm,
			bounce, or rim strikes.
		</li>
	</ul>
</section>

<section class="card" id="sources" aria-labelledby="sources-heading">
	<h2 id="sources-heading">Sources for the comparison</h2>
	<p>
		These are the primary pages used for the comparisons above. They were read on 7 December 2026 and 19
		December 2026.
	</p>
	<ul>
		<li>
			<a href="https://silca.cc/blogs/silca/tire-pressure-calculator-explained"
				>SILCA, Tire Pressure Calculator Explained</a
			>
		</li>
		<li>
			<a href="https://silca.cc/pages/pro-tire-pressure-calculator"
				>SILCA, Professional Tire Pressure Calculator</a
			>
		</li>
		<li>
			<a href="https://wolftoothcomponents.com/pages/tire-pressure-calculator"
				>Wolf Tooth, Bike Tire Pressure Calculator</a
			>
		</li>
		<li>
			<a href="https://www.sram.com/en/zipp/learn/how-to-calculate-tire-pressure"
				>SRAM and Zipp, How to Calculate Tire Pressure</a
			>
		</li>
		<li>
			<a href="https://axs.sram.com/guides/tire/pressure">SRAM AXS, Tire Pressure Guide</a>
		</li>
		<li>
			<a href="https://www.pirelli.com/tyres/en-ww/bike/pressure-tool"
				>Pirelli, Pressure Tool</a
			>
		</li>
		<li>
			<a href="https://vittoria.com/pages/bicycle-tire-pressure-calculator"
				>Vittoria, Tire Pressure Calculator</a
			>
		</li>
	</ul>
</section>
