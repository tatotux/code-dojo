// Lado de la página: crea los workers, mide el tiempo y corta lo que se pasa.

const JS_TIMEOUT_MS = 3000;
const PY_TIMEOUT_MS = 5000;

const WORKERS = {
  javascript: new URL("runner/js-worker.mjs", document.baseURI).href,
  python: new URL("runner/py-worker.mjs", document.baseURI).href,
};

// Trusted Types: la página solo puede crear workers desde estas dos URLs.
const allowed = new Set(Object.values(WORKERS));
const policy = globalThis.trustedTypes?.createPolicy("runner", {
  createScriptURL(url) {
    if (allowed.has(url)) return url;
    throw new TypeError(`URL de worker no permitida: ${url}`);
  },
});
const scriptURL = (url) => (policy ? policy.createScriptURL(url) : url);

export function runJavaScript(code, exercise, onMessage) {
  return new Promise((resolve) => {
    const worker = new Worker(scriptURL(WORKERS.javascript), { type: "module", name: "javascript" });
    let current = -1;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      resolve();
    };
    const timer = setTimeout(() => {
      onMessage({ kind: "timeout", index: current });
      finish();
    }, JS_TIMEOUT_MS);
    worker.onmessage = ({ data }) => {
      if (finished) return;
      if (data.kind === "test_start") current = data.index;
      onMessage(data);
      if (data.kind === "done" || data.kind === "internal_error") finish();
    };
    worker.onerror = (event) => {
      event.preventDefault();
      onMessage({ kind: "internal_error", message: event.message });
      finish();
    };
    worker.postMessage({ code, exercise });
  });
}

// Python se carga una sola vez (son varios MB) y se reutiliza entre ejecuciones.
class PythonRunner {
  worker = null;
  interrupt = null;
  active = null;
  onStatus = null;

  start() {
    this.worker = new Worker(scriptURL(WORKERS.python), { type: "module", name: "python" });
    // Con aislamiento entre orígenes (COOP/COEP) podemos interrumpir Python
    // sin perder el intérprete ya cargado. Si no, terminamos el worker.
    this.interrupt = globalThis.crossOriginIsolated && typeof SharedArrayBuffer === "function"
      ? new Int32Array(new SharedArrayBuffer(4))
      : null;
    this.worker.onmessage = ({ data }) => {
      if (this.active) this.active(data);
      else if (data.kind === "status") this.onStatus?.(data.key);
    };
    this.worker.onerror = (event) => {
      event.preventDefault();
      const active = this.active;
      this.stop();
      active?.({ kind: "internal_error", message: event.message });
    };
    this.worker.postMessage({ type: "init", interruptBuffer: this.interrupt?.buffer ?? null });
  }

  stop() {
    this.worker?.terminate();
    this.worker = null;
    this.active = null;
  }

  warmUp(onStatus) {
    this.onStatus = onStatus;
    if (!this.worker) this.start();
  }

  run(code, exercise, onMessage, onStatus) {
    return new Promise((resolve) => {
      this.onStatus = onStatus;
      if (!this.worker) this.start();
      let current = -1;
      let timer = null;
      let finished = false;
      const finish = (kill) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        this.active = null;
        if (kill) this.stop();
        resolve();
      };
      const hardStop = () => {
        onMessage({ kind: "timeout", index: current });
        finish(true);
      };
      const onTimeout = () => {
        if (this.interrupt) {
          Atomics.store(this.interrupt, 0, 2); // 2 = SIGINT → KeyboardInterrupt
          timer = setTimeout(hardStop, 1000);
        } else {
          hardStop();
        }
      };
      this.active = (data) => {
        if (finished) return;
        if (data.kind === "status") { onStatus?.(data.key); return; }
        if (data.kind === "running") { timer = setTimeout(onTimeout, PY_TIMEOUT_MS); return; }
        if (data.kind === "test_start") current = data.index;
        if (data.kind === "interrupted") {
          onMessage({ kind: "timeout", index: current });
          finish(false);
          return;
        }
        onMessage(data);
        if (data.kind === "done") finish(false);
        if (data.kind === "internal_error") finish(true);
      };
      if (this.interrupt) Atomics.store(this.interrupt, 0, 0);
      this.worker.postMessage({ type: "run", code, exercise });
    });
  }
}

export const python = new PythonRunner();

export function runCode(language, code, exercise, onMessage, onStatus) {
  if (language === "javascript") return runJavaScript(code, exercise, onMessage);
  if (language === "python") return python.run(code, exercise, onMessage, onStatus);
  return Promise.reject(new Error(`Lenguaje no soportado: ${language}`));
}
