// Worker de JavaScript: se crea uno nuevo para cada ejecución y el hilo
// principal lo termina al acabar o si se pasa del tiempo.
import { runJsTests } from "./js-harness.mjs";

self.onmessage = ({ data }) => {
  try {
    runJsTests(String(data.code), data.exercise, (msg) => self.postMessage(msg));
  } catch (err) {
    self.postMessage({ kind: "internal_error", message: String(err?.message ?? err) });
  }
};
