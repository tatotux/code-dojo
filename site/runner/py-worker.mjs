// Worker de Python: carga Pyodide (Python compilado a WebAssembly) una vez y
// lo reutiliza. Pyodide se sirve desde este mismo sitio (vendor/pyodide/),
// no desde un CDN, para que la política de seguridad pueda ser estricta.
import { loadPyodide } from "../vendor/pyodide/pyodide.mjs";

let ready = null;
let runFn = null;

async function init(interruptBuffer) {
  self.postMessage({ kind: "status", key: "loading_python" });
  const pyodide = await loadPyodide({
    indexURL: new URL("../vendor/pyodide/", import.meta.url).href,
    stdout: () => {},
    stderr: () => {},
  });
  if (interruptBuffer) pyodide.setInterruptBuffer(interruptBuffer);
  const harness = await (await fetch(new URL("./harness.py", import.meta.url))).text();
  const ns = pyodide.globals.get("dict")();
  pyodide.runPython(harness, { globals: ns, filename: "harness.py" });
  runFn = ns.get("run");
  self.postMessage({ kind: "status", key: "python_ready" });
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === "init") {
      ready ??= init(data.interruptBuffer);
      await ready;
      return;
    }
    if (data.type === "run") {
      ready ??= init(null);
      await ready;
      self.postMessage({ kind: "running" });
      runFn(String(data.code), JSON.stringify(data.exercise), (msg) => self.postMessage(JSON.parse(msg)));
    }
  } catch (err) {
    self.postMessage({ kind: "internal_error", message: String(err?.message ?? err) });
  }
};
