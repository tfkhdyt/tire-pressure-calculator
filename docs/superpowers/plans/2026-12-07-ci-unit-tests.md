# CI Unit Tests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Run the existing unit tests on every push and pull request through GitHub Actions.

**Architecture:** A single GitHub Actions workflow file triggers on push and pull request, checks out the repository, sets up Node 22, and runs `npm test`. No dependency install step and no deploy job.

**Tech Stack:** GitHub Actions, `actions/checkout@v4`, `actions/setup-node@v4`, Node 22, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-07-ci-unit-tests-design.md`

## Global Constraints

- Platform is GitHub Actions; the repository remote is `git@github.com:tfkhdyt/tire-pressure-calculator.git`.
- Workflow path is `.github/workflows/test.yml`.
- Triggers are every push and pull request, with no branch filter.
- Node version is 22.
- The workflow has no install step and no deploy job.
- No secrets or Cloudflare credentials are used.
- Do not modify `package.json`, the lockfile, any test file, or any pre-existing uncommitted file.

## Review Focus

- YAML syntax error: a malformed workflow never runs; pin with a `yaml.safe_load` check in Task 1.
- Wrong Node version: a version below 18 cannot run `node --test`; pin with a check that the workflow requests `22` in Task 1.
- Test discovery from the repository root: `node --test` must find the seven root-level `*.test.js` files; pin with `npm test` from the repository root in Task 1.
- Command drift: the workflow must call the same command the project documents; pin with a check that `package.json` still defines `test: node --test` in Task 1.
- Unnecessary credentials: a tests-only workflow must not request Cloudflare secrets; pin with a check that the workflow contains no `secrets.` reference in Task 1.

---

### Task 1: Add the CI workflow

**Files:**
- Create: `.github/workflows/test.yml`
- Test: `npm test` (existing tests, no changes)

**Interfaces:**
- Consumes: `npm test` from `package.json`, which is `node --test`.
- Produces: a workflow that runs those tests on GitHub for every push and pull request.

- [ ] **Step 1: Write the failing test**

Define the check that the workflow file exists and parses. From the repository root, run:

```sh
test -f .github/workflows/test.yml && python3 -c 'import yaml; yaml.safe_load(open(".github/workflows/test.yml")); print("valid yaml")'
```

Expected: FAIL, because the file does not exist yet.

- [ ] **Step 2: Create `.github/workflows/test.yml` with this exact content**

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npm test
```

No install step: the tests load classic scripts with Node built-ins only. No deploy step and no secrets.

- [ ] **Step 3: Verify the workflow parses and pins Node 22**

Run:

```sh
python3 -c 'import yaml; d = yaml.safe_load(open(".github/workflows/test.yml")); assert d["jobs"]["test"]["steps"][1]["with"]["node-version"] == "22"; assert "secrets." not in open(".github/workflows/test.yml").read(); print("workflow ok")'
```

Expected: PASS with `workflow ok`.

- [ ] **Step 4: Verify the command matches `package.json`**

Run:

```sh
node -e 'const p = require("./package.json"); if (p.scripts.test !== "node --test") process.exit(1); console.log(p.scripts.test)'
```

Expected: PASS with `node --test`.

- [ ] **Step 5: Run the unit tests locally**

Run: `npm test`

Expected: PASS, the same seven test files the workflow will run.

- [ ] **Step 6: Do not commit**

The working tree already has unrelated modified and untracked files. Leave all changes uncommitted unless the user asks to commit.
