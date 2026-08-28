import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("static Vercel entry", () => {
  it("uses the repository JSON as the only initial data source", async () => {
    const build = await readFile(resolve(process.cwd(), "scripts/build-static.mjs"), "utf8");
    expect(build).toContain("data/initial-data.json");
    expect(build).toContain("initial-data.generated.js");
  });

  it("publishes a focused static output directory", async () => {
    const config = JSON.parse(await readFile(resolve(process.cwd(), "vercel.json"), "utf8"));
    expect(config.buildCommand).toBe("pnpm build:static");
    expect(config.outputDirectory).toBe("dist");
  });

  it("provides an accessible mobile-first application shell", async () => {
    const html = await readFile(resolve(process.cwd(), "index.html"), "utf8");
    const app = await readFile(resolve(process.cwd(), "static/app.js"), "utf8");
    expect(html).toContain('class="skip-link"');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('role="status"');
    expect(html).toContain('href="styles.css"');
    expect(html).toContain('src="app.js"');
    expect(html.match(/data-view="finance"/g)?.length).toBe(2);
    expect(app).toContain("gantt");
    expect(html).toContain('class="brand" data-view="dashboard"');
  });

  it("renders Suchan growth data and dependency-aware Gantt source hooks", async () => {
    const app = await readFile(resolve(process.cwd(), "static/app.js"), "utf8");
    const gantt = await readFile(resolve(process.cwd(), "static/gantt.js"), "utf8");
    const css = await readFile(resolve(process.cwd(), "styles.css"), "utf8");

    expect(app).toContain("renderGantt");
    expect(gantt).toContain("taskDependencyState");
    expect(gantt).toContain("dependsOnTaskIds");
    expect(app).toContain("marketingBudgetCap");
    expect(gantt).toContain("ganttLayout");
    expect(css).toContain(".growth-progress");
    expect(css).toContain(".gantt-phase");
  });

  it("registers phased tasks with scoped predecessors, budget, and KPI", async () => {
    const app = await readFile(resolve(process.cwd(), "static/app.js"), "utf8");

    expect(app).toContain('name="phase"');
    expect(app).toContain('name="dependsOnTaskIds"');
    expect(app).toContain('name="budget"');
    expect(app).toContain('name="kpi"');
    expect(app).toContain("validateProjectTaskBudget");
  });

  it("keeps mobile task rows in one horizontal three-column layout", async () => {
    const app = await readFile(resolve(process.cwd(), "static/app.js"), "utf8");
    const css = await readFile(resolve(process.cwd(), "styles.css"), "utf8");

    expect(app).toContain('class="row task-row');
    expect(css).toContain(".task-row{display:grid;grid-template-columns:28px minmax(0,1fr) auto");
    expect(css).toContain(".task-row .status{white-space:nowrap");
  });

  it("centers compact actions and shows full mobile Gantt task names", async () => {
    const html = await readFile(resolve(process.cwd(), "index.html"), "utf8");
    const gantt = await readFile(resolve(process.cwd(), "static/gantt.js"), "utf8");
    const css = await readFile(resolve(process.cwd(), "styles.css"), "utf8");

    expect(html).toContain('class="action-icon" aria-hidden="true">⋯</span>');
    expect(html).toContain('class="action-icon" aria-hidden="true">＋</span>');
    expect(gantt).toContain('class="secondary-action-icon"');
    expect(css).toContain(".gantt-label strong{white-space:normal");
    expect(css).toContain(".action-icon{display:grid;place-items:center");
  });
});
