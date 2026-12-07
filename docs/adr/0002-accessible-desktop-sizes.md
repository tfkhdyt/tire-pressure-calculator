# Mobile-first layout with accessible desktop sizes

The file locations changed in [ADR 0006](./0006-sveltekit-static-site.md). The size and ordering rules below still apply.

`index.html` is a single static page with a stylesheet in `assets/styles/`. The base rules describe narrow viewports from 320px upward, and `min-width` media queries restore the tablet and desktop layout. DOM order stays equal to the visual order, because CSS `order` would make keyboard and screen-reader order differ from what users see. Help bubbles sit in normal flow on narrow viewports, so they push following fields down instead of covering them. At desktop widths they become absolute bubbles.

ADR 0001 kept desktop text below 16px and desktop hit targets below 44px to preserve the original appearance. We dropped that exception during the WCAG 2.2 AA pass. All text is now at least 16px and every control is at least 44px by 44px at every width.

## Considered options

- Keep the ADR 0001 exception for desktop. Rejected because it left the page below the text sizing and target size requirements.
- Leave the CSS as it was and rely on browser zoom. Rejected because zoom does not fix the authored styles.

## Consequences

- Desktop panels are taller and controls take more space than before.
