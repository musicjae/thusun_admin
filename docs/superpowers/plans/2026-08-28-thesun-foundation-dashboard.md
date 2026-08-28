# TheSun Foundation Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a locally runnable TheSun app with persistent project data, explainable health scores, and a polished home dashboard whose Operation Ribbon connects work, outcomes, and cash.

**Architecture:** Next.js App Router renders a server-first application backed by a local SQLite file through Prisma 7. Domain calculations remain pure TypeScript functions, database queries live in feature repositories, and visual components consume typed dashboard view models rather than querying data directly.

**Tech Stack:** Node.js 20.20, pnpm 9, Next.js App Router, TypeScript, Tailwind CSS 4, Prisma ORM 7 with `@prisma/adapter-better-sqlite3`, SQLite, Zod, Lucide React, Recharts 3, Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-08-28-thesun-command-center-design.md`

## Global Constraints

- Local single-user app; no authentication in this milestone.
- Use `Pretendard Variable` with system sans-serif fallbacks and tabular numerals for money.
- Desktop sidebar is 232px expanded and 72px collapsed; content max-width is 1,520px.
- Use only semantic design tokens; do not place raw hex colors in React components.
- Research and Personal projects are excluded from company revenue by default.
- Expected and actual cash amounts are separate records and fields.
- Status must never be communicated by color alone.
- Minimum interactive target is 44×44px; keyboard focus is always visible.
- Respect `prefers-reduced-motion` and support 375px, 768px, 1024px, and 1440px widths.
- Initial dashboard shows at most five important or risky project ribbons.

## Documentation Baseline

- Next.js install and App Router: https://nextjs.org/docs/app/getting-started/installation
- Tailwind 4 Next.js setup: https://tailwindcss.com/docs/installation/framework-guides/nextjs
- Prisma 7 requirements: https://docs.prisma.io/docs/orm/reference/system-requirements
- Prisma SQLite setup and adapter: https://docs.prisma.io/docs/prisma-orm/quickstart/sqlite
- Recharts responsive charts: https://recharts.github.io/en-US/guide/sizes/
- Pretendard variable webfont: https://github.com/orioncactus/pretendard/blob/main/packages/pretendard/docs/en/README.md

Do not use deprecated Prisma `prisma-client-js`, omit the Prisma driver adapter, use Pages Router, or use Tailwind 3 configuration patterns.

## File Structure

```text
app/
  (dashboard)/layout.tsx       dashboard shell
  (dashboard)/page.tsx         home server page
  globals.css                  design tokens and global rules
  layout.tsx                   document metadata and font
components/
  app-shell/                   sidebar and top navigation
  dashboard/                   briefing, metrics, ribbon, cash chart
  ui/                          small reusable primitives
features/
  dashboard/get-dashboard.ts   dashboard query orchestration
  dashboard/types.ts           dashboard view models
  projects/health.ts           pure health calculation
  projects/repository.ts       project persistence queries
  finance/cash-flow.ts         pure cash aggregation
lib/
  db.ts                        Prisma singleton with SQLite adapter
  format.ts                    Korean date and KRW formatting
prisma/
  schema.prisma                core relational model
  seed.ts                      realistic TheSun seed data
generated/prisma/              generated Prisma client, gitignored
tests/
  unit/                        pure domain and formatting tests
  integration/                 SQLite repository/dashboard tests
  e2e/                         browser acceptance tests
```

---

### Task 1: Application shell and design tokens

**Files:**
- Create: `package.json`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`
- Create: `app/layout.tsx`, `app/globals.css`, `app/(dashboard)/layout.tsx`, `app/(dashboard)/page.tsx`
- Create: `components/app-shell/app-shell.tsx`, `components/app-shell/sidebar.tsx`, `components/app-shell/mobile-nav.tsx`
- Create: `components/ui/icon-button.tsx`
- Test: `tests/unit/icon-button.test.tsx`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Consumes: none
- Produces: `AppShell({ children }: PropsWithChildren)`, `IconButton({ label, children, ...buttonProps })`

- [ ] **Step 1: Scaffold the documented Next.js defaults into the existing repository**

Run from a temporary directory, then copy only scaffold files so the existing `docs/` and Git history remain intact:

```bash
pnpm create next-app@latest /tmp/thesun-next --ts --eslint --tailwind --app --src-dir=false --import-alias='@/*' --use-pnpm
cp -R /tmp/thesun-next/app /tmp/thesun-next/public /Users/jeongjaeyeong/Desktop/gitgit/thesun-os/
cp /tmp/thesun-next/package.json /tmp/thesun-next/tsconfig.json /tmp/thesun-next/next.config.ts /tmp/thesun-next/postcss.config.mjs /tmp/thesun-next/eslint.config.mjs /Users/jeongjaeyeong/Desktop/gitgit/thesun-os/
pnpm install
```

