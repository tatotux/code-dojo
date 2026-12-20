// Práctica de código · tatotux.dev
// Página estática: sin cuentas, sin base de datos y sin servidor que ejecute
// código. Los ejercicios son archivos del repositorio público y el progreso
// queda en localStorage de cada navegador.

import { UI, explainError } from "./i18n.js";
import { renderMarkdown } from "./md.js";
import { runCode, python } from "./runner.js";

const STORAGE_KEY = "tatotux-practica-v1";
const ID_PATTERN = /^\d{3}-[a-z0-9-]+$/;
const LANGS = {
  javascript: { label: "JavaScript", ext: "js", indent: "  " },
  python: { label: "Python", ext: "py", indent: "    " },
};

const app = document.getElementById("app");
const state = loadState();
let index = null;
const cache = new Map();

// ---------- almacenamiento local ----------

function loadState() {
  const fallback = { ui: navigator.language?.startsWith("en") ? "en" : "es", prog: "python", ex: {} };
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data || typeof data !== "object") return fallback;
    return {
      ui: data.ui === "en" ? "en" : "es",
      prog: LANGS[data.prog] ? data.prog : "python",
      ex: data.ex && typeof data.ex === "object" && !Array.isArray(data.ex) ? data.ex : {},
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Modo privado o almacenamiento lleno: la práctica sigue funcionando sin guardar.
  }
}

function record(id, lang) {
  const ex = (state.ex[id] ??= {});
  return (ex[lang] ??= {});
}

const isSolved = (id, lang) => state.ex[id]?.[lang]?.solved === true;
const t = () => UI[state.ui];

// ---------- utilidades del DOM (sin innerHTML) ----------

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === false || value == null) continue;
    if (key === "class") el.className = value;
    else if (key === "text") el.textContent = value;
    else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else if (value === true) el.setAttribute(key, "");
    else el.setAttribute(key, String(value));
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

async function fetchText(path) {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(path, { credentials: "omit" });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  const text = await res.text();
  cache.set(path, text);
  return text;
}

async function loadIndex() {
  index ??= JSON.parse(await fetchText("exercises/index.json"));
  return index;
}

function title(entry) {
  return entry.title?.[state.ui] ?? entry.title?.es ?? entry.id;
}

// ---------- encabezado ----------

function header() {
  const uiSelect = h("select", { "aria-label": "Idioma / Language", onchange: (e) => { state.ui = e.target.value; saveState(); route(); } },
    h("option", { value: "es", selected: state.ui === "es" }, "Español"),
    h("option", { value: "en", selected: state.ui === "en" }, "English"));
  document.documentElement.lang = state.ui;
  document.title = `${t().title} · tatotux.dev`;
  return h("header", { class: "top" },
    h("a", { href: "#/", class: "brand" }, h("span", { class: "logo", "aria-hidden": "true" }, ">_"), ` ${t().title}`),
    uiSelect);
}

function languagePicker(languages, onPick) {
  return h("div", { class: "segmented", role: "group", "aria-label": t().language },
    languages.map((lang) => h("button", {
      type: "button",
      class: lang === state.prog ? "on" : "",
      "aria-pressed": lang === state.prog ? "true" : "false",
      onclick: () => { state.prog = lang; saveState(); onPick(lang); },
    }, LANGS[lang]?.label ?? lang)));
}

// ---------- lista de ejercicios ----------

let levelFilter = 0;

async function renderHome() {
  const { exercises } = await loadIndex();
  const visible = exercises.filter((e) => e.languages.includes(state.prog) && (!levelFilter || e.level === levelFilter));
  const total = exercises.filter((e) => e.languages.includes(state.prog));
  const solved = total.filter((e) => isSolved(e.id, state.prog)).length;
  const levels = [...new Set(exercises.map((e) => e.level))].sort();

  app.replaceChildren(
    header(),
    h("main", { class: "home" },
      h("p", { class: "tagline" }, t().tagline),
      h("div", { class: "controls" },
        languagePicker(Object.keys(LANGS), () => renderHome()),
        h("div", { class: "segmented", role: "group" },
          [0, ...levels].map((lvl) => h("button", {
            type: "button",
            class: levelFilter === lvl ? "on" : "",
            "aria-pressed": levelFilter === lvl ? "true" : "false",
            onclick: () => { levelFilter = lvl; renderHome(); },
          }, lvl ? t().level[lvl] ?? lvl : t().all_levels)))),
      h("p", { class: "progress" }, t().progress(solved, total.length)),
      h("ol", { class: "cards" },
        visible.map((e) => h("li", {},
          h("a", { href: `#/ex/${e.id}`, class: `card${isSolved(e.id, state.prog) ? " solved" : ""}` },
            h("span", { class: "num" }, e.id.slice(0, 3)),
            h("span", { class: "name" }, title(e)),
            h("span", { class: "lvl" }, t().level[e.level] ?? e.level),
            isSolved(e.id, state.prog) ? h("span", { class: "check", "aria-label": t().solved }, "✓") : null)))),
    ),
    footer(),
  );
}

