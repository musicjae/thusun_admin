import { describe, expect, it } from "vitest";
import {
  mergeInitialData,
  prepareImportedData,
  projectPath,
  toggleTask,
  validateTaskRange,
  validateCompanyData,
  validateTaskDependencies,
  taskDependencyState,
  ganttLayout,
  ganttTimeline,
  validateProjectTaskBudget,
} from "../../static/data-store.js";

const seed = {
  projects: [
    { id: "business", name: "TheSun 외주 사업", type: "BUSINESS" },
    { id: "child", name: "Desilo", type: "BUSINESS", parentProjectId: "business" },
  ],
  tasks: [{ id: "seed-task", projectId: "child", title: "기획", status: "TODO" }],
  outcomes: [], expectedCash: [], transactions: [],
};

describe("static data store", () => {
  it("preserves a seeded task's user-mutated status while adding new seed fields and records", () => {
    const saved = {
      ...seed,
      tasks: [
        { ...seed.tasks[0], status: "DONE" },
        { id: "mine-task", projectId: "child", title: "내 업무", status: "DONE" },
      ],
    };
    const nextSeed = {
      ...seed,
      tasks: [
        { ...seed.tasks[0], phase: "새 단계", kpi: "새 지표" },
        { id: "new-seed-task", projectId: "child", title: "새 기본 업무", status: "TODO" },
      ],
    };

    const merged = mergeInitialData(saved, nextSeed);

    expect(merged.tasks.find((task) => task.id === "seed-task")).toMatchObject({
      status: "DONE",
      phase: "새 단계",
      kpi: "새 지표",
    });
    expect(merged.tasks.find((task) => task.id === "new-seed-task")?.status).toBe("TODO");
    expect(merged.tasks.find((task) => task.id === "mine-task")?.status).toBe("DONE");
  });

  it("merges required seed records while preserving user-created records", () => {
    const saved = {
      projects: [{ id: "business", name: "예전 이름", type: "OPERATIONS" }, { id: "mine", name: "내 프로젝트", type: "REVENUE" }],
      tasks: [{ id: "mine-task", projectId: "mine", title: "내 업무", status: "TODO" }],
      outcomes: [], expectedCash: [], transactions: [],
    };
    const merged = mergeInitialData(saved, seed);

    expect(merged.projects.find((item) => item.id === "business")?.name).toBe("TheSun 외주 사업");
    expect(merged.projects.find((item) => item.id === "mine")?.type).toBe("BUSINESS");
    expect(merged.projects.some((item) => item.id === "child")).toBe(true);
    expect(merged.tasks.some((item) => item.id === "mine-task")).toBe(true);
  });

  it("validates the minimum backup shape", () => {
    expect(validateCompanyData(seed)).toMatchObject({ ok: true });
    expect(validateCompanyData({ projects: [] })).toEqual({ ok: false, message: "백업 파일에 tasks 항목이 없습니다." });
    expect(validateCompanyData({ ...seed, tasks: [{ id: "bad" }] }).ok).toBe(false);
  });

  const importSeed = {
    projects: [
      { id: "project-suchan", name: "수찬학원", type: "BUSINESS", marketingBudgetCap: 3_000_000 },
      { id: "project-other", name: "다른 프로젝트", type: "RESEARCH" },
    ],
    tasks: [
      { id: "task-a", projectId: "project-suchan", title: "A", status: "TODO", startAt: "2026-09-01", endAt: "2026-09-02", budget: 1_000_000 },
      { id: "task-b", projectId: "project-suchan", title: "B", status: "TODO", startAt: "2026-09-03", endAt: "2026-09-04", budget: 0, dependsOnTaskIds: ["task-a"] },
    ],
    outcomes: [], expectedCash: [], transactions: [],
  };

  it.each([
    ["reversed dates", { ...importSeed, tasks: [{ ...importSeed.tasks[0], startAt: "2026-09-10", endAt: "2026-09-01" }, importSeed.tasks[1]] }, "종료일"],
    ["invalid calendar dates", { ...importSeed, tasks: [{ ...importSeed.tasks[0], startAt: "2026-02-30" }, importSeed.tasks[1]] }, "날짜"],
    ["negative budgets", { ...importSeed, tasks: [{ ...importSeed.tasks[0], budget: -1 }, importSeed.tasks[1]] }, "예산"],
    ["non-finite budgets", { ...importSeed, tasks: [{ ...importSeed.tasks[0], budget: "Infinity" }, importSeed.tasks[1]] }, "예산"],
    ["aggregate cap overflow", { ...importSeed, tasks: [{ ...importSeed.tasks[0], budget: 3_000_001 }, importSeed.tasks[1]] }, "상한"],
    ["duplicate IDs", { ...importSeed, tasks: [importSeed.tasks[0], { ...importSeed.tasks[1], id: "task-a", dependsOnTaskIds: [] }] }, "중복"],
    ["missing dependency IDs", { ...importSeed, tasks: [importSeed.tasks[0], { ...importSeed.tasks[1], dependsOnTaskIds: ["missing"] }] }, "찾을 수 없습니다"],
    ["self dependency IDs", { ...importSeed, tasks: [importSeed.tasks[0], { ...importSeed.tasks[1], dependsOnTaskIds: ["task-b"] }] }, "자기 자신"],
    ["cross-project dependency IDs", { ...importSeed, tasks: [importSeed.tasks[0], { ...importSeed.tasks[1], projectId: "project-other" }] }, "같은 프로젝트"],
    ["dependency cycles", { ...importSeed, tasks: [{ ...importSeed.tasks[0], dependsOnTaskIds: ["task-b"] }, importSeed.tasks[1]] }, "순환"],
  ])("rejects imported candidate data with %s before producing persistable data", (_name, candidate, message) => {
    const original = structuredClone(candidate);

    const result = prepareImportedData(candidate, { ...importSeed, tasks: [] });

    expect(result).toMatchObject({ ok: false });
    expect(result.message).toContain(message);
    expect(result).not.toHaveProperty("data");
    expect(candidate).toEqual(original);
  });

  it("normalizes a valid imported candidate and adds new seed records atomically", () => {
    const candidate = {
      ...importSeed,
      tasks: [{ ...importSeed.tasks[0], budget: "1000000", phase: undefined, dependsOnTaskIds: undefined }],
    };

    const result = prepareImportedData(candidate, importSeed);

    expect(result).toMatchObject({ ok: true });
    expect(result.data.tasks.find((task) => task.id === "task-a")).toMatchObject({
      budget: 1_000_000,
      phase: "미분류",
      dependsOnTaskIds: [],
    });
    expect(result.data.tasks.some((task) => task.id === "task-b")).toBe(true);
  });

  it("toggles a task without mutating the original data", () => {
    const next = toggleTask(seed, "seed-task");
    expect(next.tasks[0].status).toBe("DONE");
    expect(seed.tasks[0].status).toBe("TODO");
  });

  it("formats a nested project path", () => {
    expect(projectPath(seed.projects, "child")).toBe("TheSun 외주 사업 › Desilo");
  });

  it("migrates legacy due dates and validates gantt ranges", () => {
    const saved = { ...seed, tasks: [{ ...seed.tasks[0], dueAt: "2026-09-07" }] };
    const merged = mergeInitialData(saved, { ...seed, tasks: [] });
    expect(merged.tasks[0]).toMatchObject({ startAt: null, endAt: "2026-09-07" });
    expect(validateTaskRange("2026-09-01", "2026-09-07")).toEqual({ ok: true });
    expect(validateTaskRange("2026-09-08", "2026-09-07").ok).toBe(false);
  });

  it("creates a weekly timeline that contains the full roadmap instead of clipping it at six weeks", () => {
    const timeline = ganttTimeline([
      { id: "first", startAt: "2026-09-01", endAt: "2026-09-05" },
      { id: "final", startAt: "2027-08-16", endAt: "2027-08-31" },
    ]);

    expect(timeline).toEqual({ startAt: "2026-09-01", endAt: "2027-08-31", weekCount: 53 });
    expect(timeline.weekCount).toBeGreaterThan(42);
  });

  it("maps the final roadmap bar inside the same weekly axis used for Gantt headers", () => {
    const layout = ganttLayout([
      { id: "first", startAt: "2026-09-01", endAt: "2026-09-05" },
      { id: "final", startAt: "2027-08-16", endAt: "2027-08-31" },
    ]);

    expect(layout.weekStarts).toHaveLength(53);
    expect(layout.weekStarts.at(-1)).toBe("2027-08-31");
    expect(layout.positions).toContainEqual({ taskId: "final", startColumn: 50, endColumn: 53, span: 4 });
  });

  it("rejects self-references and missing task dependencies", () => {
    const tasks = [
      { id: "task-a", projectId: "project-suchan", title: "A", status: "TODO" },
      { id: "task-b", projectId: "project-suchan", title: "B", status: "TODO" },
    ];

    expect(validateTaskDependencies("task-a", ["task-a"], tasks).ok).toBe(false);
    expect(validateTaskDependencies("task-a", ["missing"], tasks).ok).toBe(false);
    expect(validateTaskDependencies("task-a", ["task-b"], tasks)).toEqual({ ok: true });
  });

  it("reports incomplete predecessor titles while leaving completed tasks unblocked", () => {
    const taskA = { id: "task-a", projectId: "project-suchan", title: "선행 업무", status: "TODO" };
    const taskB = { id: "task-b", projectId: "project-suchan", title: "후속 업무", status: "TODO", dependsOnTaskIds: ["task-a"] };
    const tasks = [taskA, taskB];

    expect(taskDependencyState(taskB, tasks)).toMatchObject({ blocked: true, incompletePredecessorTitles: ["선행 업무"] });
    expect(taskDependencyState({ ...taskB, status: "DONE" }, tasks)).toMatchObject({ blocked: false, incompletePredecessorTitles: ["선행 업무"] });
    expect(taskDependencyState({ ...taskB, dependsOnTaskIds: [] }, tasks)).toMatchObject({ blocked: false, incompletePredecessorTitles: [] });
  });

  it("enforces a project's marketing budget cap across task budgets", () => {
    const projects = [{ id: "project-suchan", marketingBudgetCap: 3_000_000 }];
    const tasksAt2_9m = [{ id: "task-a", projectId: "project-suchan", budget: 2_900_000 }];

    expect(validateProjectTaskBudget("project-suchan", 100_001, tasksAt2_9m, projects).ok).toBe(false);
    expect(validateProjectTaskBudget("project-suchan", 100_000, tasksAt2_9m, projects)).toMatchObject({ ok: true, totalBudget: 3_000_000 });
  });

  it("enforces the hard 3,000,000 KRW ceiling without relying on project configuration", () => {
    const tasksAt2_9m = [{ id: "task-a", projectId: "project-suchan", budget: 2_900_000 }];

    expect(validateProjectTaskBudget("project-suchan", 100_001, tasksAt2_9m, [{ id: "project-suchan" }]).ok).toBe(false);
    expect(validateProjectTaskBudget("project-suchan", 100_001, tasksAt2_9m, [{ id: "project-suchan", marketingBudgetCap: 4_000_000 }]).ok).toBe(false);
  });

  it("leaves unrelated projects uncapped unless they configure their own cap", () => {
    const projects = [
      { id: "project-research" },
      { id: "project-configured", marketingBudgetCap: 5_000_000 },
    ];

    expect(validateProjectTaskBudget("project-research", 9_000_000, [], projects)).toMatchObject({ ok: true, cap: null });
    expect(validateProjectTaskBudget("project-configured", 4_000_000, [], projects)).toMatchObject({ ok: true, cap: 5_000_000 });
    expect(validateProjectTaskBudget("project-configured", 5_000_001, [], projects).ok).toBe(false);
  });

  it("reports the budget still available when a task would exceed the cap", () => {
    const result = validateProjectTaskBudget(
      "project-suchan",
      1_500_000,
      [{ id: "task-a", projectId: "project-suchan", budget: 2_000_000 }],
      [{ id: "project-suchan" }],
    );

    expect(result).toMatchObject({ ok: false, remainingBudget: 1_000_000 });
    expect(result.message).toContain("잔여 예산 1,000,000원");
  });

  it("normalizes optional task fields during data merge", () => {
    const merged = mergeInitialData({ ...seed, tasks: [{ id: "legacy", projectId: "child", title: "레거시", status: "TODO" }] }, { ...seed, tasks: [] });

    expect(merged.tasks[0]).toMatchObject({ phase: "미분류", dependsOnTaskIds: [], budget: 0, kpi: "" });
  });
});
