// Pruebas del arnés con errores típicos de principiantes.
// Uso: node scripts/selftest.mjs
import { readFile } from "node:fs/promises";
import { Worker } from "node:worker_threads";
import { runCode } from "./validate.mjs";

const ex = async (id) => JSON.parse(await readFile(new URL(`../site/exercises/${id}/exercise.json`, import.meta.url), "utf8"));
let failures = 0;
function check(name, cond, detail) {
  console.log(`${cond ? "ok  " : "FALLA"} ${name}`);
  if (!cond) { failures++; console.log("     ", JSON.stringify(detail).slice(0, 400)); }
}
const first = (msgs, kind) => msgs.find((m) => m.kind === kind);

const suma = await ex("002-sumar");
const hola = await ex("001-hola-mundo");

// Python
let m = await runCode("python", "def sumar(a, b)\n    return a + b\n", suma);
check("py: error de sintaxis con línea", first(m, "compile_error")?.error.line === 1, m);
m = await runCode("python", "def sumar(a, b):\nreturn a + b\n", suma);
check("py: error de sangría", first(m, "compile_error")?.error.type === "IndentationError", m);
m = await runCode("python", "def sumar(a, b):\n    print(a + b)\n", suma);
check("py: olvidó return", first(m, "test_result")?.hint_key === "forgot_return", m);
m = await runCode("python", "def sumar(a, b):\n    return str(a + b)\n", suma);
check("py: tipo equivocado", first(m, "test_result")?.hint_key === "wrong_type", m);
m = await runCode("python", "def sumar(a, b):\n    x = 1\n    return a + c\n", suma);
check("py: NameError con línea 3", first(m, "test_result")?.error?.type === "NameError" && first(m, "test_result")?.error?.line === 3, m);
m = await runCode("python", "def suma(a, b):\n    return a + b\n", suma);
check("py: función con otro nombre", first(m, "missing_function")?.name === "sumar", m);
m = await runCode("python", "n = input('nombre')\nprint(n)\n", hola);
check("py: input() da aviso claro", first(m, "test_result")?.error?.message === "NO_INPUT", m);
m = await runCode("python", "print('hola, mundo')\n", hola);
check("py: salida distinta", first(m, "test_result")?.hint_key === "output_mismatch", m);
m = await runCode("python", "while True:\n    print('x')\n    break\nfor i in range(10**6): print(i)\n", hola);
check("py: salida enorme queda recortada", first(m, "test_result")?.truncated === true && first(m, "test_result").stdout.length <= 10000, first(m, "test_result")?.stdout?.length);
m = await runCode("python", "import js\n", hola);
check("py: código sin errores de arnés", first(m, "test_result") !== undefined, m);

// JavaScript
m = await runCode("javascript", "function sumar(a, b) {\n  return a + \n", suma);
check("js: error de sintaxis", first(m, "compile_error")?.error.type === "SyntaxError", m);
m = await runCode("javascript", "function sumar(a, b) {\n  console.log(a + b);\n}\n", suma);
check("js: olvidó return", first(m, "test_result")?.hint_key === "forgot_return", m);
m = await runCode("javascript", "function sumar(a, b) {\n  let x = 1;\n  return a + c;\n}\n", suma);
check("js: ReferenceError con línea 3", first(m, "test_result")?.error?.type === "ReferenceError" && first(m, "test_result")?.error?.line === 3, m);
m = await runCode("javascript", "const sumar = (a, b) => a + b;\n", suma);
check("js: función flecha con const", first(m, "done")?.passed === 4, m);
m = await runCode("javascript", "let n = prompt('nombre');\n", hola);
check("js: prompt() da aviso claro", first(m, "test_result")?.error?.message === "NO_INPUT", m);
m = await runCode("javascript", "function sumar(a,b){ return String(a+b); }", suma);
check("js: tipo equivocado", first(m, "test_result")?.hint_key === "wrong_type", m);
check("js: la consola real sigue funcionando", typeof console.log === "function" && console.log.name !== "write", console.log.name);

// Ciclo infinito: el hilo principal termina el worker.
const code = `import { runJsTests } from ${JSON.stringify(new URL("../site/runner/js-harness.mjs", import.meta.url).href)};
import { parentPort, workerData } from "node:worker_threads";
runJsTests(workerData.code, workerData.ex, (msg) => parentPort.postMessage(msg));`;
const started = Date.now();
const res = await new Promise((resolve) => {
  const msgs = [];
  const w = new Worker(code, { eval: true, workerData: { code: "function sumar(a,b){ while(true){} }", ex: suma } });
  w.on("message", (x) => msgs.push(x));
  setTimeout(() => { w.terminate(); resolve(msgs); }, 1500);
});
check("js: ciclo infinito se corta y se sabe en qué prueba", res.at(-1)?.kind === "test_start" && res.at(-1).index === 0 && Date.now() - started < 3000, res);

console.log(failures ? `\n${failures} falla(s)` : "\nTodas las pruebas del arnés pasan.");
process.exit(failures ? 1 : 0);
