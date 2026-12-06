# Mobile-first CSS layout

`index.html` is a single static page with inline CSS. Its layout was originally desktop-first with `max-width` overrides. We rewrote the CSS so the base rules describe narrow viewports from 320px upward, and `min-width` media queries restore the tablet and desktop layouts with their original appearance. DOM order stays equal to the original desktop visual order, because using CSS `order` to reorder elements would make keyboard and screen-reader order differ from what users see.

## Considered options

- Patch the existing `max-width` breakpoints. Rejected because a mobile-first restructure was requested.
- Reorder the DOM for mobile and restore the desktop arrangement with CSS `order`. Rejected because focus order would no longer match visual order.

## Consequences

- Help bubbles sit in normal flow on narrow viewports, so they push following fields down instead of covering them.
- Tap targets reach 44px and body text reaches 16px only on narrow viewports. Desktop sizes stay unchanged.
