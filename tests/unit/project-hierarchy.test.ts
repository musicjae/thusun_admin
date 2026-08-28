import { describe, expect, it } from "vitest";
import { projectPath } from "@/features/projects/hierarchy";

const projects = [
  { id: "operations", name: "TheSun 외주 사업" },
  { id: "desilo", name: "Desilo 유럽 FDS 모델", parentProjectId: "operations" },
];

describe("project hierarchy", () => {
  it("shows the parent path for nested project work and outcomes", () => {
    expect(projectPath(projects, "desilo")).toBe(
      "TheSun 외주 사업 › Desilo 유럽 FDS 모델",
    );
  });
});
