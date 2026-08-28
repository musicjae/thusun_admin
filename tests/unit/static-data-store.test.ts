import { describe, expect, it } from "vitest";
import {
  mergeInitialData,
  projectPath,
  toggleTask,
  validateTaskRange,
  validateCompanyData,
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
});
