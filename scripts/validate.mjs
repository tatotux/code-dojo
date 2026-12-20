// Validates every exercise: format, files, and that the reference solutions
// pass all tests (and the starter code does not).
// Runs in Node and in GitHub Actions. Usage: node scripts/validate.mjs
import { readFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { runJsTests } from "../site/runner/js-harness.mjs";
import { buildIndex } from "./build-index.mjs";

const base = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(base, "site");
const exDir = join(site, "exercises");
const EXT = { javascript: "js", python: "py" };
const IDENT = { javascript: /^[A-Za-z_$][\w$]*$/, python: /^[A-Za-z_]\w*$/ };
const errors = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);
const exists = (p) => access(p).then(() => true, () => false);

let pyodide = null;
let pyRun = null;
async function python() {
  if (pyRun) return pyRun;
  const { loadPyodide } = await import(join(site, "vendor/pyodide/pyodide.mjs"));
  pyodide = await loadPyodide({ indexURL: join(site, "vendor/pyodide/") + "/" });
  const ns = pyodide.globals.get("dict")();
  pyodide.runPython(await readFile(join(site, "runner/harness.py"), "utf8"), { globals: ns, filename: "harness.py" });
  pyRun = ns.get("run");
  return pyRun;
}

export async function runCode(language, code, exercise) {
  const msgs = [];
  if (language === "javascript") runJsTests(code, exercise, (m) => msgs.push(m));
  else (await python())(code, JSON.stringify(exercise), (m) => msgs.push(JSON.parse(m)));
  return msgs;
}

async function main() {
  const index = JSON.parse(await readFile(join(exDir, "index.json"), "utf8"));
  if (JSON.stringify(index, null, 2) + "\n" !== await buildIndex()) fail("index.json", "out of date (node scripts/build-index.mjs)");
  const seen = new Set();
  for (const entry of index.exercises) {
    const id = entry.id;
    if (!/^\d{3}-[a-z0-9-]+$/.test(id)) fail(id, "the id must look like 001-lowercase-name");
    if (seen.has(id)) fail(id, "duplicate id");
    seen.add(id);
    const dir = join(exDir, id);
    const ex = JSON.parse(await readFile(join(dir, "exercise.json"), "utf8"));
    if (ex.id !== id) fail(id, "exercise.json has a different id");
    if (![1, 2, 3, 4, 5].includes(ex.level)) fail(id, "level must be 1 to 5");
    for (const l of ["es", "en"]) {
      if (!ex.title?.[l]) fail(id, `missing title.${l}`);
      if (!(await exists(join(dir, `README.${l}.md`)))) fail(id, `missing README.${l}.md`);
    }
    const kind = ex.kind ?? "function";
    if (!["function", "stdout"].includes(kind)) fail(id, "kind must be function or stdout");
    if (!Array.isArray(ex.tests) || ex.tests.length === 0) fail(id, "needs at least one test");
    for (const [i, t] of (ex.tests ?? []).entries()) {
      if (kind === "function" && (!Array.isArray(t.args) || !("expected" in t))) fail(id, `test ${i}: needs args and expected`);
      if (kind === "stdout" && typeof t.stdout !== "string") fail(id, `test ${i}: needs stdout`);
    }
    for (const lang of ex.languages ?? []) {
      if (!EXT[lang]) { fail(id, `unknown language ${lang}`); continue; }
      if (kind === "function" && !IDENT[lang].test(ex.function?.[lang] ?? "")) fail(id, `function.${lang} is not a valid name`);
      const starter = await readFile(join(dir, `starter.${EXT[lang]}`), "utf8").catch(() => null);
      if (starter === null) { fail(id, `missing starter.${EXT[lang]}`); continue; }
      const solution = await readFile(join(base, "solutions", id, `solution.${EXT[lang]}`), "utf8").catch(() => null);
      if (solution === null) { fail(id, `missing solutions/${id}/solution.${EXT[lang]}`); continue; }
      const sol = (await runCode(lang, solution, ex)).at(-1);
      if (sol?.kind !== "done" || sol.passed !== sol.total) fail(id, `the ${lang} solution does not pass (${sol?.passed}/${sol?.total})`);
      const st = (await runCode(lang, starter, ex)).at(-1);
      if (st?.kind === "done" && st.passed === st.total) fail(id, `the ${lang} starter code already passes everything`);
      console.log(`  ${id} [${lang}] solution ${sol.passed}/${sol.total}, starter ${st.passed}/${st.total}`);
    }
  }
  if (errors.length) {
    console.error(`\n${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
    process.exit(1);
  }
  console.log(`\nAll good: ${index.exercises.length} valid exercises.`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
