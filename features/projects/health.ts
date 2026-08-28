export type ProjectType = "REVENUE" | "RESEARCH" | "PERSONAL" | "OPERATIONS";
export type HealthStatus = "NORMAL" | "CAUTION" | "RISK";

export type HealthInput = {
  type: ProjectType;
  milestone: number;
  schedule: number;
  outcome: number;
  finance: number;
  blocked?: boolean;
  overdueCash?: boolean;
};

export function calculateProjectHealth(input: HealthInput) {
  const usesFinance = input.type === "REVENUE" || input.type === "OPERATIONS";
  const weights = usesFinance
    ? { milestone: 0.4, schedule: 0.25, outcome: 0.2, finance: 0.15 }
    : { milestone: 0.4 / 0.85, schedule: 0.25 / 0.85, outcome: 0.2 / 0.85, finance: 0 };
  const score = Math.round(input.milestone * weights.milestone + input.schedule * weights.schedule + input.outcome * weights.outcome + input.finance * weights.finance);
  const forcedRisk = Boolean(input.blocked || input.overdueCash);
  const status: HealthStatus = forcedRisk || score < 50 ? "RISK" : score < 75 ? "CAUTION" : "NORMAL";
  const reasons = [
    { key: "milestone", label: "마일스톤", score: input.milestone },
    { key: "schedule", label: "일정", score: input.schedule },
    { key: "outcome", label: "성과", score: input.outcome },
    ...(usesFinance ? [{ key: "finance", label: "재무", score: input.finance }] : []),
  ];
  return { score, status, reasons };
}
