# Bicycle Tire Pressure Calculator

This context estimates pressure for the front and rear wheels of a bicycle. It uses the load, wheels, tires, tube system, surface, conditions, and the rider's priority.

## Language

**Saved setup**:
A rider-named saved set of calculator inputs that can be restored with one action. A **Saved setup** holds inputs only; the **Recommended pressure** and the other results are computed again when it is loaded. A rider can send a **Saved setup** to another rider as a **Share code**.
_Avoid_: Preset, profile, configuration, favorite

**Guided mode**:
A step-by-step path that asks plain-language questions to fill the calculator inputs. It gives the same results as the calculator form.
_Avoid_: Onboarding mode, wizard, interactive mode, beginner mode

**Bicycle type**:
The frame and handlebar shape of the bicycle. It sets how the load splits between the front and rear wheels.
_Avoid_: Bike posture, riding style

**Wheel size**:
The bead seat diameter of a wheel, given in millimetres.
_Avoid_: Wheel diameter, rim size

**Rim internal width**:
The distance between the rim walls, given in millimetres. It feeds the **Effective tire width** estimate.
_Avoid_: Rim width, inner rim width

**Tire width**:
The nominal width of a tire, given in millimetres or inches. The rider reads it from the sidewall. Choose the nominal tire width input to use it.
_Avoid_: Tire size, tyre width

**Measured tire width**:
The width of the mounted tire casing at its widest point, given in millimetres or inches. Choose the measured tire width input to use it. It replaces the rim-width estimate when selected.
_Avoid_: Real width, actual width

**Tire width input**:
The choice between the **Tire width** and the **Measured tire width**. Only the selected input is shown and used.
_Avoid_: Width mode, measurement type

**Tire width unit**:
The unit for the **Tire width** and **Measured tire width** inputs: millimetres or inches. The estimate uses millimetres.
_Avoid_: Size unit, measurement unit

**Tube system**:
The inner tube or tubeless setup inside a tire. It includes the type of rim the tire sits on.
_Avoid_: Tube type, tire setup

**Surface**:
The road or trail condition the bicycle runs on.
_Avoid_: Road condition, terrain

**Conditions**:
The moisture state of the surface: dry, mixed, or wet. It changes the **Recommended pressure**, not the **Minimum safe pressure**.
_Avoid_: Weather, wetness

**Priority**:
The rider's main goal for the pressure, such as comfort, a balance, or efficiency.
_Avoid_: Preference, riding goal

**Total weight**:
The rider, the bicycle, water, and bags together. The calculator splits it between the front and rear wheels.
_Avoid_: Rider weight, system weight, total mass

**Pressure unit**:
The unit used to show pressure values: psi, bar, or kilopascals (kPa).
_Avoid_: Pressure format, pressure scale

**Weight unit**:
The unit used to show and enter weight values: kilograms (kg) or pounds (lb).
_Avoid_: Weight format, mass unit

**Wheel load**:
The share of the total weight carried by one wheel.
_Avoid_: Weight split, axle load

**Effective tire width**:
The tire width used in the estimate. It is the **Measured tire width** when that input is selected. Otherwise it is estimated from the **Tire width** and the **Rim internal width**.
_Avoid_: Mounted width

**Recommended pressure**:
The target pressure for one wheel. It is the main result of the calculator.
_Avoid_: Target pressure, recommended tire pressure, result

**Range**:
The band of pressure around the **Recommended pressure** that the estimate allows for one wheel.
_Avoid_: Tolerance, suggested band

**Calculation details**:
The step-by-step values behind the **Recommended pressure**, shown in a closed disclosure in the result panel.
_Avoid_: Breakdown, formula view, math details

**Minimum safe pressure**:
The lowest pressure the estimate allows for one wheel. It uses the base pressure from the **Wheel load**, **Wheel size**, and **Effective tire width**, with a factor for tubeless or tubed systems. The **Recommended pressure** never falls below it.
_Avoid_: Hard limit, floor, lower bound

**Maximum safe pressure**:
The highest pressure the estimate allows for one wheel. A hookless rim sets this cap at 72.5 psi.
_Avoid_: Hard limit, ceiling, upper bound

**Theme**:
The color scheme used by the calculator. It follows the device or is set to the **Light theme** or the **Dark theme**.
_Avoid_: Appearance, color mode

**System theme**:
The color scheme reported by the device. When the device reports no scheme, the calculator uses the **Light theme**.
_Avoid_: Automatic theme, device mode

**Light theme**:
The color scheme with light surfaces and dark text.
_Avoid_: Day mode, light mode

**Dark theme**:
The color scheme with dark surfaces and light text.
_Avoid_: Night mode, dark mode

**Navigation link**:
A link that takes the rider to another page of the calculator site.
_Avoid_: Menu item, nav item

**Theme control**:
The input that sets the **Theme** preference to the **System theme**, the **Light theme**, or the **Dark theme**. On the calculator page it sits in the header on wide screens. On narrow screens it sits in the footer.
_Avoid_: Theme switcher, appearance picker

**Result card**:
A PNG image of one calculated setup. It holds the inputs, the **Recommended pressure**, the **Range**, the **Minimum safe pressure**, the **Wheel load**, the **Effective tire width**, and a **Share code** and **Share link**.
_Avoid_: Share image, printout

**Share code**:
A compact text that holds one **Saved setup**. A **Share link** can carry it. A **Share code** is a snapshot; it does not change when the **Saved setup** changes.
_Avoid_: Short code, share token, share key

**Shared setup**:
A **Saved setup** that a rider receives by a **Share code**. A **Shared setup** is not stored until the rider adds it.
_Avoid_: Received setup, imported setup

**Share link**:
A page address that holds a **Share code** in its query string, so that opening it fills the form and reproduces the **Recommended pressure**.
_Avoid_: Permalink, saved link
