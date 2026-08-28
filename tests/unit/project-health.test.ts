import { describe, expect, it } from "vitest";
import { calculateProjectHealth } from "@/features/projects/health";

describe("calculateProjectHealth", () => {
  it("excludes finance from research scoring", () => {
    const result = calculateProjectHealth({ type: "RESEARCH", milestone: 80, schedule: 60, outcome: 100, finance: 0 });
    expect(result.score).toBe(79);
    expect(result.reasons.map((reason) => reason.key)).not.toContain("finance");
  });

  it("marks a blocked core milestone as risk", () => {
    expect(calculateProjectHealth({ type: "BUSINESS", milestone: 40, schedule: 30, outcome: 50, finance: 20, blocked: true }).status).toBe("RISK");
  });
});
