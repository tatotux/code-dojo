// Tests for the test harnesses, using typical beginner mistakes.
// Usage: node scripts/selftest.mjs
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

const add = await ex("002-add");
const hello = await ex("001-hello-world");

// Python
let m = await runCode("python", "def add(a, b)\n    return a + b\n", add);
check("py: syntax error with line number", first(m, "compile_error")?.error.line === 1, m);
m = await runCode("python", "def add(a, b):\nreturn a + b\n", add);
check("py: indentation error", first(m, "compile_error")?.error.type === "IndentationError", m);
m = await runCode("python", "def add(a, b):\n    print(a + b)\n", add);
check("py: forgot return", first(m, "test_result")?.hint_key === "forgot_return", m);
m = await runCode("python", "def add(a, b):\n    return str(a + b)\n", add);
check("py: wrong type", first(m, "test_result")?.hint_key === "wrong_type", m);
m = await runCode("python", "def add(a, b):\n    x = 1\n    return a + c\n", add);
check("py: NameError on line 3", first(m, "test_result")?.error?.type === "NameError" && first(m, "test_result")?.error?.line === 3, m);
m = await runCode("python", "def sum2(a, b):\n    return a + b\n", add);
check("py: function with another name", first(m, "missing_function")?.name === "add", m);
m = await runCode("python", "n = input('name')\nprint(n)\n", hello);
check("py: input() gives a clear message", first(m, "test_result")?.error?.message === "NO_INPUT", m);
m = await runCode("python", "print('hello, world')\n", hello);
check("py: different output", first(m, "test_result")?.hint_key === "output_mismatch", m);
m = await runCode("python", "while True:\n    print('x')\n    break\nfor i in range(10**6): print(i)\n", hello);
check("py: huge output is cut short", first(m, "test_result")?.truncated === true && first(m, "test_result").stdout.length <= 10000, first(m, "test_result")?.stdout?.length);
m = await runCode("python", "import js\n", hello);
check("py: no harness errors", first(m, "test_result") !== undefined, m);

// JavaScript
m = await runCode("javascript", "function add(a, b) {\n  return a + \n", add);
check("js: syntax error", first(m, "compile_error")?.error.type === "SyntaxError", m);
m = await runCode("javascript", "function add(a, b) {\n  console.log(a + b);\n}\n", add);
check("js: forgot return", first(m, "test_result")?.hint_key === "forgot_return", m);
m = await runCode("javascript", "function add(a, b) {\n  let x = 1;\n  return a + c;\n}\n", add);
check("js: ReferenceError on line 3", first(m, "test_result")?.error?.type === "ReferenceError" && first(m, "test_result")?.error?.line === 3, m);
m = await runCode("javascript", "const add = (a, b) => a + b;\n", add);
check("js: arrow function with const", first(m, "done")?.passed === 4, m);
m = await runCode("javascript", "let n = prompt('name');\n", hello);
check("js: prompt() gives a clear message", first(m, "test_result")?.error?.message === "NO_INPUT", m);
m = await runCode("javascript", "function add(a,b){ return String(a+b); }", add);
check("js: wrong type", first(m, "test_result")?.hint_key === "wrong_type", m);
check("js: the real console still works", typeof console.log === "function" && console.log.name !== "write", console.log.name);

// Infinite loop: the main thread terminates the worker.
const code = `import { runJsTests } from ${JSON.stringify(new URL("../site/runner/js-harness.mjs", import.meta.url).href)};
import { parentPort, workerData } from "node:worker_threads";
runJsTests(workerData.code, workerData.ex, (msg) => parentPort.postMessage(msg));`;
const started = Date.now();
const res = await new Promise((resolve) => {
  const msgs = [];
  const w = new Worker(code, { eval: true, workerData: { code: "function add(a,b){ while(true){} }", ex: add } });
  w.on("message", (x) => msgs.push(x));
  setTimeout(() => { w.terminate(); resolve(msgs); }, 1500);
});
check("js: infinite loop is stopped and we know which test", res.at(-1)?.kind === "test_start" && res.at(-1).index === 0 && Date.now() - started < 3000, res);

console.log(failures ? `\n${failures} failure(s)` : "\nAll harness tests pass.");
process.exit(failures ? 1 : 0);
