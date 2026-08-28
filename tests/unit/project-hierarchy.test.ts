import { describe, expect, it } from "vitest";
import { projectPath } from "@/features/projects/hierarchy";

const projects = [
  { id: "operations", name: "TheSun 운영" },
  { id: "desilo", name: "Desilo 유럽 FDS 모델", parentProjectId: "operations" },
];

describe("project hierarchy", () => {
  it("shows the parent path for nested project work and outcomes", () => {
    expect(projectPath(projects, "desilo")).toBe(
      "TheSun 운영 › Desilo 유럽 FDS 모델",
    );
  });
});