Expected: `pnpm dev` serves the default page and existing design documentation is untouched.

- [ ] **Step 2: Add test and UI dependencies**

```bash
pnpm add lucide-react recharts zod
pnpm add -D vitest jsdom @testing-library/react @testing-library/jest-dom @vitejs/plugin-react playwright @playwright/test
```

Add scripts: `test`, `test:watch`, `test:e2e`, `typecheck`, and `check` where `check` runs lint, typecheck, unit tests, and build.

- [ ] **Step 3: Write the failing accessible icon button test**

```tsx
it('exposes a visible-purpose accessible name', () => {
  render(<IconButton label="메뉴 접기"><PanelLeft /></IconButton>)
  expect(screen.getByRole('button', { name: '메뉴 접기' })).toBeVisible()
})
```

- [ ] **Step 4: Run the focused test and verify failure**

Run: `pnpm vitest run tests/unit/icon-button.test.tsx`

Expected: FAIL because `IconButton` does not exist.

- [ ] **Step 5: Implement the shell and tokens**

Define CSS custom properties for every color, radius, space, and typography size from the spec. Implement an expanded 232px desktop sidebar, a 64px top bar, and a mobile bottom navigation with five entries: 홈, 프로젝트, 일정, 재무, 더보기. `IconButton` must set `aria-label`, maintain 44px minimum size, and show a 2px focus ring.

- [ ] **Step 6: Add responsive shell acceptance coverage**

```ts
test('dashboard has no horizontal overflow at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  expect(overflow).toBe(false)
  await expect(page.getByRole('navigation', { name: '주요 메뉴' })).toBeVisible()
})
```

- [ ] **Step 7: Verify and commit**

Run: `pnpm lint && pnpm typecheck && pnpm vitest run && pnpm build`

```bash
git add package.json pnpm-lock.yaml app components tests vitest.config.ts playwright.config.ts
git commit -m "feat: establish TheSun application shell"
```

---

### Task 2: Core data model and realistic seed

**Files:**
- Create: `prisma/schema.prisma`, `prisma.config.ts`, `prisma/seed.ts`, `.env.example`
- Create: `lib/db.ts`
- Modify: `.gitignore`, `package.json`
- Test: `tests/integration/database.test.ts`

**Interfaces:**
- Consumes: Node ESM configuration from Task 1
- Produces: `db: PrismaClient`; models `Project`, `Milestone`, `Task`, `Outcome`, `Contract`, `ExpectedCashFlow`, `Transaction`

- [ ] **Step 1: Install the documented Prisma 7 SQLite stack**

```bash
pnpm add @prisma/client @prisma/adapter-better-sqlite3 better-sqlite3 dotenv
pnpm add -D prisma tsx @types/better-sqlite3
```

Set `DATABASE_URL="file:./data/thesun.db"` locally and ignore `.env`, `data/*.db`, `data/*.db-journal`, and `generated/prisma`.

- [ ] **Step 2: Write the failing database relation test**

```ts
it('keeps expected cash separate from actual transactions', async () => {
  const project = await db.project.create({ data: { name: '외주 A', type: 'REVENUE' } })
  await db.expectedCashFlow.create({ data: { projectId: project.id, direction: 'IN', amount: 2_000_000, dueDate: new Date('2026-09-01') } })
  expect(await db.transaction.count({ where: { projectId: project.id } })).toBe(0)
})
```

- [ ] **Step 3: Run migration test and verify failure**

Run: `pnpm vitest run tests/integration/database.test.ts`

Expected: FAIL because the generated client and schema do not exist.

- [ ] **Step 4: Define the schema**

Use string IDs with `cuid()`. Store money as integer Korean won. Use explicit enums for project type, project status, task status, cash direction, and cash status. Add relations and indexes on project status/type, milestone due date, task due date, expected cash due date/status, and transaction occurred date. `Transaction` may reference an `ExpectedCashFlow`, but must retain its own amount and date.

- [ ] **Step 5: Configure and instantiate Prisma 7 correctly**

```ts
const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! })
export const db = globalThis.__theSunDb ?? new PrismaClient({ adapter })
if (process.env.NODE_ENV !== 'production') globalThis.__theSunDb = db
```

Use generator provider `prisma-client` with output `../generated/prisma`; do not use `prisma-client-js`.

- [ ] **Step 6: Migrate and seed representative data**

Seed at least one Revenue project, one Research project, one Personal project, and one Operations project. Include a late task, a due milestone, a pending ₩2,000,000 receipt, one actual receipt, one expense, and two outcomes so every dashboard state is visible.

Run: `pnpm prisma migrate dev --name init && pnpm prisma generate && pnpm db:seed`

- [ ] **Step 7: Verify and commit**

Run: `pnpm vitest run tests/integration/database.test.ts && pnpm typecheck`

