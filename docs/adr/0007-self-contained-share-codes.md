# Self-contained share codes for saved setups

Saved setups live in local storage, so they cannot move between devices. A short code could be a random ID that points to stored data, but the site is fully static and the app has no server runtime for user data. A Share code therefore holds the setup itself.

The code is a compact binary payload with a version byte, a flags byte, the setup name in UTF-8, the packed inputs, and a CRC-16 checksum. Crockford base32 encodes the payload, and the `?s=` query parameter carries it. The name and inputs travel; the result and the theme do not. The receiver gets the form and a notice with an Add action. The code is a snapshot: it cannot be revoked or updated, and an edit to the setup makes a new code.

## Considered options

- Server-backed random ID: rejected because it needs a database, a write endpoint, and abuse control, and it breaks the static-only privacy claim.
- Compressed JSON: rejected because the code would be longer and the browser compression API is asynchronous and not universal.
- Base64url: rejected because it is case-sensitive and uses characters that are easy to confuse. Crockford base32 is easy to read and type.
- URL fragment: rejected to keep one query format. The code holds no secret.
- Path segment: rejected because static hosting has no fallback route for an arbitrary path.

## Consequences

- A typical code is about 50 to 60 characters. A long setup name makes a longer code.
- A Share code is not secret. Anyone with it can read the setup.
- Old input query links no longer work. They open an empty form.
- The code format is public. A future change needs a new version, or a decoder that keeps the old version.
- `README.md`, the privacy page, the methodology page, `GLOSSARY.md`, and the tests must describe the code and leave out the old input link.
