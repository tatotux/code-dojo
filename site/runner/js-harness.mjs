// Arnés de pruebas para JavaScript. Corre dentro de un Web Worker, en el
// navegador de cada persona (o en Node con scripts/validate.mjs).
// El hilo principal mide el tiempo y termina el worker si hay un ciclo infinito.

const MAX_OUTPUT = 10_000;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

function show(value, depth = 0) {
  if (value === undefined) return "undefined";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean" || value === null) return String(value);
  if (typeof value === "bigint") return `${value}n`;
  if (typeof value === "function") return "[función]";
  if (typeof value === "symbol") return String(value);
  if (depth > 3) return "…";
  if (Array.isArray(value)) return `[${value.map((v) => show(v, depth + 1)).join(", ")}]`;
  if (value instanceof Promise) return "Promise";
  try {
    const entries = Object.entries(value).map(([k, v]) => `${k}: ${show(v, depth + 1)}`);
    return `{ ${entries.join(", ")} }`;
  } catch {
    return String(value);
  }
}

function short(text) {
  return text.length <= 500 ? text : `${text.slice(0, 500)}…`;
}

function equal(actual, expected) {
  if (typeof expected === "number" && typeof actual === "number") {
    return Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected));
  }
  if (Array.isArray(expected)) {
    return Array.isArray(actual) && actual.length === expected.length &&
      expected.every((e, i) => equal(actual[i], e));
  }
  if (expected && typeof expected === "object") {
    if (!actual || typeof actual !== "object" || Array.isArray(actual)) return false;
    const a = Object.keys(actual).sort();
    const e = Object.keys(expected).sort();
    return a.length === e.length && a.every((k, i) => k === e[i]) &&
      e.every((k) => equal(actual[k], expected[k]));
  }
  return actual === expected;
}

function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function cleanOutput(text) {
  return text.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\n+$/g, "");
}

// Línea donde empieza el código de la persona dentro de `new Function`.
// Cada navegador envuelve el código distinto, así que lo medimos.
const LINE_OFFSET = (() => {
  try {
    new Function("throw new Error('x')")();
  } catch (e) {
    const line = lineFromStack(e.stack, 0);
    if (line) return line - 1;
  }
  return null;
})();

function lineFromStack(stack, offset) {
  if (!stack) return null;
  // V8 (Chrome, Edge, Node): "<anonymous>:3:9". Firefox: "> Function:3:9".
  const m = /<anonymous>:(\d+):\d+/.exec(stack) ?? /> (?:Function|eval):(\d+):\d+/.exec(stack);
  if (!m) return null;
  const line = Number(m[1]) - offset;
  return line > 0 ? line : null;
}

function errorInfo(err) {
  if (!(err instanceof Error)) {
    return { type: "Error", message: `Se lanzó un valor que no es un error: ${short(show(err))}`, line: null };
  }
  const line = LINE_OFFSET === null || err.name === "SyntaxError" ? null : lineFromStack(err.stack, LINE_OFFSET);
  return { type: err.name, message: err.message, line };
}

function makeOutput() {
  let text = "";
  let truncated = false;
  const write = (...args) => {
    const line = args.map((a) => (typeof a === "string" ? a : show(a))).join(" ") + "\n";
    const room = MAX_OUTPUT - text.length;
    if (room <= 0) { truncated = true; return; }
    if (line.length > room) truncated = true;
    text += line.slice(0, room);
  };
  return { write, get text() { return text; }, get truncated() { return truncated; } };
}

function withCapturedConsole(output, fn) {
  const target = globalThis.console;
  const saved = {};
  for (const method of ["log", "info", "warn", "error", "debug"]) {
    saved[method] = target[method];
    target[method] = output.write;
  }
  try {
    return fn();
  } finally {
    Object.assign(target, saved);
  }
}

export function runJsTests(code, exercise, report) {
  const tests = exercise.tests;
  const kind = exercise.kind ?? "function";
  const fnName = exercise.function?.javascript;
  if (kind === "function" && !IDENTIFIER.test(fnName ?? "")) {
    throw new Error("exercise.json: function.javascript no es un nombre válido");
  }

  // Si `prompt` o `alert` no existen (en un worker no existen), damos un error claro.
  const tail = kind === "function"
    ? `\n;return (typeof ${fnName} === "function") ? ${fnName} : undefined;`
    : "\n;";
  let program;
  try {
    program = new Function("prompt", "alert", code + tail);
  } catch (err) {
    report({ kind: "compile_error", error: errorInfo(err) });
    report({ kind: "done", passed: 0, total: tests.length });
    return;
  }
  const noPrompt = () => { throw new Error("NO_INPUT"); };
  const noAlert = (...a) => globalThis.console.log(...a);

  let passed = 0;

  if (kind === "stdout") {
    tests.forEach((test, index) => {
      report({ kind: "test_start", index });
      const out = makeOutput();
      let error = null;
      try {
        withCapturedConsole(out, () => program(noPrompt, noAlert));
      } catch (err) {
        error = errorInfo(err);
      }
      const got = cleanOutput(out.text);
      const want = cleanOutput(test.stdout);
      const ok = error === null && got === want;
      if (ok) passed++;
      report({
        kind: "test_result", index, passed: ok, expected: want, actual: got,
        stdout: out.text, truncated: out.truncated, error,
        hint_key: ok || error ? null : "output_mismatch",
      });
    });
    report({ kind: "done", passed, total: tests.length });
    return;
  }

  const moduleOut = makeOutput();
  let fn;
  try {
    fn = withCapturedConsole(moduleOut, () => program(noPrompt, noAlert));
  } catch (err) {
    report({ kind: "runtime_error", error: errorInfo(err), stdout: moduleOut.text });
    report({ kind: "done", passed: 0, total: tests.length });
    return;
  }
  if (typeof fn !== "function") {
    report({ kind: "missing_function", name: fnName, stdout: moduleOut.text });
    report({ kind: "done", passed: 0, total: tests.length });
    return;
  }

  tests.forEach((test, index) => {
    report({ kind: "test_start", index });
    const args = structuredClone(test.args);
    const call = `${fnName}(${test.args.map((a) => short(show(a))).join(", ")})`;
    const out = makeOutput();
    let error = null;
    let result;
    try {
      result = withCapturedConsole(out, () => fn(...args));
    } catch (err) {
      error = errorInfo(err);
    }
    const ok = error === null && equal(result, test.expected);
    if (ok) passed++;
    let hint_key = null;
    if (!ok && error === null) {
      if (result === undefined) hint_key = "forgot_return";
      else if (result instanceof Promise) hint_key = "promise";
      else if (typeOf(result) !== typeOf(test.expected)) hint_key = "wrong_type";
      else hint_key = "wrong_value";
    }
    report({
      kind: "test_result", index, passed: ok, call,
      expected: short(show(test.expected)),
      actual: error ? null : short(show(result)),
      stdout: out.text, truncated: out.truncated, error, hint_key,
    });
  });
  report({ kind: "done", passed, total: tests.length });
}
