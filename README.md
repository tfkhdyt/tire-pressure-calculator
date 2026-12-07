# Bicycle Tire Pressure Calculator

A static web page that estimates cold pressure for the front and rear wheels of a bicycle. It shows every coefficient, the calibration point, and the safety bounds for each wheel, so you can repeat the arithmetic before you trust the estimate.

> **Safety note**: This estimate is a cold starting pressure. The model is empirical, and this repository has no tire test data that validates it. Check the limit printed on the tire and the limit set by the rim maker. If the two differ, follow the lower value. Then adjust for signs such as squirm, bounce, or rim strikes.

## Why this project exists

Popular calculators answer different questions. SILCA looks for the pressure where surface impedance starts to slow the bike down. Wolf Tooth looks for the lowest pressure that suits the terrain and equipment. SRAM and Zipp give a starting point for a chosen ride type and rim.

This calculator shows its full arithmetic, gives bounds for each wheel, and lets you state your goal. Both wheels are separate. Everything runs on your device, with no account and no server.

## Quick start

Open `index.html` in a browser. There is no install step, no build step, and no dependency to use the calculator. Install and offline features need HTTP(S) or localhost because browsers do not register service workers from `file://`. The deployed site is at [tire-pressure.hidayat.dev](https://tire-pressure.hidayat.dev).

To serve the folder over HTTP instead:

```sh
npx serve .
```

Then open the local URL that `serve` prints, usually `http://localhost:3000/`.

Press **Calculate** after you change a field. The page does not recalculate while you type. Loading a preset also recalculates. **Copy Result** and **Copy Share Link** become available after a calculation. A theme choice and saved presets are stored in local storage.

## Inputs and outputs

Required inputs:

- **Total weight**: rider, bicycle, water, and bags, in kg.
- **Bicycle type**: frame and handlebar shape. It sets the load split.
- **Wheel size**: bead seat diameter in mm.
- **Tire width**: nominal width in mm. The rear width can differ from the front.
- **Tube system**: inner tube or tubeless setup, including the rim type.
- **Surface**: road or trail condition.
- **Priority**: comfort, efficiency, protection, or a balance of these.
- **Display unit**: psi, bar, or kPa. The form starts at psi. This changes only how the estimate is shown.

Optional inputs:

- **Rim internal width**: distance between the rim walls in mm. Leave it blank to estimate it from tire width.

Display choice:

- **Theme**: system, light, or dark. This does not affect the estimate.

For each wheel the page shows:

- **Recommended pressure**: the cold pressure to start from.
- **Range**: the band around that pressure. Its lower end never falls below the minimum safe pressure.
- **Minimum safe pressure**: the lowest pressure the estimate allows.
- **Wheel load** and **Effective tire width**, shown below the estimate.

See [methodology.html](./methodology.html) for every option, input range, and multiplier.

## Presets

The Presets card sits below the inputs card in the left column. It starts collapsed; select the Presets heading to expand or collapse it. The card saves a named set of the inputs above, including the display unit and the checkbox that makes the rear tire width match the front. It does not store the calculated result or the theme. Selecting a saved preset fills the name field. When you load a preset, the form fills in and the result is recomputed at once.

Presets are saved in this browser's local storage under the key "presets". They are sorted by name. Saving or renaming to a name that is already in use asks before replacing the old preset, and deleting a preset asks before removing it. There is no limit on the number of presets, and no way to move them to another device in this version. The page address and share links are not changed by saving or loading a preset.

Saving a preset needs complete and valid inputs, the same as a result. Names are limited to 60 characters. If local storage is blocked or full, the calculator still works, the preset list is left unchanged, and the status message names the action that failed.

## Worked example

This setup is used throughout the methodology page:

- 75 kg total weight
- Gravel or endurance road bicycle
- 700c wheel, which is 622 mm
- 22 mm rim internal width
- 40 mm tire on both wheels
- Tubeless on a hooked rim
- Asphalt with cracks and small holes
- Balanced priority

It gives **33 psi front** and **36 psi rear**. The range is 32 to 34 psi front and 35 to 37 psi rear. The minimum safe pressure is 30 psi front and 33 psi rear. The wheel load is 35.3 kg front and 39.8 kg rear, and the effective tire width is 40.8 mm on each wheel.

A share link carries the inputs so that one link reproduces the estimate:

```text
index.html?totalWeight=75&bikeType=gravel&wheelSize=622&rimInternalWidth=22&tireWidthFront=40&tubeType=tubeless_hooked&surface=cracked_asphalt&priority=balanced&unit=psi
```

## How the estimate works

- The calculator splits total weight between the wheels. It moves the starting share halfway toward an even split before it uses it.
- It finds the effective tire width from tire width and rim width. A blank rim width becomes `clamp(tire width x 0.55, 15, 32)` mm.
- It scales from one calibration point: 30.0 psi for a 65 kg rider and bicycle on a gravel type, with a 40 mm tire on a 22 mm rim and a 700c wheel. The exponents are 0.80 for wheel load, minus 1.58 for effective tire width, and 0.22 for wheel size.
- Priority and surface factors multiply together. The tube system factor applies after that.
- The minimum safe pressure uses the pressure before the tube system factor. Its factor is 0.84 for tubeless systems and 0.935 otherwise.
- The range is one psi below and one psi above the recommended pressure. A gravel TPU tube gives the recommended pressure to one psi above it instead.
- A hookless rim sets a maximum safe pressure of 72.5 psi. A higher value shows 72 psi, with a range of 71 to 72 psi.

The full arithmetic, all factor tables, and the limits of the model are in [methodology.html](./methodology.html).

## Limits

- The model is empirical and scaled from one calibration point. No research paper or test data in this repository supports the exponents or the multipliers.
- There is no temperature compensation, casing stiffness model, rolling resistance model, or brand specific table. Use another tool when you need those things.
- At extreme inputs, a hookless rim cap can make the minimum safe pressure print above the recommended pressure. Check the tire and rim limits before you ride.
- The page recalculates when you press **Calculate** or load a preset.

## Privacy

All arithmetic runs in your browser. There is no account, no server submission, no cookies, no analytics, no trackers, and no third party scripts. The page writes to local storage for the theme choice and for saved presets, and uses the clipboard only when you click a copy button. Share links carry inputs and leave out the theme.

Read [privacy.html](./privacy.html) for the full policy.

## Development

The project is three HTML files. Each page has one stylesheet in `assets/styles/`. JavaScript lives in five classic scripts in `assets/scripts/`: `theme.js` sets the theme before the page paints, `presets.js` holds the preset rules, `calculator-logic.js` holds the arithmetic and display formatting, `calculator.js` connects the form to that logic, and `pwa.js` registers the service worker. The manifest is `manifest.webmanifest` and the icons are in `icons/`. `sw.js` precaches the published files on install and refreshes them in the background. The calculator has no dependency or build step. Its unit tests use Node's built-in runner with no test dependency; run `npm test` to check preset rules, calculation results, formatting, the theme bootstrap, the PWA files, and that every page links to existing assets. Edit the files directly, then open `index.html` or serve the folder as shown above. Check changes against the worked example and the quick reference table in [methodology.html](./methodology.html). Keep `assets/scripts/calculator-logic.js` and [methodology.html](./methodology.html) in step when you change the arithmetic.

The layout is mobile first and meets WCAG 2.2 AA. All text is at least 16px and every control is at least 44px by 44px at every width. See [ADR 0002](./docs/adr/0002-accessible-desktop-sizes.md). See [ADR 0003](./docs/adr/0003-node-test-runner.md) for the test setup and [ADR 0005](./docs/adr/0005-pwa-offline-strategy.md) for the offline strategy.

Use the terms in [GLOSSARY.md](./GLOSSARY.md) when you write about the domain.

## Deployment

The site runs as a Cloudflare Worker with static assets at [tire-pressure.hidayat.dev](https://tire-pressure.hidayat.dev). Cloudflare manages the DNS record and the certificate for that custom domain.

To deploy a change, install the Wrangler dev dependency and run the deploy script:

```sh
npm install
npm run deploy
```

`wrangler.jsonc` holds the Worker name, compatibility date, and custom domain. `.assetsignore` keeps repository files out of the upload, so only the three HTML files, `assets/scripts/`, `assets/styles/`, `icons/`, `favicon.svg`, `manifest.webmanifest`, and `sw.js` are published. Run `npm run preview` to check a change locally before you deploy.

## Contributing

Issues and pull requests are welcome at [github.com/tfkhdyt/tire-pressure-calculator](https://github.com/tfkhdyt/tire-pressure-calculator). Keep `index.html` and `methodology.html` in step when you change the arithmetic.

## Credits

Built by [Taufik Hidayat](https://hidayat.dev).

## License

Released under the MIT license. See [LICENSE](./LICENSE).
