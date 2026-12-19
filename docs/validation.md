# Validation against public tire pressure calculators

This table compares the calculator with public pressure recommendations. It is a comparison set, not ground truth. The other calculators answer different questions and use different models. Each source is used with inputs that are as close as possible to the calculator inputs.

The reference values were read on 19 December 2026.

## Shared gravel setup

- Total system weight: 85 kg
- Bicycle type: gravel or endurance road
- Wheel size: 700c (622 mm)
- Tire width: 40 mm (measured width where the source supports it)
- Tube system: tubeless on a hooked rim
- Conditions: dry
- Priority: balanced

This calculator uses **Rough gravel or dirt road** for this comparison. It returns **35 psi front** and **39 psi rear**.

| Source | Source settings | Front (psi) | Rear (psi) | Difference from this calculator (front / rear) |
| --- | --- | --- | --- | --- |
| SRAM / Zipp | Gravel, dry, standard casing, tubeless crochet, 22 mm inner rim | 37.3 | 39.7 | -2.3 / -0.7 |
| Wolf Tooth | Gravel, 29 in / 700c, tubeless, medium casing, 2: XC/Trail Medium | 30.7 | 33.0 | +4.3 / +6.0 |
| SILCA | Category 3 Gravel, 40 mm measured width, 700c, high performance tubeless, 15 mph, gravel weight split | 33.0 | 34.5 | +2.0 / +4.5 |
| Pirelli | 75 kg rider + 10 kg bike, 40 mm, gravel, tubeless, dry | 33.0 | 33.0 | +2.0 / +6.0 |
| Vittoria | 85 kg, 700x40c, Gravel Endurance, tubeless, Enthusiast, hardpack, dry | 34.1 | 35.9 | +0.9 / +3.1 |

## Shared road setup

- Total system weight: 75 kg
- Bicycle type: race or aero road
- Wheel size: 700c (622 mm)
- Tire width: 28 mm (measured width where the source supports it)
- Tube system: tubeless on a hooked rim
- Conditions: dry
- Priority: balanced

This calculator uses **Smooth pavement** for this comparison. It returns **65 psi front** and **68 psi rear**.

| Source | Source settings | Front (psi) | Rear (psi) | Difference from this calculator (front / rear) |
| --- | --- | --- | --- | --- |
| SRAM / Zipp | Road, dry, standard casing, tubeless crochet, 21 mm inner rim | 60.6 | 64.5 | +4.4 / +3.5 |
| Wolf Tooth | Road, 28 mm measured width, 29 in / 700c, tubeless, Performance casing, 4: Perfectly Smooth Pavement | 64.7 | 68.1 | +0.3 / -0.1 |
| SILCA | Worn pavement, 28 mm measured width, 700c, high performance tubeless, 15 mph, road weight split | 74.6 | 76.5 | -9.6 / -8.5 |
| Pirelli | 65 kg rider + 10 kg bike, 28 mm, road, tubeless, dry | 75.0 | 75.0 | -10.0 / -7.0 |
| Vittoria | 75 kg, 700x28c, Road Race, Competition, tubeless without insert, Balanced, smooth asphalt, dry | 61.4 | 63.9 | +3.6 / +4.1 |

## Result

The largest absolute difference is 10 psi. There is no common bias direction across the sources. In each setup, some sources sit above this calculator and some sit below it. The spread comes from different goals and models, not from one clear error.

For that reason, this change does not retune the calibration point, exponents, or factors. Future changes should add new rows before they adjust the model. When a row shows a clear and one-sided error across several sources, record the change in the methodology page and tests.

## Sources

- [SRAM and Zipp, How to Calculate Tire Pressure](https://www.sram.com/en/zipp/learn/how-to-calculate-tire-pressure)
- [Wolf Tooth, Bike Tire Pressure Calculator](https://www.wolftoothcomponents.com/pages/tire-pressure-calculator)
- [SILCA, Pro Tire Pressure Calculator](https://silca.cc/pages/pro-tire-pressure-calculator)
- [Pirelli, Pressure Tool](https://www.pirelli.com/tyres/en-ww/bike/pressure-tool)
- [Vittoria, Tire Pressure Calculator](https://vittoria.com/pages/bicycle-tire-pressure-calculator)
