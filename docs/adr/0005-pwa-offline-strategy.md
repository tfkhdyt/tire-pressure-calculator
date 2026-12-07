Superseded by [ADR 0006](./0006-sveltekit-static-site.md).

# Offline PWA support uses a hand written service worker with stale while revalidate

The site has no build step, so a generated service worker is not available. `sw.js` keeps a hand maintained list of every published file, precaches it on install, and uses stale while revalidate for same origin GET requests. This gives full offline use from the first visit and lets content changes reach users on the next navigation without a version bump. `pwa.js` skips registration under `file:` so the documented quick start still runs the calculator without a server.

## Considered options

- Workbox or a bundler plugin. Rejected because the project has no build step and adding one would change the documented quick start and test setup.
- Precache only. Rejected because a newly published file would stay offline until someone edited the cache list.
- Network first. Rejected because serving the cached copy at once keeps navigation fast on a slow connection.
- An update prompt. Rejected because a calculator has no engagement feature that justifies the interruption.

## Consequences

- `PRECACHE_URLS` in `sw.js` must change whenever a published file is added or removed. `pwa.test.js` checks that every listed file exists.
- When the app shell or an icon is renamed, the manifest, the HTML links, `sw.js`, and `pwa.test.js` must change together.
- Install and offline features need HTTP(S) or localhost. Opening `index.html` from disk still runs the calculator itself.
