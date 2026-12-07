# CI unit tests design

## Intent

Run the existing unit tests automatically on GitHub so a push or pull request cannot silently break the calculator logic, presets, theme, PWA files, or asset links. Deployment stays manual.

## Decisions

- Platform: GitHub Actions, because the repository is hosted at `github.com/tfkhdyt/tire-pressure-calculator`.
- One workflow file: `.github/workflows/test.yml`.
- Triggers: every push and pull request, with no branch filter.
- One job, `test`, on `ubuntu-latest`, with three steps: checkout, `actions/setup-node` with Node 22, and `npm test`.
- No install step. `npm test` runs `node --test`, and every test file uses only Node built-ins. Installing dependencies would add time and is not needed for tests.
- No deploy job. The user chose a tests-only workflow.

## Alternatives

- Tests followed by `wrangler deploy`: rejected, the user chose tests only.
- Adding a separate script or reusable workflow: rejected, one job needs no abstraction.

## Out of scope

- Changing `package.json`, the lockfile, the test files, or any uncommitted work.
- Changing the manual deployment process in `README.md`.
