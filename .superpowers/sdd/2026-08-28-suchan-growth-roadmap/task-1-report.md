# Task 1 Report: Dependency and budget domain rules

## Files changed

- `static/data-store.js`
  - Normalizes optional task fields during `mergeInitialData`.
  - Adds `validateTaskDependencies`, `taskDependencyState`, and `validateProjectTaskBudget`.
- `tests/unit/static-data-store.test.ts`
  - Adds focused coverage for dependency validation/state, budget caps, and migration defaults.

## Red/green evidence

- RED: `pnpm vitest run tests/unit/static-data-store.test.ts`
  - 9 tests run; 4 failed as expected because the three new exports were missing and optional fields were not normalized.
- GREEN: `pnpm vitest run tests/unit/static-data-store.test.ts`
  - 1 test file passed; 9 tests passed.

## Verification summary

- `pnpm test`: 4 test files passed, 14 tests passed.
- `pnpm build:static`: passed.
- `git diff --check`: passed.

## Commit

Implementation commit hash: `ed42347c09e8a868423011805a48b430a0ee5270`

## Self-review

- Dependency checks reject self references and IDs absent from the task collection.
- Dependency state reports incomplete predecessor titles and only blocks incomplete tasks.
- Budget validation sums existing project task budgets with the proposed budget and enforces `marketingBudgetCap` when present; projects without a cap remain valid.
- Legacy tasks receive the specified defaults without changing existing date migration behavior.
- No unrelated files were changed.

## Round 1 reviewer fix

- Finding addressed: task budgets now always enforce the hard 3,000,000 KRW ceiling, including when `marketingBudgetCap` is absent or configured above the ceiling. Lower configured caps remain respected.
- Test file: `tests/unit/static-data-store.test.ts`
- RED: `pnpm vitest run tests/unit/static-data-store.test.ts` — 10 tests run; the new hard-ceiling test failed before implementation because an uncapped project was accepted.
- GREEN: `pnpm vitest run tests/unit/static-data-store.test.ts` — 1 file passed; 10 tests passed.
- Full verification: `pnpm test` — 4 files passed, 15 tests passed; `pnpm build:static` passed; `git diff --check` passed.
- Fix commit: `b436f5141c447e7b5f0f47e1799155fc0158dba3`
