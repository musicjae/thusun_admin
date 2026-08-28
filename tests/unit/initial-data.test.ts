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
});
