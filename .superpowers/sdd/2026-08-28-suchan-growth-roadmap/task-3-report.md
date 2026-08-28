# Task 3 verification report — Suchan growth roadmap UI

## Delivered

- Added a growth profile to project cards when student-goal fields are available. The seeded Suchan card now presents `50명 → 200명`, a progress indicator, strategy period, capacity status, and task-budget usage against its 3,000,000 won cap.
- Imported and consumed `taskDependencyState` in the static UI. Scheduled Gantt tasks are grouped by their `phase`; each row resolves predecessors from `dependsOnTaskIds` and shows predecessor names, date range, budget, KPI, and one of `완료`, `진행 가능`, or `선행 업무 대기`.
- Added distinct ready, blocked, and done Gantt bar treatments while retaining the existing horizontally scrollable Gantt region and sticky task-label column. Mobile-specific Gantt sizing remains in the existing media query.
- Added the requested static-shell regression assertions for the domain helper/data fields and new CSS hooks.

## TDD evidence

1. Added `renders Suchan growth data and dependency-aware Gantt source hooks` in `tests/unit/static-entry.test.ts` before production changes.
2. Ran `pnpm vitest run tests/unit/static-entry.test.ts`; it failed as expected because `taskDependencyState` was absent from `static/app.js`.
3. Implemented the UI slice and reran the focused test; 4 tests passed.

## Final verification

- `pnpm vitest run tests/unit/static-entry.test.ts` — 4 passed.
- `node --check static/app.js` — passed.
- `git diff --check` — passed.
- `pnpm test` — 17 passed across 4 files.
- `pnpm build:static` — passed.

## Self-review

- Growth markup is conditional, so legacy projects without new growth fields retain their prior card layout.
- Dependency lookup ignores missing predecessor IDs safely and relies on the Task 1 helper for the blocked decision.
- The Gantt timeline is derived from all scheduled tasks and remains horizontally scrollable, so the final August 2027 phase stays aligned with its weekly header rather than being clipped after six weeks.

## Round 1 — full-roadmap Gantt correction

### Root cause and fix

The original Gantt constructed exactly 42 daily columns and clamped each task end to column 42. Tasks after the first six weeks therefore produced start columns beyond the header axis. The UI now uses `ganttTimeline()` to derive the earliest start, latest end, and inclusive number of weekly columns from all scheduled tasks. Its headers and every bar use the same 53-week timeline, so the full September 2026 through August 2027 roadmap remains inside the scrollable axis.

### Regression test and verification

- Added `creates a weekly timeline that contains the full roadmap instead of clipping it at six weeks` in `tests/unit/static-data-store.test.ts`. It covers a September 2026 task and an August 2027 task, expects the inclusive 53-week range, and explicitly rejects a 42-week axis.
- Added the `ganttTimeline` shell-usage assertion in `tests/unit/static-entry.test.ts`.
- RED: `pnpm vitest run tests/unit/static-data-store.test.ts tests/unit/static-entry.test.ts` failed with `TypeError: ganttTimeline is not a function` and the missing static usage assertion.
- GREEN: the same focused command passed: 15 tests across 2 files.
- Seed check: `node --input-type=module -e '…ganttTimeline(data.tasks)…'` returned `{"startAt":"2026-09-01","endAt":"2027-08-31","weekCount":53}`.
- Full verification: `pnpm test` passed (18 tests across 4 files); `pnpm build:static`, `node --check static/app.js`, and `git diff --check` passed.

## Round 2 — renderer-layout regression coverage

- Added `ganttLayout()` as the rendering-facing layout model consumed by `static/app.js`; it returns the weekly header dates and each scheduled task’s start/end grid columns from one shared 53-week axis.
- Added `maps the final roadmap bar inside the same weekly axis used for Gantt headers` in `tests/unit/static-data-store.test.ts`. It requires 53 headers and verifies the final August task maps to columns 50–53 with a four-column span. Reintroducing the former 42-column clamp makes this test fail.
- RED: `pnpm vitest run tests/unit/static-data-store.test.ts` failed because `ganttLayout` did not exist.
- GREEN: `pnpm vitest run tests/unit/static-data-store.test.ts tests/unit/static-entry.test.ts` passed (16 tests across 2 files). `pnpm test` passed (19 tests across 4 files); `node --check static/app.js`, `git diff --check`, and `pnpm build:static` passed.
- Implementation commit: `22b3a20 fix: align Gantt headers and bars`.

## Round 3 — production-renderer regression coverage

- Extracted the production Gantt HTML into `static/gantt.js` and changed `static/app.js` to call its exported `renderGantt(data.tasks, data.projects)`. The UI and the test therefore execute the same renderer.
- Added `tests/unit/gantt.test.ts`. It reads the seeded initial data, calls `renderGantt`, asserts exactly 53 `<span>` header cells in `.gantt-days`, and matches the final `200명 운영 강사·공간·행정 최종 점검` bar together with `--gantt-start:50;--gantt-span:4` in that rendered HTML.
- RED: `pnpm vitest run tests/unit/gantt.test.ts` failed because `static/gantt.js` did not exist.
- GREEN: `pnpm vitest run tests/unit/gantt.test.ts tests/unit/static-data-store.test.ts tests/unit/static-entry.test.ts` passed (17 tests across 3 files). `pnpm test` passed (20 tests across 5 files); `node --check static/app.js`, `node --check static/gantt.js`, `git diff --check`, and `pnpm build:static` passed.
- Implementation commit: `e0aacc4 test: render full Suchan Gantt timeline`.
