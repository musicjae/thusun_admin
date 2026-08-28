export type CashEvent = {
  date: Date;
  direction: "IN" | "OUT";
  amount: number;
  kind: "EXPECTED" | "ACTUAL";
};

export type CashFlowWeek = {
  startsAt: Date;
  expectedIn: number;
  expectedOut: number;
  actualIn: number;
  actualOut: number;
};

const DAY = 86_400_000;

function mondayOf(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  const day = result.getDay() || 7;
  result.setDate(result.getDate() - day + 1);
  return result;
}

export function buildTwelveWeekCashFlow(events: CashEvent[], start: Date): CashFlowWeek[] {
  const firstMonday = mondayOf(start);
  const weeks = Array.from({ length: 12 }, (_, index) => ({
    startsAt: new Date(firstMonday.getTime() + index * 7 * DAY),
    expectedIn: 0,
    expectedOut: 0,
    actualIn: 0,
    actualOut: 0,
  }));

  for (const event of events) {
    const index = Math.floor((mondayOf(event.date).getTime() - firstMonday.getTime()) / (7 * DAY));
    if (index < 0 || index >= weeks.length) continue;
    const key = `${event.kind === "EXPECTED" ? "expected" : "actual"}${event.direction === "IN" ? "In" : "Out"}` as const;
    weeks[index][key] += event.amount;
  }
  return weeks;
}
