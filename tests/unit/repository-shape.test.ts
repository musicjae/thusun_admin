import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("repository shape", () => {
  it("contains one static product implementation", async () => {
    for (const directory of ["app", "components", "features"]) {
      await expect(access(resolve(process.cwd(), directory))).rejects.toThrow();
    }
    const pkg = JSON.parse(await readFile(resolve(process.cwd(), "package.json"), "utf8"));
    expect(pkg.dependencies ?? {}).toEqual({});
    expect(pkg.scripts.build).toBe("pnpm build:static");
  });
});
