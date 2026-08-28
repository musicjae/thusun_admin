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
- The static Gantt continues to display a six-week window, as before; later roadmap phases remain grouped and retain their task metadata even when their bars fall beyond the initial visible span.
