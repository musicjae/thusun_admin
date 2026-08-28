# TheSun Static Single-App Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the duplicated Next/static implementations with one mobile-first static admin app that preserves browser data and supports project hierarchy, task completion, calendar navigation, and safe backups.

**Architecture:** A small build script reads the sole initial JSON source and generates a deployable data module. `index.html`, `styles.css`, and focused JavaScript modules form the only product implementation; Vitest covers pure state/data logic and a browser pass covers the integrated UI.

**Tech Stack:** HTML5, CSS, browser ES modules, Node.js build script, Vitest, Vercel static output

**Spec:** `docs/superpowers/specs/2026-08-28-static-single-app-redesign.md`

## Global Constraints

- Preserve localStorage key `thesun-command-center-static-v1` and all user-created IDs.
- Support 320px, 375px, 768px, and desktop layouts without hiding any of the six views.
- Keep initial facts in `data/initial-data.json`; do not invent outcomes, dates, or amounts.
- No database, authentication, edit/delete workflow, or third-party integration.
- Every visible control must work; all financial labels describe recorded data, not bank balances.

---

### Task 1: Pure Data Model and Migration

**Files:**
- Create: `static/data-store.js`
- Create: `tests/unit/static-data-store.test.ts`
- Modify: `data/initial-data.json`

**Interfaces:**
- Produces: `mergeInitialData(saved, seed)`, `validateCompanyData(value)`, `toggleTask(data, taskId)`, `projectPath(projects, id)`.

- [ ] Write failing tests proving seed records merge without removing user records, legacy types migrate to `BUSINESS`, invalid backups fail, and task status toggles.
- [ ] Run `pnpm vitest run tests/unit/static-data-store.test.ts` and confirm missing-module failure.
- [ ] Implement the four pure functions without browser globals.
- [ ] Run the focused test and confirm PASS.
- [ ] Commit the task.

### Task 2: Static Build Pipeline and Single Source

**Files:**
- Create: `scripts/build-static.mjs`
- Create: `static/initial-data.generated.js`
- Modify: `package.json`
- Modify: `vercel.json`
- Modify: `tests/unit/static-entry.test.ts`

**Interfaces:**
- Consumes: `data/initial-data.json`.
- Produces: `dist/index.html`, `dist/styles.css`, `dist/app.js`, `dist/data-store.js`, `dist/initial-data.generated.js`.

- [ ] Update the static-entry test to assert the complete `dist` contract and generated data identity.
- [ ] Run the focused test and confirm failure before the build script exists.
- [ ] Implement `node scripts/build-static.mjs` using `fs/promises`, then point Vercel `buildCommand` and `outputDirectory` at it.
- [ ] Run `pnpm build:static` and the focused test; confirm PASS.
- [ ] Commit the task.

### Task 3: Accessible Mobile-First Shell and Views

**Files:**
- Replace: `index.html`
- Create: `styles.css`
- Create: `static/app.js`

**Interfaces:**
- Consumes: generated `initialData` and data-store functions.
- Produces: six view renderers, modal controller, month state, localStorage persistence.

- [ ] Extend static-entry assertions for skip link, six navigation labels, dialog semantics, live status, external CSS/module scripts, and honest financial copy.
- [ ] Run the focused test and confirm it fails against the old monolith.
- [ ] Build the semantic shell, mobile bottom navigation, responsive cards, accessible modal/bottom sheet, and AA color tokens.
- [ ] Implement data-driven dashboard, nested projects, task completion, a six-week Gantt chart, single outcome empty state, navigable calendar, and recorded/planned finance views.
- [ ] Implement project parent selection and all five add forms; task input requires a valid start/end range and opens from the Gantt chart.
- [ ] Run tests and static build; confirm PASS.
- [ ] Commit the task.

### Task 4: Safe Backup and Error States

**Files:**
- Modify: `static/app.js`
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `tests/unit/static-data-store.test.ts`

**Interfaces:**
- Consumes: `validateCompanyData`.
- Produces: confirmed full-replacement import, visible error message, success status, device-local storage notice.

- [ ] Add failing tests for missing collections and invalid record shapes.
- [ ] Run focused tests and confirm failure.
- [ ] Add validation, overwrite confirmation, parse/schema error display, success announcement, and PC/mobile non-sync notice.
- [ ] Run all unit tests and confirm PASS.
- [ ] Commit the task.

### Task 5: Remove Duplicate Product and Verify Deployment

**Files:**
- Remove: `app/`, `components/`, UI-only `features/`, unused public template assets, Next/Tailwind configs and dependencies
- Preserve: relevant pure tests and `data/initial-data.json`
- Modify: `README.md`, `.gitignore`, `package.json`, `pnpm-lock.yaml`

**Interfaces:**
- Produces: one static product implementation and minimal development dependency set.

- [ ] Add a repository test asserting no Next product directories or legacy category strings remain.
- [ ] Run it and confirm failure.
- [ ] Remove duplicate implementation and packages; update README with local preview, build, Vercel, backup, and device-local storage instructions.
- [ ] Run `pnpm install --offline`, `pnpm test`, `pnpm build:static`, and static server checks.
- [ ] Browser-test six views, task toggle, month navigation, modal keyboard behavior, and 320/375/768/desktop viewports; record no console errors.
- [ ] Run `git diff --check` and `rg 'REVENUE|OPERATIONS|TheSun 운영'` with no product hits.
- [ ] Commit the task.
