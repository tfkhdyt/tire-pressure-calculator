# Query-based client localization

The site supports English and Indonesian without changing its static hosting or page paths. It uses `typesafe-i18n` with JavaScript and JSDoc, and its generated files are checked in.

A valid explicit `lang` query value has first priority, followed by the saved language preference, browser languages, and English as the fallback. Only the language control saves the preference. Existing `/`, `/methodology`, and `/privacy` paths stay unchanged, and `?lang=en` and `?lang=id` select the language.

English remains statically prerendered. Indonesian is applied on the client after load. Catalogs contain only the active language. The base catalog holds shared interface text, while methodology and privacy have separate namespace catalogs. The web app manifest stays English.

Clear All retains `lang`. Share links carry the active `lang` separately from the Share code.

## Considered options

- Locale paths such as `/id/`: rejected because they would add prerendered routes and change link handling for a client-side preference.
- `svelte-i18n`: rejected because it does not generate locale types from the dictionaries.
- Paraglide: rejected because its compiler and message modules add more tooling than this small JSDoc project needs.

## Consequences

- Selecting Indonesian can show English briefly before client localization runs.
- Without JavaScript, pages stay English.
- Multilingual SEO would require locale paths and separate prerendered pages.
- Generated files are checked in and must be regenerated after catalog changes.
- Methodology and privacy article markup is shared across languages, not duplicated for each language.