function footer() {
  return h("footer", {},
    h("p", {}, t().privacy),
    h("button", {
      type: "button", class: "link",
      onclick: () => {
        if (!confirm(t().clear_confirm)) return;
        state.ex = {};
        saveState();
        route();
      },
    }, t().clear_progress));
}

// ---------- un ejercicio ----------

async function renderExercise(id) {
  const { exercises } = await loadIndex();
  const entry = exercises.find((e) => e.id === id);
  if (!entry) { location.hash = "#/"; return; }
  const base = `exercises/${id}/`;
  const exercise = JSON.parse(await fetchText(`${base}exercise.json`));
  if (!exercise.languages.includes(state.prog)) state.prog = exercise.languages[0];
  const lang = state.prog;
  const [statement, starter] = await Promise.all([
    fetchText(`${base}README.${state.ui}.md`).catch(() => fetchText(`${base}README.es.md`)),
    fetchText(`${base}starter.${LANGS[lang].ext}`),
  ]);

  const saved = record(id, lang);
  const editor = h("textarea", {
    class: "editor", spellcheck: "false", autocapitalize: "off", autocomplete: "off",
    "aria-label": t().editor_label, "aria-describedby": "tab-hint",
  });
  editor.value = typeof saved.code === "string" ? saved.code : starter;
  setupEditor(editor, lang, () => { record(id, lang).code = editor.value; scheduleSave(); });

  const results = h("div", { class: "results", "aria-live": "polite" });
  const status = h("p", { class: "status", "aria-live": "polite" });
  const runButton = h("button", { type: "button", class: "primary" }, t().run);
  const run = async () => {
    if (runButton.disabled) return;
    runButton.disabled = true;
    runButton.textContent = t().running;
    results.replaceChildren();
    const view = resultsView(results, exercise, lang);
    await runCode(lang, editor.value, exercise, (msg) => {
      view(msg);
      if (msg.kind === "done" && msg.total > 0 && msg.passed === msg.total) {
        record(id, lang).solved = true;
        record(id, lang).solvedAt = new Date().toISOString();
        saveState();
        const next = nextExercise(exercises, id, lang);
        if (next) results.append(h("a", { class: "next", href: `#/ex/${next.id}` }, `${t().next} ${title(next)}`));
      }
    }, (key) => { status.textContent = t()[key] ?? ""; });
    runButton.disabled = false;
    runButton.textContent = t().run;
  };
  runButton.addEventListener("click", run);
  editor.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
  });

  const reset = h("button", {
    type: "button",
    onclick: () => {
      if (!confirm(t().reset_confirm)) return;
      editor.value = starter;
      delete record(id, lang).code;
      saveState();
    },
  }, t().reset);

  const statementEl = h("article", { class: "statement" },
    h("p", { class: "lvl" }, t().level[exercise.level] ?? exercise.level),
    renderMarkdown(document, statement));

  app.replaceChildren(
    header(),
    h("main", { class: "exercise" },
      h("nav", {}, h("a", { href: "#/" }, t().back)),
      h("div", { class: "split" },
        statementEl,
        h("section", { class: "workspace" },
          languagePicker(exercise.languages, () => renderExercise(id)),
          editor,
          h("p", { id: "tab-hint", class: "hint-small" }, `${t().tab_hint} Ctrl+Enter = ${t().run}.`),
          h("div", { class: "buttons" }, runButton, reset),
          status,
          results))),
    footer(),
  );
  if (lang === "python") python.warmUp((key) => { status.textContent = t()[key] ?? ""; });
}

function nextExercise(exercises, id, lang) {
  const list = exercises.filter((e) => e.languages.includes(lang));
  const i = list.findIndex((e) => e.id === id);
  return list.slice(i + 1).find((e) => !isSolved(e.id, lang)) ?? null;
}

let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveState, 400);
}

