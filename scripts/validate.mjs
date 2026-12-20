// Valida todos los ejercicios: formato, archivos, y que las soluciones de
// referencia pasen todas las pruebas (y los códigos iniciales no).
// Corre en Node y en GitHub Actions. Uso: node scripts/validate.mjs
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
  if (JSON.stringify(index, null, 2) + "\n" !== await buildIndex()) fail("index.json", "desactualizado (node scripts/build-index.mjs)");
  const seen = new Set();
  for (const entry of index.exercises) {
    const id = entry.id;
    if (!/^\d{3}-[a-z0-9-]+$/.test(id)) fail(id, "el id debe ser como 001-nombre-en-minusculas");
    if (seen.has(id)) fail(id, "id repetido");
    seen.add(id);
    const dir = join(exDir, id);
    const ex = JSON.parse(await readFile(join(dir, "exercise.json"), "utf8"));
    if (ex.id !== id) fail(id, "exercise.json tiene otro id");
    if (![1, 2, 3, 4, 5].includes(ex.level)) fail(id, "level debe ser de 1 a 5");
    for (const l of ["es", "en"]) {
      if (!ex.title?.[l]) fail(id, `falta title.${l}`);
      if (!(await exists(join(dir, `README.${l}.md`)))) fail(id, `falta README.${l}.md`);
    }
    const kind = ex.kind ?? "function";
    if (!["function", "stdout"].includes(kind)) fail(id, "kind debe ser function o stdout");
    if (!Array.isArray(ex.tests) || ex.tests.length === 0) fail(id, "necesita al menos una prueba");
    for (const [i, t] of (ex.tests ?? []).entries()) {
      if (kind === "function" && (!Array.isArray(t.args) || !("expected" in t))) fail(id, `prueba ${i}: necesita args y expected`);
      if (kind === "stdout" && typeof t.stdout !== "string") fail(id, `prueba ${i}: necesita stdout`);
    }
    for (const lang of ex.languages ?? []) {
      if (!EXT[lang]) { fail(id, `lenguaje desconocido ${lang}`); continue; }
      if (kind === "function" && !IDENT[lang].test(ex.function?.[lang] ?? "")) fail(id, `function.${lang} no es un nombre válido`);
      const starter = await readFile(join(dir, `starter.${EXT[lang]}`), "utf8").catch(() => null);
      if (starter === null) { fail(id, `falta starter.${EXT[lang]}`); continue; }
      const solution = await readFile(join(base, "solutions", id, `solution.${EXT[lang]}`), "utf8").catch(() => null);
      if (solution === null) { fail(id, `falta solutions/${id}/solution.${EXT[lang]}`); continue; }
      const sol = (await runCode(lang, solution, ex)).at(-1);
      if (sol?.kind !== "done" || sol.passed !== sol.total) fail(id, `la solución en ${lang} no pasa (${sol?.passed}/${sol?.total})`);
      const st = (await runCode(lang, starter, ex)).at(-1);
      if (st?.kind === "done" && st.passed === st.total) fail(id, `el código inicial en ${lang} ya pasa todo`);
      console.log(`  ${id} [${lang}] solución ${sol.passed}/${sol.total}, inicial ${st.passed}/${st.total}`);
    }
  }
  if (errors.length) {
    console.error(`\n${errors.length} problema(s):\n- ${errors.join("\n- ")}`);
    process.exit(1);
  }
  console.log(`\nTodo bien: ${index.exercises.length} ejercicios válidos.`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
