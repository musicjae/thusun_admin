# TheSun Operations Editing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the read-only dashboard into a local operating console where projects, tasks, outcomes, expected cash, and actual transactions can be created safely.

**Architecture:** Next.js Server Actions validate `FormData` with Zod, write through focused service functions, and call `revalidatePath`. A client-side command sheet supplies accessible forms while the dashboard remains server-rendered from SQLite.

**Tech Stack:** Existing Next.js 16, React 19, Prisma 7, SQLite, Zod, Tailwind CSS, Vitest.

**Spec:** `docs/superpowers/specs/2026-08-28-thesun-command-center-design.md`

## Global Constraints

- Never delete project or financial history in this slice.
- Expected and actual cash remain separate models.
- Money is integer Korean won and must be non-negative.
- Research and Personal projects default to `includeInFinance: false`.
- Every form has a visible label, pending feedback, and inline validation message.

### Task 1: Validated operating commands

**Files:** Create `features/operations/schemas.ts`, `features/operations/service.ts`; test `tests/integration/operations-service.test.ts`.

- [ ] Write a failing integration test creating a Revenue project and a planned OUT cash event.
- [ ] Implement Zod schemas and `createProject`, `createTask`, `createOutcome`, `createExpectedCash`, `recordTransaction` service functions.
- [ ] Verify invalid or negative money fails before database mutation.
- [ ] Run `pnpm vitest run tests/integration/operations-service.test.ts`.

### Task 2: Server Actions

**Files:** Create `app/actions.ts`; test `tests/unit/operation-schemas.test.ts`.

- [ ] Add `'use server'` file-level directive.
- [ ] Parse `FormData`, call services, return serializable `{ ok, message, fieldErrors }` only.
- [ ] Call `revalidatePath('/')` after successful writes using the installed Next.js API.

### Task 3: Quick-add command sheet

**Files:** Create `components/operations/quick-add.tsx`, `components/operations/operation-form.tsx`; modify `app/page.tsx`, `app/globals.css`.

- [ ] Implement a 44px “빠른 추가” trigger and modal dialog.
- [ ] Provide tabs for 프로젝트, 업무, 성과, 예정 입출금, 실제 입출금.
- [ ] Default the finance form to 수찬학원 when launched from its ribbon.
- [ ] Show pending and success states without a full reload.

### Task 4: Project and finance management surfaces

**Files:** Create `app/projects/page.tsx`, `app/finance/page.tsx`; modify sidebar links and repository queries.

- [ ] Render project portfolio grouped by Revenue, Research, Personal, Operations.
- [ ] Render receivables, planned expenses, actual transactions, and project attribution.
- [ ] Link dashboard and sidebar to real routes.
- [ ] Verify with tests, typecheck, lint, build, and browser inspection.

