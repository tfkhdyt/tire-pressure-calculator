# Bicycle Tire Pressure Calculator

This context estimates cold pressure for the front and rear wheels of a bicycle. It uses the load, wheels, tires, tube system, surface, and the rider's priority.

## Language

**Preset**:
A rider-named saved set of calculator inputs that can be restored with one action. A preset holds inputs only; the **Recommended pressure** and the other results are computed again when it is loaded.
_Avoid_: Saved setup, profile, configuration, favorite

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
The nominal width of a tire, given in millimetres.
_Avoid_: Tire size, tyre width

**Tube system**:
The inner tube or tubeless setup inside a tire. It includes the type of rim the tire sits on.
_Avoid_: Tube type, tire setup

**Surface**:
The road or trail condition the bicycle runs on.
_Avoid_: Road condition, terrain

**Priority**:
The rider's main goal for the pressure, such as comfort, efficiency, or protection.
_Avoid_: Preference, riding goal

**Total weight**:
The rider, the bicycle, water, and bags together. The calculator splits it between the front and rear wheels.
_Avoid_: Rider weight, system weight, total mass

**Wheel load**:
The share of the total weight carried by one wheel.
_Avoid_: Weight split, axle load

**Effective tire width**:
The tire width used in the estimate after the rim width is taken into account. It is estimated from the **Tire width** when the rider leaves the rim width blank.
_Avoid_: Mounted width, measured tire width

**Cold pressure**:
The pressure in a tire before the ride, measured while the tire is cold. The **Recommended pressure** is a cold pressure.
_Avoid_: Hot pressure, riding pressure, warm pressure

**Recommended pressure**:
The target cold pressure for one wheel. It is the main result of the calculator.
_Avoid_: Target pressure, recommended tire pressure, result

**Range**:
The band of pressure around the **Recommended pressure** that the estimate allows for one wheel.
_Avoid_: Tolerance, suggested band

**Minimum safe pressure**:
The lowest pressure the estimate allows for one wheel. The **Recommended pressure** never falls below it.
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

**Mobile navigation drawer**:
A panel that slides over the page on narrow viewports. It holds the **Navigation links** and the **Theme control** for riders who cannot use the desktop header.
_Avoid_: Sidebar, hamburger menu, mobile menu

**Navigation toggle**:
The button that opens the **Mobile navigation drawer** on narrow viewports.
_Avoid_: Hamburger button, hamburger menu, menu icon

**Navigation link**:
A link that takes the rider to another page of the calculator site.
_Avoid_: Menu item, nav item

**Theme control**:
The input that sets the **Theme** preference to the **System theme**, the **Light theme**, or the **Dark theme**.
_Avoid_: Theme switcher, appearance picker
