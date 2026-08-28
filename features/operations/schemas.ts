import { z } from "zod";

const projectType = z.enum(["REVENUE", "RESEARCH", "PERSONAL", "OPERATIONS"]);
export const projectInputSchema = z.object({
  name: z.string().trim().min(1, "프로젝트명을 입력하세요").max(80),
  type: projectType,
  description: z.string().trim().max(300).optional().default(""),
  location: z.string().trim().max(100).optional().default(""),
  includeInFinance: z.boolean().optional(),
}).transform(value => ({ ...value, includeInFinance: value.includeInFinance ?? (value.type === "REVENUE" || value.type === "OPERATIONS") }));

export const taskInputSchema = z.object({ projectId:z.string().min(1), title:z.string().trim().min(1,"업무명을 입력하세요").max(120), dueAt:z.string().optional().default(""), priority:z.coerce.number().int().min(1).max(3).default(2) });
export const outcomeInputSchema = z.object({ projectId:z.string().min(1), title:z.string().trim().min(1,"성과명을 입력하세요").max(120), kind:z.string().trim().min(1).default("RESULT") });
export const cashInputSchema = z.object({ projectId:z.string().min(1), title:z.string().trim().min(1,"항목명을 입력하세요").max(120), direction:z.enum(["IN","OUT"]), amount:z.coerce.number().int().min(0,"금액은 0원 이상이어야 합니다"), date:z.string().min(1,"날짜를 입력하세요") });

export type ProjectInput = z.infer<typeof projectInputSchema>;
export type CashInput = z.infer<typeof cashInputSchema>;
