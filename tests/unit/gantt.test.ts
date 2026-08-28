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
    expect(html).toMatch(/<span class="gantt-bar [^"]+" style="--gantt-start:50;--gantt-span:4"[^>]*>200명 운영 강사·공간·행정 최종 점검<\/span>/);
  });
});
