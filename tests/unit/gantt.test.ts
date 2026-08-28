import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderGantt } from "../../static/gantt.js";

describe("Gantt renderer", () => {
  it("renders the seeded roadmap's complete 53-week axis and final task placement", async () => {
    const data = JSON.parse(await readFile(resolve(process.cwd(), "data/initial-data.json"), "utf8"));
    const html = renderGantt(data.tasks, data.projects);
    const headers = html.match(/<div class="gantt-days"[^>]*>(.*?)<\/div>/)?.[1].match(/<span>/g) || [];

    expect(headers).toHaveLength(53);
    expect(html).toMatch(/<span class="gantt-bar [^"]+" style="--gantt-start:50;--gantt-span:4"[^>]*aria-label="200명 운영 강사·공간·행정 최종 점검[^>]*><\/span>/);
  });

  it("renders malformed task ranges as unscheduled instead of throwing", () => {
    const tasks = [
      { id: "valid", projectId: "project", title: "정상 업무", status: "TODO", startAt: "2026-09-01", endAt: "2026-09-02" },
      { id: "reversed", projectId: "project", title: "역전 업무", status: "TODO", startAt: "2026-09-10", endAt: "2026-09-01" },
      { id: "invalid", projectId: "project", title: "잘못된 날짜 업무", status: "TODO", startAt: "not-a-date", endAt: "2026-09-03" },
    ];

    expect(() => renderGantt(tasks, [{ id: "project", name: "프로젝트" }])).not.toThrow();
    const html = renderGantt(tasks, [{ id: "project", name: "프로젝트" }]);
    expect(html).toContain("정상 업무");
    expect(html).toContain("일정 미정 업무");
    expect(html).toContain("역전 업무");
    expect(html).toContain("잘못된 날짜 업무");
  });

  it("renders every phase group with a dedicated sticky-context label", () => {
    const html = renderGantt(
      [{ id: "task", projectId: "project", title: "업무", status: "TODO", phase: "2. 첫 모집 실험", startAt: "2026-09-01", endAt: "2026-09-02" }],
      [{ id: "project", name: "프로젝트" }],
    );

    expect(html).toContain('<span class="gantt-phase-label">2. 첫 모집 실험</span>');
  });

  it("keeps the full task name in the fixed label without duplicating it inside the bar", () => {
    const title = "매우 긴 업무명도 말줄임표 없이 모두 표시하는 업무";
    const html = renderGantt(
      [{ id: "task", projectId: "project", title, status: "TODO", startAt: "2026-09-01", endAt: "2026-09-02" }],
      [{ id: "project", name: "프로젝트" }],
    );

    expect(html).toContain(`<strong>${title}</strong>`);
    expect(html).toMatch(new RegExp(`aria-label="${title}[^>]*></span>`));
    expect(html).not.toContain(`>${title}</span>`);
  });
});
