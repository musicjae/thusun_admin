# Suchan Academy Growth Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the approved 50-to-200 student growth roadmap to the TheSun dashboard with task phases, dependencies, budgets, KPIs, and a dependency-aware Gantt workflow.

**Architecture:** Extend the existing file-backed project and task records with optional growth and dependency fields so existing browser data remains compatible. Keep validation and derived task-state logic in `static/data-store.js`, keep rendering and form handling in `static/app.js`, and seed the approved roadmap from `data/initial-data.json`.

**Tech Stack:** Static HTML/CSS, ES modules, JSON seed data, Vitest, Node static build.

**Spec:** `docs/superpowers/specs/2026-08-28-suchan-growth-roadmap-design.md`

## Global Constraints

- Keep the deployment database-free and compatible with Vercel static hosting.
- Preserve user-created localStorage records during seed merging.
- Treat 3,000,000 KRW as a hard aggregate budget cap for the seeded Suchan marketing roadmap.
- Treat the academy's actual licensed and simultaneous capacity as unverified until the capacity audit task is completed.
- Do not fabricate outcomes, student results, testimonials, or capacity.
- Maintain mobile support down to a 360px viewport; only the Gantt body may scroll horizontally.

---

### Task 1: Dependency and budget domain rules

**Files:**
- Modify: `static/data-store.js`
- Modify: `tests/unit/static-data-store.test.ts`

**Interfaces:**
- Consumes: company data with `projects` and `tasks` arrays.
- Produces: `validateTaskDependencies(taskId, dependencyIds, tasks)`, `taskDependencyState(task, tasks)`, and `validateProjectTaskBudget(projectId, nextBudget, tasks, projects)`.

- [ ] **Step 1: Write failing domain tests**

```ts
expect(validateTaskDependencies("task-a", ["task-a"], tasks).ok).toBe(false);
expect(validateTaskDependencies("task-a", ["missing"], tasks).ok).toBe(false);
expect(taskDependencyState(taskB, tasks)).toMatchObject({ blocked: true });
expect(validateProjectTaskBudget("project-suchan", 100_001, tasksAt2_9m, projects).ok).toBe(false);
```

- [ ] **Step 2: Run the focused test and verify failure**

Run: `pnpm vitest run tests/unit/static-data-store.test.ts`

Expected: FAIL because the new exports do not exist.

- [ ] **Step 3: Implement minimal validation and migration**

Normalize optional task fields during merge:

```js
phase: task.phase || "미분류",
dependsOnTaskIds: Array.isArray(task.dependsOnTaskIds) ? task.dependsOnTaskIds : [],
budget: Number(task.budget) || 0,
kpi: task.kpi || ""
```

Dependency validation rejects self references and missing IDs. Dependency state reports incomplete predecessor titles. Budget validation sums project task budgets and compares them with `project.marketingBudgetCap` when present.

- [ ] **Step 4: Run the focused test and verify pass**

Run: `pnpm vitest run tests/unit/static-data-store.test.ts`

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add static/data-store.js tests/unit/static-data-store.test.ts
git commit -m "feat: add task dependency and budget rules"
```

### Task 2: Seed the approved Suchan roadmap

**Files:**
- Modify: `data/initial-data.json`
- Modify: `tests/unit/initial-data.test.ts`

**Interfaces:**
- Consumes: optional project and task fields defined in Task 1.
- Produces: a Suchan project profile and an ordered, dependency-linked roadmap for all six phases.

- [ ] **Step 1: Write failing seed assertions**

```ts
expect(suchan).toMatchObject({
  location: "서울 강남구 삼성로 311 제동빌딩 2층",
  currentStudents: 50,
  targetStudents: 200,
  capacityStatus: "확인 필요",
  marketingBudgetCap: 3_000_000,
});
expect(suchanTasks.length).toBeGreaterThanOrEqual(18);
expect(suchanTasks.reduce((sum, task) => sum + task.budget, 0)).toBe(3_000_000);
expect(suchanTasks.every((task) => task.phase && task.kpi)).toBe(true);
```

- [ ] **Step 2: Run the focused test and verify failure**

Run: `pnpm vitest run tests/unit/initial-data.test.ts`

Expected: FAIL because the roadmap metadata and tasks are absent.

- [ ] **Step 3: Add the project profile and phased tasks**

Use dates from 2026-09-01 through 2027-08-31. Encode the critical chain from capacity audit through positioning, conversion experiments, referral growth, school expansion, and final capacity verification. Distribute exactly 3,000,000 KRW across the marketing execution tasks and use zero budgets for internal analysis/gate tasks.

- [ ] **Step 4: Run the focused test and verify pass**

Run: `pnpm vitest run tests/unit/initial-data.test.ts`

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add data/initial-data.json tests/unit/initial-data.test.ts
git commit -m "feat: seed Suchan academy growth roadmap"
```

