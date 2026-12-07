# Drawer link padding and theme selector position

## Intent

Remove the left and right padding from the navigation links in the mobile drawer so they align with the drawer edge. Put the theme selector flush at the bottom of the drawer on the calculator page, where it currently sits above an empty gap.

## Goals

- Drawer links align with the brand text and the drawer padding edge.
- The theme selector sits at the bottom of the drawer, above the 16px drawer padding.

## Non-goals

- Change the drawer markup, JavaScript, or theme behavior.
- Change the desktop header theme control.
- Change link tap target height or link text.

## Constraints

- The drawer CSS is duplicated in three stylesheets: `assets/styles/index.css`, `assets/styles/methodology.css`, and `assets/styles/privacy.css`.
- Links must keep a 44px minimum height and full drawer width for tapping.

## Approaches

1. Change `.drawer-nav a` padding from `10px 12px` to `10px 0` in all three stylesheets, and add `flex: 0 0 auto` to `.drawer-theme` in index.css. This is the chosen approach. It is a small CSS-only change and keeps the HTML shared across pages.
2. Remove the `theme-control` class from the drawer markup in index.html. This also fixes the flex basis, but makes the drawer markup inconsistent with the other two pages, so it was not chosen.

## Decided how

- Link padding becomes `10px 0` in the three stylesheets. The hover highlight then spans the full drawer width.
- `.drawer-theme` in index.css gets `flex: 0 0 auto`. This overrides the `flex: 0 0 150px` inherited from `.theme-control`, which was sized for the desktop header and becomes a 150px height in the column drawer. With `margin-top: auto`, the content-sized block pins the selector to the bottom.

## Left to the builder

- Verify the change in all three stylesheets and run the existing tests.