// Editor sencillo: Tab inserta espacios y Enter mantiene la sangría.
// Esc deja salir del editor con Tab, para quien navega con teclado.
function setupEditor(editor, lang, onChange) {
  const indent = LANGS[lang].indent;
  let escaped = false;
  const insert = (text) => {
    const { selectionStart: s, selectionEnd: e, value } = editor;
    editor.value = value.slice(0, s) + text + value.slice(e);
    editor.selectionStart = editor.selectionEnd = s + text.length;
    onChange();
  };
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { escaped = true; return; }
    if (event.key === "Tab" && !escaped && !event.shiftKey) {
      event.preventDefault();
      insert(indent);
      return;
    }
    escaped = false;
    if (event.key === "Enter" && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      const before = editor.value.slice(0, editor.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      let lead = /^[ \t]*/.exec(line)[0];
      if ((lang === "python" && /:\s*$/.test(line)) || (lang === "javascript" && /[{[(]\s*$/.test(line))) lead += indent;
      insert(`\n${lead}`);
    }
  });
  editor.addEventListener("input", onChange);
}

// ---------- resultados ----------

function resultsView(container, exercise, lang) {
  const ui = t();
  const errorBox = (error) => {
    const explain = explainError(state.ui, error);
    const where = error.line ? ` ${ui.on_line(error.line)}` : "";
    return h("div", { class: "error" },
      h("p", {}, h("strong", {}, `${error.message === "NO_INPUT" ? "input()" : error.type}${where}`),
        error.message && error.message !== "NO_INPUT" ? `: ${error.message}` : ""),
      explain ? h("p", { class: "explain" }, explain) : null);
  };
  const outputBox = (text, truncated) => text
    ? h("div", { class: "output" }, h("span", { class: "label" }, ui.output), h("pre", {}, text), truncated ? h("small", {}, ui.truncated) : null)
    : null;
  const summary = h("p", { class: "summary" });
  container.append(summary);

  return (msg) => {
    switch (msg.kind) {
      case "compile_error":
      case "runtime_error":
        container.append(errorBox(msg.error), outputBox(msg.stdout));
        break;
      case "missing_function":
        container.append(h("div", { class: "error" }, h("p", {}, ui.missing_function(msg.name))), outputBox(msg.stdout));
        break;
      case "timeout":
        container.append(h("div", { class: "error" }, h("p", {}, msg.index >= 0 ? ui.timeout(msg.index) : ui.timeout_start)));
        summary.textContent = "";
        break;
      case "internal_error":
        container.append(h("div", { class: "error" }, h("p", {}, ui.internal_error)));
        console.error(msg.message);
        break;
      case "test_result": {
        const test = exercise.tests[msg.index] ?? {};
        const isStdout = (exercise.kind ?? "function") === "stdout";
        const hint = !msg.passed ? (test.hint?.[state.ui] ?? (msg.hint_key ? ui.hints[msg.hint_key] : null)) : null;
        container.append(h("details", { class: `test ${msg.passed ? "pass" : "fail"}`, open: !msg.passed },
          h("summary", {}, h("span", { "aria-hidden": "true" }, msg.passed ? "✓ " : "✗ "), ui.test(msg.index),
            msg.call ? h("code", {}, msg.call) : null),
          h("dl", {},
            msg.call ? [h("dt", {}, ui.call), h("dd", {}, h("code", {}, msg.call))] : null,
            h("dt", {}, ui.expected), h("dd", {}, h("pre", {}, msg.expected || ui.nothing)),
            msg.error ? null : [h("dt", {}, isStdout ? ui.printed : ui.got), h("dd", {}, h("pre", {}, msg.actual || ui.nothing))]),
          msg.error ? errorBox(msg.error) : null,
          hint ? h("p", { class: "hint" }, `💡 ${hint}`) : null,
          isStdout ? null : outputBox(msg.stdout, msg.truncated)));
        break;
      }
      case "done":
        summary.textContent = msg.total && msg.passed === msg.total ? ui.all_passed(msg.total) : ui.some_passed(msg.passed, msg.total);
        summary.className = `summary ${msg.passed === msg.total ? "pass" : "fail"}`;
        break;
      default:
        break;
    }
  };
}

// ---------- rutas ----------

async function route() {
  const m = /^#\/ex\/([^/?]+)$/.exec(location.hash);
  try {
    if (m && ID_PATTERN.test(m[1])) await renderExercise(m[1]);
    else await renderHome();
  } catch (err) {
    console.error(err);
    app.replaceChildren(header(), h("main", {}, h("p", { class: "error" }, t().load_error)));
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
