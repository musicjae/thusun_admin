import { describe, expect, it } from "vitest";
import { cashInputSchema, projectInputSchema } from "@/features/operations/schemas";

describe("operation input schemas", () => {
  it("defaults personal projects out of finance", () => {
    const result = projectInputSchema.parse({ name: "철학 세미나", type: "PERSONAL" });
    expect(result.includeInFinance).toBe(false);
  });

  it("rejects negative cash amounts", () => {
    expect(cashInputSchema.safeParse({ projectId: "p1", title: "마케팅", direction: "OUT", amount: -1, date: "2026-09-01" }).success).toBe(false);
  });
});
