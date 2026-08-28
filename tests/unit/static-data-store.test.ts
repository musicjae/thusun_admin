import { describe, expect, it } from "vitest";
import {
  mergeInitialData,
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
    expect(validateCompanyData(seed)).toEqual({ ok: true });
    expect(validateCompanyData({ projects: [] })).toEqual({ ok: false, message: "백업 파일에 tasks 항목이 없습니다." });
    expect(validateCompanyData({ ...seed, tasks: [{ id: "bad" }] }).ok).toBe(false);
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

  it("normalizes optional task fields during data merge", () => {
    const merged = mergeInitialData({ ...seed, tasks: [{ id: "legacy", projectId: "child", title: "레거시", status: "TODO" }] }, { ...seed, tasks: [] });

    expect(merged.tasks[0]).toMatchObject({ phase: "미분류", dependsOnTaskIds: [], budget: 0, kpi: "" });
  });
});
