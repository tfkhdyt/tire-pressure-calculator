# Bicycle Tire Pressure Calculator

This context estimates pressure for the front and rear wheels of a bicycle. It uses the load, wheels, tires, tube system, surface, and the rider's priority.

## Language

**Saved setup**:
A rider-named saved set of calculator inputs that can be restored with one action. A **Saved setup** holds inputs only; the **Recommended pressure** and the other results are computed again when it is loaded. A rider can send a **Saved setup** to another rider as a **Share code**.
_Indonesian_: Setup tersimpan
_Avoid_: Preset, profile, configuration, favorite

**Bicycle type**:
The frame and handlebar shape of the bicycle. It sets how the load splits between the front and rear wheels.
_Indonesian_: Jenis sepeda
_Avoid_: Bike posture, riding style

**Wheel size**:
The bead seat diameter of a wheel, given in millimetres.
_Indonesian_: Ukuran roda
_Avoid_: Wheel diameter, rim size

**Rim internal width**:
The distance between the rim walls, given in millimetres. It feeds the **Effective tire width** estimate.
_Indonesian_: Lebar internal pelek
_Avoid_: Rim width, inner rim width

**Tire width**:
The nominal width of a tire, given in millimetres.
_Indonesian_: Lebar ban
_Avoid_: Tire size, tyre width

**Tube system**:
The inner tube or tubeless setup inside a tire. It includes the type of rim the tire sits on.
_Indonesian_: Sistem ban
_Avoid_: Tube type, tire setup

**Surface**:
The road or trail condition the bicycle runs on.
_Indonesian_: Permukaan jalan
_Avoid_: Road condition, terrain

**Priority**:
The rider's main goal for the pressure, such as comfort, efficiency, or protection.
_Indonesian_: Prioritas
_Avoid_: Preference, riding goal

**Total weight**:
The rider, the bicycle, water, and bags together. The calculator splits it between the front and rear wheels.
_Indonesian_: Berat total
_Avoid_: Rider weight, system weight, total mass

**Wheel load**:
The share of the total weight carried by one wheel.
_Indonesian_: Beban roda
_Avoid_: Weight split, axle load

**Effective tire width**:
The tire width used in the estimate after the rim width is taken into account. It is estimated from the **Tire width** when the rider leaves the rim width blank.
_Indonesian_: Lebar ban efektif
_Avoid_: Mounted width, measured tire width

**Recommended pressure**:
The target pressure for one wheel. It is the main result of the calculator.
_Indonesian_: Tekanan yang disarankan
_Avoid_: Target pressure, recommended tire pressure, result

**Range**:
The band of pressure around the **Recommended pressure** that the estimate allows for one wheel.
_Indonesian_: Rentang
_Avoid_: Tolerance, suggested band

**Minimum safe pressure**:
The lowest pressure the estimate allows for one wheel. The **Recommended pressure** never falls below it.
_Indonesian_: Tekanan aman minimum
_Avoid_: Hard limit, floor, lower bound

**Maximum safe pressure**:
The highest pressure the estimate allows for one wheel. A hookless rim sets this cap at 72.5 psi.
_Indonesian_: Tekanan aman maksimum
_Avoid_: Hard limit, ceiling, upper bound

**Theme**:
The color scheme used by the calculator. It follows the device or is set to the **Light theme** or the **Dark theme**.
_Indonesian_: Tema
_Avoid_: Appearance, color mode

**System theme**:
The color scheme reported by the device. When the device reports no scheme, the calculator uses the **Light theme**.
_Indonesian_: Tema sistem
_Avoid_: Automatic theme, device mode

**Light theme**:
The color scheme with light surfaces and dark text.
_Indonesian_: Tema terang
_Avoid_: Day mode, light mode

**Dark theme**:
The color scheme with dark surfaces and light text.
_Indonesian_: Tema gelap
_Avoid_: Night mode, dark mode

**Navigation link**:
A link that takes the rider to another page of the calculator site.
_Indonesian_: Tautan navigasi
_Avoid_: Menu item, nav item

**Theme control**:
The input that sets the **Theme** preference to the **System theme**, the **Light theme**, or the **Dark theme**. On the calculator page it sits in the header on wide screens. On narrow screens it sits in the footer.
_Indonesian_: Kontrol tema
_Avoid_: Theme switcher, appearance picker

**Language**:
The language used for text on the calculator site.
_Indonesian_: Bahasa

**Language control**:
The input that sets the **Language** used on the calculator site.
_Indonesian_: Kontrol bahasa

**Share code**:
A compact text that holds one **Saved setup**. A **Share link** can carry it. A **Share code** is a snapshot; it does not change when the **Saved setup** changes.
_Indonesian_: Kode berbagi
_Avoid_: Short code, share token, share key

**Shared setup**:
A **Saved setup** that a rider receives by a **Share code**. A **Shared setup** is not stored until the rider adds it.
_Indonesian_: Setup yang dibagikan
_Avoid_: Received setup, imported setup

**Share link**:
A page address that holds a **Share code** in its query string, so that opening it fills the form and reproduces the **Recommended pressure**.
_Indonesian_: Tautan berbagi
_Avoid_: Permalink, saved link
