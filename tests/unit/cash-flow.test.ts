import { describe, expect, it } from "vitest";
import { buildTwelveWeekCashFlow } from "@/features/finance/cash-flow";

describe("buildTwelveWeekCashFlow", () => {
  it("keeps expected and actual cash separate", () => {
    const weeks = buildTwelveWeekCashFlow([
      { date: new Date("2026-08-10T12:00:00+09:00"), direction: "OUT", amount: 250_000, kind: "ACTUAL" },
      { date: new Date("2026-08-14T12:00:00+09:00"), direction: "IN", amount: 3_350_000, kind: "ACTUAL" },
      { date: new Date("2026-09-07T12:00:00+09:00"), direction: "IN", amount: 6_500_000, kind: "EXPECTED" },
    ], new Date("2026-08-10T00:00:00+09:00"));

    expect(weeks[0]).toMatchObject({ actualIn: 3_350_000, actualOut: 250_000, expectedIn: 0 });
    expect(weeks[4]).toMatchObject({ expectedIn: 6_500_000, actualIn: 0 });
  });
});
