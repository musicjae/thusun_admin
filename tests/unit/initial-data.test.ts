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
    expect(suchanTasks).toHaveLength(20);
    expect(suchanTasks.reduce((sum: number, task: { budget: number }) => sum + task.budget, 0)).toBe(3_000_000);
    expect(suchanTasks.every((task: { phase?: string; kpi?: string }) => task.phase && task.kpi)).toBe(true);
    expect(suchanTasks.some((task: { dependsOnTaskIds?: string[] }) => (task.dependsOnTaskIds || []).length > 0)).toBe(true);
  });

  it("keeps the exact six phases, strategy bounds, dependency integrity, and zero-budget internal work", async () => {
    const data = JSON.parse(await readFile(resolve(process.cwd(), "data/initial-data.json"), "utf8"));
    const suchanTasks = data.tasks.filter((task: { projectId: string }) => task.projectId === "project-suchan");
    const taskById = new Map(suchanTasks.map((task: { id: string }) => [task.id, task]));

    expect([...new Set(suchanTasks.map((task: { phase: string }) => task.phase))]).toEqual([
      "0. 측정·수용력 진단",
      "1. 상품과 신뢰 기반",
      "2. 첫 모집 실험",
      "3. 추천 성장",
      "4. 학교별 확장",
      "5. 확장과 정착",
    ]);
    expect(suchanTasks.map((task: { startAt: string }) => task.startAt).sort()[0]).toBe("2026-09-01");
    expect(suchanTasks.map((task: { endAt: string }) => task.endAt).sort().at(-1)).toBe("2027-08-31");
    expect(suchanTasks.every((task: { startAt: string; endAt: string }) => task.startAt >= "2026-09-01" && task.endAt <= "2027-08-31" && task.startAt <= task.endAt)).toBe(true);

    for (const task of suchanTasks) {
      expect(task.dependsOnTaskIds).not.toContain(task.id);
      for (const dependencyId of task.dependsOnTaskIds) {
        const dependency = taskById.get(dependencyId);
        expect(dependency, `${task.id} dependency ${dependencyId}`).toBeDefined();
        expect(dependency.projectId).toBe(task.projectId);
        expect(dependency.endAt <= task.startAt, `${dependencyId} must finish before ${task.id} starts`).toBe(true);
      }
    }

    const fundedTaskIds = suchanTasks.filter((task: { budget: number }) => task.budget > 0).map((task: { id: string }) => task.id).sort();
    expect(fundedTaskIds).toEqual([
      "task-suchan-ads",
      "task-suchan-crm",
      "task-suchan-diagnostic",
      "task-suchan-presence",
      "task-suchan-referral",
      "task-suchan-school-content",
      "task-suchan-summer-recruitment",
    ].sort());
    expect(suchanTasks.filter((task: { id: string }) => !fundedTaskIds.includes(task.id)).every((task: { budget: number }) => task.budget === 0)).toBe(true);
  });
});
