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
});
