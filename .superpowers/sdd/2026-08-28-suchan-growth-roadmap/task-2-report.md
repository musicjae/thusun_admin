# Task 2 report: seed the approved Suchan roadmap

## Scope

Seeded the approved Suchan academy profile in `data/initial-data.json` and added a dependency-linked roadmap spanning all six phases from 2026-09-01 through 2027-08-31. The roadmap contains 20 Suchan tasks, each with a phase, dates, KPI, dependency IDs, and budget. Internal analysis and capacity-gate tasks use zero budget; execution budgets total exactly 3,000,000 KRW.

## TDD evidence

### Red

Added `tests/unit/initial-data.test.ts` assertions for the approved location, phone, student counts, capacity status, budget cap, strategy dates, minimum task count, exact task budget total, phase/KPI presence, and dependency presence.

Command:

```text
pnpm vitest run tests/unit/initial-data.test.ts
```

Result: failed as expected. The Suchan project only had the old `서울 강남구 대치동` location and did not contain the required profile metadata or roadmap tasks.

### Green

Added the full profile and 20-task roadmap, including the critical chain from capacity audit through positioning, conversion experiments, referral growth, school expansion, and final capacity verification.

Command:

```text
pnpm vitest run tests/unit/initial-data.test.ts
```

Result: 2 tests passed.

## Verification

```text
pnpm vitest run tests/unit/initial-data.test.ts  # 2 passed
pnpm vitest run                                  # 4 files, 16 tests passed
node --check static/data-store.js               # passed
git diff --check                                 # passed
pnpm build:static                                # passed
```

## Self-review

- Profile values match the approved strategy authority, including the exact address, phone, 50 → 200 student goal, `확인 필요` capacity status, dates, and 3,000,000 KRW cap.
- There are 20 Suchan tasks across phases 0–5; all have non-empty phase and KPI fields.
- Dependencies reference actual Suchan task IDs and follow the intended capacity → positioning/product → presence/CRM → experiments → referral → school expansion → final verification chain.
- Budget allocation is 400,000 + 150,000 + 700,000 + 500,000 + 600,000 + 500,000 + 150,000 = 3,000,000 KRW; internal analysis and gates are zero.
- Existing non-Suchan seed data remains intact.

## Commit

`a051483ee2c232d25e025a5cfede291e36d4de69` — `feat: seed Suchan academy growth roadmap`
