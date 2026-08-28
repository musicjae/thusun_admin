import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("initial company data", () => {
  it("includes the Desilo European FDS outsourcing project and task", async () => {
    const data = JSON.parse(
      await readFile(resolve(process.cwd(), "data/initial-data.json"), "utf8"),
    );
    const project = data.projects.find(
      (item: { name: string }) => item.name === "Desilo 유럽 FDS 모델",
    );

    expect(project).toMatchObject({
      type: "BUSINESS",
      includeInFinance: true,
      parentProjectId: "project-operations",
    });
    expect(data.tasks).toContainEqual(
      expect.objectContaining({
        projectId: project.id,
        title: "유럽 FDS 모델 기획·개발 외주 수행",
      }),
    );
    expect(data.projects.find((item: { id: string }) => item.id === "project-operations")).toMatchObject({
      name: "TheSun 외주 사업",
      type: "BUSINESS",
    });
  });

  it("seeds the approved Suchan growth profile and phased roadmap", async () => {
    const data = JSON.parse(
      await readFile(resolve(process.cwd(), "data/initial-data.json"), "utf8"),
    );
    const suchan = data.projects.find((item: { name: string }) => item.name === "수찬학원");
    const suchanTasks = data.tasks.filter((item: { projectId: string }) => item.projectId === suchan.id);

    expect(suchan).toMatchObject({
      location: "서울 강남구 삼성로 311 제동빌딩 2층",
      phone: "02-557-6699",
      currentStudents: 50,
      targetStudents: 200,
      capacityStatus: "확인 필요",
      marketingBudgetCap: 3_000_000,
      strategyStartAt: "2026-09-01",
      strategyEndAt: "2027-08-31",
    });
    expect(suchanTasks.length).toBeGreaterThanOrEqual(18);
    expect(suchanTasks.reduce((sum: number, task: { budget: number }) => sum + task.budget, 0)).toBe(3_000_000);
    expect(suchanTasks.every((task: { phase?: string; kpi?: string }) => task.phase && task.kpi)).toBe(true);
    expect(suchanTasks.some((task: { dependsOnTaskIds?: string[] }) => (task.dependsOnTaskIds || []).length > 0)).toBe(true);
  });
});
