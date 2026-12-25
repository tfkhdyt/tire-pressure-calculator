# Bicycle Tire Pressure Calculator

A progressive web app that estimates pressure for the front and rear wheels of a bicycle. It installs to your device and works offline. It shows every coefficient, the calibration point, and the safety bounds for each wheel, so you can repeat the arithmetic before you trust the estimate.

> **Safety note**: This estimate is a starting pressure. The model is empirical, and this repository has no tire test data that validates it. Check the limit printed on the tire and the limit set by the rim maker. If the two differ, follow the lower value. Then adjust for signs such as squirm, bounce, or rim strikes.

## Why this project exists

Popular calculators answer different questions. SILCA looks for the pressure where surface impedance starts to slow the bike down. Wolf Tooth looks for the lowest pressure that suits the terrain and equipment. SRAM and Zipp give a starting point for a chosen ride type and rim.

This calculator shows its full arithmetic, gives bounds for each wheel, and lets you state your goal. Both wheels are separate. Everything runs on your device, with no account and no server.

## Quick start

Install the dependencies and start the development server:

```sh
pnpm install
pnpm dev
```

Open the local URL that Vite prints, usually `http://localhost:5173/`.

To check the production build:

```sh
pnpm build
pnpm preview
```

The app is fully prerendered. A SvelteKit development server or any HTTP host is needed, because the browser must load the compiled assets and the service worker. The deployed app is at [tire-pressure.hidayat.dev](https://tire-pressure.hidayat.dev).

The root page at `/` is a full-width hero landing page. It introduces the calculator, lists what the result gives you, and links to the two modes on the calculator page at `/calculator`. **Guided mode** opens at `/calculator?mode=guided` and is recommended for beginners. It asks one plain-language question per step and explains each answer with an example and a photo. **Standard form** opens at `/calculator?mode=standard` and shows all inputs at once. The calculator page defaults to the standard form when the URL has no `mode` value. A **Saved setup** or **Share link** opens the standard form. An old Share link at `/?s=...` opens the standard form on the calculator page.

In **Guided mode**, use Back, Next, and Exit on each step. Next is disabled until the required inputs on the current step have a value. Next checks only the current step. **Start over** clears all inputs, restores the Mixed and Balanced defaults, and returns to step 1. The **Conditions** step starts at Mixed and the **Priority** step starts at Balanced. The **Rim internal width** step is optional and has a Skip action. After the last step, **Calculate** shows the same results panel with **Change answers** and **Exit to standard form**. The standard form has a **Use Guided mode** button at the top.

In the standard form, press **Calculate** after you change a field. The page does not recalculate while you type. Loading a saved setup also recalculates. Opening a Share link with a saved setup shows the estimate at once. Use **Share** in the Saved setups card to send a setup to another rider. The theme choice, the pressure unit, the weight unit, and saved setups are stored in local storage.

## Inputs and outputs

Required inputs:

- **Total weight**: rider, bicycle, water, and bags, in kilograms (kg) or pounds (lb).
- **Bicycle type**: frame and handlebar shape. It sets the load split.
- **Wheel size**: bead seat diameter in mm.
- **Tire width**: choose **Nominal width** to use the number on the tire sidewall, or **Measured width** to use the widest point of the mounted casing. Only the selected input is shown and used. Enter the front and rear width in mm or inches. The rear width can differ from the front.
- **Tube system**: inner tube or tubeless setup, including the rim type.
- **Surface**: smooth pavement, worn pavement, poor pavement, or rough gravel or dirt road.
- **Conditions**: dry, mixed (default), or wet.
- **Priority**: comfort, efficiency, or a balance of these.

Optional inputs:

- **Rim internal width**: distance between the rim walls in mm, from 13 to 35 mm. Leave it blank to estimate it from nominal tire width. It does not change the result when **Measured width** is selected.

Display choices:

- **Theme**: system, light, or dark. This does not affect the estimate. On the calculator page the control sits in the header on wide screens. On narrow screens it sits in the footer.
- **Pressure unit**: psi, bar, or kPa. It changes the display only. The estimate works in psi internally. The default is psi. The control sits in the result panel.
- **Weight unit**: kilograms (kg) or pounds (lb). It changes the **Total weight** input and the **Wheel load** display. The estimate works in kilograms internally. The default is kg. The control sits beside the **Total weight** input.
- Both unit choices are stored in local storage under the keys "pressureUnit" and "weightUnit". They are not part of a saved setup or a Share code.

For each wheel the page shows:

- **Recommended pressure**: the pressure to start from, in the selected pressure unit, with a second unit below it. The second unit is bar when the main unit is psi, and psi when the main unit is bar or kPa.
- **Range**: the band around that pressure. It is 5 percent of the target, with a minimum of 1 psi. Its lower end never falls below the minimum safe pressure. A hookless rim caps the high end at 72 psi. It shows in the selected pressure unit.
- **Minimum safe pressure**: the lowest pressure the estimate allows. It uses the base pressure only, with 0.90 for tubeless systems and 1.00 for tube systems. Priority, surface, and conditions do not change it. It shows in the selected pressure unit.
- **Wheel load** and **Effective tire width**, shown below the estimate. **Wheel load** shows in the selected weight unit.
- **Show calculation**: a closed disclosure below the estimate. It shows the priority, surface, conditions, tube system, and minimum safe pressure multipliers; the load split; the effective tire width; the base pressure; the pressure after the shared multipliers; the pressure after the tube system; the **Minimum safe pressure**; the **Maximum safe pressure**; the rounded **Recommended pressure**; and the **Range** for each wheel.
- **Download PNG**: a button below the calculation details and above the notices. It draws a result card on a canvas in your browser. The card holds the setup inputs, the front and rear **Recommended pressure**, **Range**, **Minimum safe pressure**, **Wheel load**, **Effective tire width**, and a **Share code** and **Share link** for the calculated setup. It downloads as `tire-pressure-front-<front>-rear-<rear>.png`. The Share code matches the last calculation, even if the form has unsaved edits after **Calculate**. It uses no server and no external library.

See the [methodology page](https://tire-pressure.hidayat.dev/methodology) for every option, input range, and multiplier.

## Guided mode

Guided mode uses the same inputs, calculation, and result as the standard form. The step order is:

1. Total weight
2. Bicycle type
3. Wheel size
4. Tire width
5. Rim internal width (optional, with Skip)
6. Tube system
7. Surface
8. Conditions (default Mixed)
9. Priority (default Balanced, with Calculate)

The **Tire width** step asks for nominal **Tire width** in millimetres or inches. It has a "The rear tire width is different" checkbox. **Measured tire width** stays in the standard form. If a rider enters Guided mode while **Measured tire width** is active, Guided mode sets **Tire width input** to nominal and asks for the sidewall width. Exiting Guided mode fills the standard form with the current answers, and the standard form can reopen Guided mode at step 1. Both modes share the same calculator page, so the answers stay in place when you switch.

The local images in `static/guided/` show each option on the Bicycle type, Tube system, and Surface steps, plus the Tire width and Rim internal width steps. Wheel size has no photos. The hooked and hookless tubeless options use original cross-section diagrams. Each image has alt text, and photos have a photo credit. Sources and licenses are in [docs/photo-credits.md](./docs/photo-credits.md). The service worker precaches these images with the rest of the build output.

## Saved setups

The Saved setups card sits below the results card in the right column. It starts collapsed; select the Saved setups heading to expand or collapse it. The card saves a named set of the inputs above, including the tire width input choice, the tire width unit, and the checkbox that makes the rear tire width match the front. It does not store the calculated result or the theme. Choose Save to open a dialog and enter the setup name. To fill the form and recompute the result, select a saved setup and choose Load.

Saved setups are stored in this browser's local storage under the key "presets". The key keeps its old name so data from earlier versions still loads. The entries are sorted by name. The save dialog starts with the name of the selected setup. Save replaces that setup. Clear the name or type another name to create a new setup. A name that belongs to a different setup is rejected. Choose Rename to open the same dialog with the current name of the selected setup. Delete opens a confirmation dialog. There is no limit on the number of saved setups. A saved setup always stores **Total weight** in kilograms, even when the form shows pounds.

Choose Share to open a dialog with a Share code and a Share link. The code holds the setup name and inputs. The link puts the code in the page address. Send either one to another rider. The code does not expire and does not change when the setup changes; an edit makes a new code.

Share codes use version 3. A version 3 code holds the tire width input choice and the unit, with one tire width per wheel in millimetres. It stores **Total weight** in kilograms. The pressure unit and the weight unit are display preferences and are not in the code. The decoder still reads version 1 and version 2 codes. A version 2 code uses millimetres, and it uses Measured width when it has a measured width or Nominal width when it does not. A version 1 code uses Mixed for Conditions and leaves measured widths blank. Old TPU tube values become the single TPU tube option. A removed protection priority becomes Balanced, and the page shows a notice. Saved setups with an old TPU tube or protection priority get the same mapping when they load.

To open a setup from a code, open the Saved setups card and paste the code or the full link into **Load from Share code**, then choose **Load code**. The form fills, and a notice with an **Add to saved setups** button appears. Add saves the setup if the name is free. If the name is taken, the Add action opens the save dialog with the conflict message. Saving or loading a saved setup does not change the page address.

Saving a setup needs complete and valid inputs, the same as a result. Names are limited to 60 characters. A Share code stores numeric values to two decimals. If local storage is blocked or full, the calculator still works, the setup list is left unchanged, and the status message names the action that failed.

## Worked example

This setup is used throughout the methodology page:

- 75 kg total weight
- Gravel or endurance road bicycle
- 700c wheel, which is 622 mm
- 22 mm rim internal width
- 40 mm tire on both wheels
- Tubeless on a hooked rim
- Worn pavement
- Dry conditions
- Balanced priority

Measure the actual tires if you can. Choose **Measured width** in **Tire width input** to use a measured width in place of nominal width and rim width.

It gives **33 psi front** and **36 psi rear**. The range is 31 to 35 psi front and 34 to 38 psi rear. The minimum safe pressure is 30 psi front and 33 psi rear. The wheel load is 35.3 kg front and 39.8 kg rear, and the effective tire width is 40.8 mm on each wheel.

A Share link carries the setup in a Share code, so one link reproduces the estimate:

```text
https://tire-pressure.hidayat.dev/calculator?s=0C1GWNVFE9NPAS10CNW62VBGDHJT03R000102001MG3880YHFR
```

The Share code is:

```text
0C1G-WNVF-E9NP-AS10-CNW6-2VBG-DHJT-03R0-0010-2001-MG38-80YH-FR
```

The code holds the name "Worked example" and the inputs above. A receiver can open the link, or paste the code or the full link into **Load from Share code** in the Saved setups card. The old `.html` paths still redirect to the clean page path, and the query string is kept. Old input query links are not read; they open an empty form.

## How the estimate works

- The calculator splits total weight between the wheels. It moves the starting share halfway toward an even split before it uses it.
- It finds the effective tire width from the measured tire width when **Measured width** is selected. When **Nominal width** is selected, it uses the nominal tire width and rim width. A blank rim width becomes `clamp(tire width x 0.55, 15, 32)` mm.
- It scales from one calibration point: 30.0 psi for a 65 kg rider and bicycle on a gravel type, with a 40 mm tire on a 22 mm rim and a 700c wheel. The exponents are 0.80 for wheel load, minus 1.58 for effective tire width, and 0.22 for wheel size.
- Priority, surface, and conditions factors multiply together. The tube system factor applies after that. TPU has a factor of 0.97.
- The minimum safe pressure uses the base pressure before the priority, surface, and conditions factors. Its factor is 0.90 for tubeless systems and 1.00 for tube systems.
- The range is a 5 percent band around the rounded target, with a minimum of 1 psi. Its low end never falls below the minimum safe pressure.
- A hookless rim sets a maximum safe pressure of 72.5 psi. Targets above it show 72 psi, and the high end of the range never goes above 72 psi.
- The public calculator comparison set is in [docs/validation.md](./docs/validation.md).

The full arithmetic, all factor tables, and the limits of the model are on the [methodology page](https://tire-pressure.hidayat.dev/methodology).

## Limits

- The model is empirical and scaled from one calibration point. The comparison set in `docs/validation.md` uses five public calculators, but they answer different questions and are not tire test data.
- There is no temperature compensation, casing stiffness model, rolling resistance model, or brand specific table. Use another tool when you need those things.
- At extreme inputs, a hookless rim cap can make the minimum safe pressure print above the recommended pressure. Check the tire and rim limits before you ride.
- The page recalculates when you press **Calculate**, load a saved setup, or open a Share link.

## Privacy

All arithmetic runs in your browser. There is no account, no server submission, no cookies, no analytics, no trackers, and no third party scripts. The Guided mode photos are local files. The photo credit links open Wikimedia Commons only when you select them. The page writes to local storage for the theme choice, the pressure unit, the weight unit, and saved setups, and uses the clipboard only when you click a copy button. Share links carry a Share code. The code holds the setup name and inputs and leaves out the theme and both display units.

The site is fully prerendered at build time. Cloudflare serves static files only.

Read the [privacy policy](https://tire-pressure.hidayat.dev/privacy) for the full policy.

## Development

The project is a SvelteKit 3 app with Svelte 5 runes and static prerendering. The code is TypeScript. `svelte-check` checks the TypeScript and Svelte files with TypeScript 7 through `@sveltejs/ts-content-mapper`. Svelte support for TypeScript 7 is experimental. `src/sw.js` and `scripts/check-build.mjs` stay JavaScript because they run in the service worker and directly under Node.

- `src/routes/` holds the four pages: the landing page at `/`, the calculator page at `/calculator`, the methodology page at `/methodology`, and the privacy page at `/privacy`.
- `src/routes/+layout.svelte` holds the shared header, footer navigation, theme control, and service worker registration.
- `src/lib/components/` holds the landing page start screen, Guided mode, the calculator form, the results panel, the saved setups card, the shared field, and the theme control.
- `src/lib/calculator/` holds the arithmetic, the field metadata, the shared choice options, the Guided mode steps, and the form state.
- `src/lib/units.ts`, `src/lib/result-card.ts`, `src/lib/saved-setups.ts`, `src/lib/share-code.ts`, `src/lib/theme.svelte.ts`, `src/lib/tooltip.svelte.ts`, and `src/lib/pwa.ts` hold the browser-side helpers.
- `src/lib/styles/` holds `base.css` and one stylesheet per page.
- `src/sw.js` is the service worker source. `@vite-pwa/sveltekit` injects the precache list at build time and writes `build/sw.js`. The worker precaches the build output on install, uses network-first for page loads with a cache fallback when offline, and uses stale-while-revalidate for other same-origin GET requests.
- `static/` holds the manifest, the favicon, the icons, the Guided mode photos in `static/guided/`, and the local font files in `static/fonts/`. The fonts are Inter for text and JetBrains Mono for code, both from Google Fonts (SIL Open Font License 1.1) and served from this site, so the pages stay offline-capable and make no third-party requests.

Run the type check with `pnpm check`. It runs `svelte-check` with TypeScript 7. The CI workflow runs it before the tests and the build.

Run the unit and component tests with `pnpm test`. The tests use Vitest, jsdom, and Testing Library. They cover the calculation rules, the public calculator validation set, the saved setup store, Share codes, theme resolution, the landing page, Guided mode steps and photos, the form flows, and the theme control.

The build also has a separate check. Run `pnpm build` and then `pnpm test:build`. The check confirms that the four pages, the manifest, the icons, the Guided mode photos, the local fonts, the service worker, and every local link exist in `build/`.

Edit a file and let the development server reload the page. Check changes against the worked example and the quick reference table on the methodology page. Keep `src/lib/calculator/logic.ts` and the methodology page in step when you change the arithmetic.

The layout is mobile first and meets WCAG 2.2 AA. All text is at least 16px and every control is at least 44px by 44px at every width. See [ADR 0002](./docs/adr/0002-accessible-desktop-sizes.md). See [ADR 0006](./docs/adr/0006-sveltekit-static-site.md) for the framework, build, service worker, and test decisions. It replaces ADR 0003, ADR 0004, and ADR 0005.

Use the terms in [GLOSSARY.md](./GLOSSARY.md) when you write about the domain.

## Deployment

The site runs as a Cloudflare Worker with static assets at [tire-pressure.hidayat.dev](https://tire-pressure.hidayat.dev). Cloudflare manages the DNS record and the certificate for that custom domain.

To deploy a change, install the dependencies and run the deploy script:

```sh
pnpm install
pnpm deploy
```

`pnpm deploy` runs the SvelteKit build and then `wrangler deploy`. `wrangler.jsonc` holds the Worker name, compatibility date, custom domain, and the `build/` asset directory. Only the build output is uploaded.

## Contributing

Issues and pull requests are welcome at [github.com/tfkhdyt/tire-pressure-calculator](https://github.com/tfkhdyt/tire-pressure-calculator). Keep `src/lib/calculator/logic.ts` and the methodology page in step when you change the arithmetic.

## Credits

Built by [Taufik Hidayat](https://hidayat.dev).

## License

Released under the MIT license. See [LICENSE](./LICENSE).
