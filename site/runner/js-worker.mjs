// JavaScript worker: a new one is created for every run, and the main thread
// terminates it when the run ends or takes too long.
import { runJsTests } from "./js-harness.mjs";

self.onmessage = ({ data }) => {
  try {
    runJsTests(String(data.code), data.exercise, (msg) => self.postMessage(msg));
  } catch (err) {
    self.postMessage({ kind: "internal_error", message: String(err?.message ?? err) });
  }
};