```bash
git add prisma prisma.config.ts lib/db.ts .env.example .gitignore package.json pnpm-lock.yaml tests/integration/database.test.ts
git commit -m "feat: model TheSun operating data"
```

---

### Task 3: Explainable project health and cash aggregation

**Files:**
- Create: `features/projects/health.ts`, `features/finance/cash-flow.ts`, `lib/format.ts`
- Test: `tests/unit/project-health.test.ts`, `tests/unit/cash-flow.test.ts`, `tests/unit/format.test.ts`

**Interfaces:**
- Consumes: project types and cash directions from Task 2
- Produces: `calculateProjectHealth(input: HealthInput): HealthResult`; `buildTwelveWeekCashFlow(events: CashEvent[], start: Date): CashFlowWeek[]`; `formatKRW(amount: number): string`

- [ ] **Step 1: Write failing health tests**

```ts
it('excludes finance weight for research projects', () => {
  const result = calculateProjectHealth({ type: 'RESEARCH', milestone: 80, schedule: 60, outcome: 100, finance: 0 })
  expect(result.score).toBe(80)
  expect(result.reasons).not.toContainEqual(expect.objectContaining({ key: 'finance' }))
})

it('marks a blocked core milestone as risk', () => {
  const result = calculateProjectHealth({ type: 'REVENUE', milestone: 40, schedule: 30, outcome: 50, finance: 20, blocked: true })
  expect(result.status).toBe('RISK')
})
```

- [ ] **Step 2: Run tests and verify failure**

Run: `pnpm vitest run tests/unit/project-health.test.ts`

Expected: FAIL because the function does not exist.

- [ ] **Step 3: Implement pure health calculation**

Apply weights 40/25/20/15 for Revenue and Operations. Normalize 40/25/20 to 100 for Research and Personal. Return the weighted score, NORMAL/CAUTION/RISK status, and human-readable reason entries. A blocked core milestone or overdue expected receipt forces RISK.

- [ ] **Step 4: Write failing cash-flow and formatting tests**

```ts
expect(buildTwelveWeekCashFlow([
  { date: new Date('2026-09-01'), direction: 'IN', amount: 2_000_000, kind: 'EXPECTED' },
  { date: new Date('2026-09-02'), direction: 'OUT', amount: 300_000, kind: 'ACTUAL' },
], new Date('2026-08-31'))[0]).toMatchObject({ expectedIn: 2_000_000, actualOut: 300_000 })
expect(formatKRW(2_000_000)).toBe('₩2,000,000')
```

- [ ] **Step 5: Implement aggregation and verify all pure-domain tests**

Use local calendar-week boundaries, emit exactly 12 buckets including empty weeks, and never merge expected with actual series.

Run: `pnpm vitest run tests/unit/project-health.test.ts tests/unit/cash-flow.test.ts tests/unit/format.test.ts`

- [ ] **Step 6: Commit**

```bash
git add features lib/format.ts tests/unit
git commit -m "feat: calculate explainable project and cash health"
```

---

### Task 4: Dashboard query and typed view model

**Files:**
- Create: `features/dashboard/types.ts`, `features/dashboard/get-dashboard.ts`
- Create: `features/projects/repository.ts`
- Test: `tests/integration/get-dashboard.test.ts`

**Interfaces:**
- Consumes: `db`, `calculateProjectHealth`, `buildTwelveWeekCashFlow`
- Produces: `getDashboard(now?: Date): Promise<DashboardViewModel>`

- [ ] **Step 1: Define the expected view model in a failing integration test**

```ts
const result = await getDashboard(new Date('2026-08-28T09:00:00+09:00'))
expect(result.metrics).toEqual(expect.objectContaining({ activeProjects: expect.any(Number), expectedRevenue: expect.any(Number), actualIncome: expect.any(Number) }))
expect(result.ribbons.length).toBeLessThanOrEqual(5)
expect(result.ribbons[0]).toEqual(expect.objectContaining({ projectName: expect.any(String), health: expect.any(Object), stages: expect.any(Array) }))
expect(result.cashFlow).toHaveLength(12)
```

- [ ] **Step 2: Run and verify failure**

Run: `pnpm vitest run tests/integration/get-dashboard.test.ts`

Expected: FAIL because `getDashboard` does not exist.

- [ ] **Step 3: Implement repository queries**

Load active projects with their nearest incomplete milestone, up to three active tasks, latest outcome, contract, open expected cash, and related transactions. Query current-month totals separately. Exclude Research and Personal expected income from company revenue unless `includeInFinance` is true.

- [ ] **Step 4: Build the view model**

Order ribbons by RISK, CAUTION, then nearest milestone date. Build stage entries named 프로젝트, 마일스톤, 업무, 성과, 현금. Each stage includes semantic status, short label, optional date, and accessible description.

