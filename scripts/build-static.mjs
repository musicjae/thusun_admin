import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const output = resolve(root, "dist");
const initialData = JSON.parse(await readFile(resolve(root, "data/initial-data.json"), "utf8"));

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const [source, destination] of [
  ["index.html", "index.html"],
  ["styles.css", "styles.css"],
  ["static/app.js", "app.js"],
  ["static/data-store.js", "data-store.js"],
  ["static/gantt.js", "gantt.js"],
  ["static/task-form.js", "task-form.js"],
]) {
  try { await cp(resolve(root, source), resolve(output, destination)); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
}

await writeFile(
  resolve(output, "initial-data.generated.js"),
  `export const initialData=${JSON.stringify(initialData)};\n`,
);
