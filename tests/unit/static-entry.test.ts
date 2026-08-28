import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("static Vercel entry", () => {
  it("ships a standalone admin app from the repository root", async () => {
    const html = await readFile(resolve(process.cwd(), "index.html"), "utf8");

    expect(html).toContain("TheSun Command Center");
    expect(html).toContain('data-view="schedule"');
    expect(html).toContain('data-view="tasks"');
    expect(html).toContain('data-view="outcomes"');
    expect(html).toContain('data-view="finance"');
    expect(html).toContain("localStorage");
    expect(html).toContain("JSON 내보내기");
    expect(html).toContain("빠른 추가");
  });
});
