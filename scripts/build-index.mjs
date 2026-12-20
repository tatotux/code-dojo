// Builds site/exercises/index.json from every exercise.json.
// Usage: node scripts/build-index.mjs   (or --check to only verify)
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "site", "exercises");

export async function buildIndex() {
  const dirs = (await readdir(root, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const exercises = [];
  for (const id of dirs) {
    const ex = JSON.parse(await readFile(join(root, id, "exercise.json"), "utf8"));
    exercises.push({ id: ex.id, level: ex.level, title: ex.title, languages: ex.languages });
  }
  return JSON.stringify({ version: 1, exercises }, null, 2) + "\n";
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const text = await buildIndex();
  const path = join(root, "index.json");
  if (process.argv.includes("--check")) {
    const current = await readFile(path, "utf8").catch(() => "");
    if (current !== text) {
      console.error("index.json is out of date. Run: node scripts/build-index.mjs");
      process.exit(1);
    }
    console.log("index.json is up to date");
  } else {
    await writeFile(path, text);
    console.log(`index.json written with ${JSON.parse(text).exercises.length} exercises`);
  }
}