- [ ] **Step 5: Verify deterministic results and commit**

Run: `pnpm vitest run tests/integration/get-dashboard.test.ts && pnpm typecheck`

```bash
git add features/dashboard features/projects/repository.ts tests/integration/get-dashboard.test.ts
git commit -m "feat: assemble dashboard operating view"
```

---

### Task 5: Polished dashboard and Operation Ribbon

**Files:**
- Create: `components/dashboard/today-briefing.tsx`, `components/dashboard/metric-strip.tsx`
- Create: `components/dashboard/operation-ribbon.tsx`, `components/dashboard/project-focus.tsx`
- Create: `components/dashboard/cash-flow-chart.tsx`, `components/dashboard/status-badge.tsx`
- Create: `components/ui/card.tsx`, `components/ui/empty-state.tsx`
- Modify: `app/(dashboard)/page.tsx`
- Test: `tests/unit/operation-ribbon.test.tsx`, `tests/e2e/dashboard.spec.ts`

**Interfaces:**
- Consumes: `DashboardViewModel` and `getDashboard()` from Task 4
- Produces: complete server-rendered home dashboard

- [ ] **Step 1: Write failing Operation Ribbon accessibility test**

```tsx
it('describes every stage without relying on color', () => {
  render(<OperationRibbon ribbons={[fixtureRibbon]} />)
  expect(screen.getByText('위험')).toBeVisible()
  expect(screen.getByLabelText(/현금.*입금 예정.*2,000,000원/)).toBeVisible()
  expect(screen.getByLabelText(/마일스톤.*지연/)).toBeVisible()
})
```

- [ ] **Step 2: Run and verify failure**

Run: `pnpm vitest run tests/unit/operation-ribbon.test.tsx`

Expected: FAIL because dashboard components do not exist.

- [ ] **Step 3: Implement the dashboard hierarchy**

Render today briefing, a five-value metric strip, at most five ribbons, today's focus list, project health list, 12-week chart, recent outcomes, and overdue receivables. Keep the first viewport focused: at 1440×900, briefing, metrics, and the start of Operation Ribbon must be visible.

- [ ] **Step 4: Implement the ribbon as semantic HTML plus decorative SVG**

Use an ordered list for project rows and stage buttons; use SVG only for connecting lines with `aria-hidden="true"`. Solid, dashed, and broken lines encode completed, planned, and blocked flow. Every node has visible text and an accessible label. Do not make SVG shapes the only interactive targets.

- [ ] **Step 5: Implement the responsive cash chart**

Use Recharts 3's documented `responsive` prop. Expected series use dashed strokes; actual series use solid strokes. Include direct labels, a concise text summary, and a visually accessible table toggle. Disable chart animation under reduced motion.

- [ ] **Step 6: Add end-to-end acceptance tests**

```ts
test('home answers the three operating questions', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /오늘/ })).toBeVisible()
  await expect(page.getByRole('region', { name: '프로젝트 운영 흐름' })).toBeVisible()
  await expect(page.getByText(/다음 입금/)).toBeVisible()
})
```

Capture screenshots at 375×812, 1024×768, and 1440×900 for manual visual review.

- [ ] **Step 7: Run complete verification and commit**

Run:

```bash
pnpm lint
pnpm typecheck
pnpm vitest run
pnpm playwright test
pnpm build
```

Expected: all commands exit 0; no horizontal overflow; no console errors; all dashboard values originate from SQLite seed data.

```bash
git add app components tests
git commit -m "feat: deliver TheSun command dashboard"
```

---

## Final Verification

- [ ] Run `pnpm check` from a clean working tree.
- [ ] Run `pnpm playwright test` and inspect all three viewport screenshots.
- [ ] Use keyboard-only navigation through sidebar, ribbon nodes, chart table toggle, and all links.
- [ ] Verify body text contrast is at least 4.5:1 and visible focus contrast is at least 3:1.
- [ ] Verify Research and Personal seed income is absent from company revenue.
- [ ] Verify actual transactions do not overwrite expected cash records.
- [ ] Verify the Operation Ribbon communicates status through text, icon, and line style in addition to color.
- [ ] Verify `rg '#[0-9A-Fa-f]{6}' components app --glob '*.tsx'` returns no component-level raw colors.
- [ ] Verify `rg 'prisma-client-js|ResponsiveContainer' prisma features components` returns no deprecated patterns.
- [ ] Verify the SQLite database, `.env`, and generated Prisma client are ignored by Git.

## Deferred Plans

1. Project, milestone, task, and outcome editing workflows
2. Unified calendar and dependency-aware schedule editing
3. Contracts, receivables, expenses, and transaction reconciliation
4. Repository discovery onboarding, CSV import, JSON backup, and restore
5. Insights, search, filters, and operational reports