### Task 3: Render project growth profile and dependency-aware Gantt

**Files:**
- Modify: `static/app.js`
- Modify: `styles.css`
- Modify: `tests/unit/static-entry.test.ts`

**Interfaces:**
- Consumes: project growth fields, task phase/dependency/budget/KPI fields, and domain helpers from Task 1.
- Produces: growth summary in the Suchan project card; phase-grouped Gantt rows; blocked, ready, and done task states.

- [ ] **Step 1: Write failing source-level UI assertions**

```ts
expect(app).toContain("taskDependencyState");
expect(app).toContain("dependsOnTaskIds");
expect(app).toContain("marketingBudgetCap");
expect(css).toContain(".growth-progress");
expect(css).toContain(".gantt-phase");
```

- [ ] **Step 2: Run the focused test and verify failure**

Run: `pnpm vitest run tests/unit/static-entry.test.ts`

Expected: FAIL because the growth and dependency UI is absent.

- [ ] **Step 3: Implement the project and Gantt UI**

Show `50명 → 200명`, strategy period, capacity status, and `사용 예산 / 300만원` in the Suchan project card. Group Gantt rows by phase. Show predecessor names, budget, KPI, and `선행 업무 대기` when any predecessor is incomplete. Preserve sticky task labels and horizontal Gantt scrolling on mobile.

- [ ] **Step 4: Run the focused test and verify pass**

Run: `pnpm vitest run tests/unit/static-entry.test.ts`

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add static/app.js styles.css tests/unit/static-entry.test.ts
git commit -m "feat: visualize Suchan growth roadmap"
```

### Task 4: Extend task registration

**Files:**
- Modify: `static/app.js`
- Modify: `tests/unit/static-entry.test.ts`

**Interfaces:**
- Consumes: validation helpers from Task 1 and the existing modal workflow.
- Produces: task form fields `phase`, `dependsOnTaskIds`, `budget`, and `kpi`; stores validated records.

- [ ] **Step 1: Add failing task-form assertions**

```ts
expect(app).toContain('name="phase"');
expect(app).toContain('name="dependsOnTaskIds"');
expect(app).toContain('name="budget"');
expect(app).toContain('name="kpi"');
expect(app).toContain("validateProjectTaskBudget");
```

- [ ] **Step 2: Run the focused test and verify failure**

Run: `pnpm vitest run tests/unit/static-entry.test.ts`

Expected: FAIL because the registration fields are absent.

- [ ] **Step 3: Implement form and submit validation**

Render a phase selector, a multi-select predecessor control scoped to the selected project, non-negative budget input, and KPI input. Parse selected predecessors with `formData.getAll("dependsOnTaskIds")`. Show a form error when dependency or budget validation fails; otherwise persist the task.

- [ ] **Step 4: Run the focused test and verify pass**

Run: `pnpm vitest run tests/unit/static-entry.test.ts`

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add static/app.js tests/unit/static-entry.test.ts
git commit -m "feat: register phased dependent tasks"
```

### Task 5: Full verification

**Files:**
- Modify only if verification exposes a defect in the files above.

**Interfaces:**
- Consumes: complete roadmap implementation.
- Produces: evidence that the static app is deployable and usable on desktop and mobile.

- [ ] **Step 1: Run automated verification**

Run:

```bash
pnpm check
node --check static/app.js
node --check static/data-store.js
git diff --check
```

Expected: exit 0 with all Vitest suites passing and `dist` built.

- [ ] **Step 2: Verify in a desktop browser**

Confirm the Suchan project profile, six phases, dependency states, exact 3,000,000 KRW plan, and task registration flow.

- [ ] **Step 3: Verify at 360px and 375px**

Confirm no page-level horizontal overflow, sticky Gantt labels, Gantt-only horizontal scroll, accessible form controls, and visible mobile navigation.

- [ ] **Step 4: Check browser console**

Expected: zero errors.

- [ ] **Step 5: Commit verification fixes if required**

If verification required a fix, stage only the implementation files changed by that fix and commit them with the message `fix: finalize Suchan roadmap experience`. If no fix was required, leave the verified tree unchanged.
