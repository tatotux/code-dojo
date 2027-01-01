// Code practice · tatotux.dev
// Static site: no accounts, no database and no server that runs code.
// Exercises are files in the public repository and progress stays in
// each browser's localStorage.

import {
  localDay,
  weekStart,
  profile,
  recordWin,
  practiced,
} from "./progress.js";
import { UI, explainError } from "./i18n.js";
import { renderMarkdown } from "./md.js";
import { runCode, python } from "./runner.js";

const STORAGE_KEY = "tatotux-practice-v1";
const ID_PATTERN = /^\d{3}-[a-z0-9-]+$/;
const LANGS = {
  javascript: { label: "JavaScript", ext: "js", indent: "  " },
  python: { label: "Python", ext: "py", indent: "    " },
};

const app = document.getElementById("app");
const state = loadState();
let index = null;
const cache = new Map();

// ---------- local storage ----------

function loadState() {
  // English by default; Spanish when the browser is set to Spanish.
  const fallback = {
    ui: navigator.language?.startsWith("es") ? "es" : "en",
    prog: "python",
    ex: {},
  };
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data || typeof data !== "object") return fallback;
    return {
      mode: [0, 1, 2].includes(data.mode) ? data.mode : undefined,
      ui: data.ui === "es" ? "es" : "en",
      prog: LANGS[data.prog] ? data.prog : "python",
      ex:
        data.ex && typeof data.ex === "object" && !Array.isArray(data.ex)
          ? data.ex
          : {},
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or storage full: practice keeps working without saving.
  }
}

function record(id, lang) {
  const ex = (state.ex[id] ??= {});
  return (ex[lang] ??= {});
}

const isSolved = (id, lang) => state.ex[id]?.[lang]?.solved === true;
const t = () => UI[state.ui];

// ---------- DOM helpers (no innerHTML) ----------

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
  if (!index) {
    const [original, year] = await Promise.all(
      ["exercises/index.json", "year/index.json"].map(fetchText)
    );
    index = {
      exercises: [...JSON.parse(original).exercises, ...JSON.parse(year)],
    };
  }
  return index;
}

function title(entry) {
  return entry.title?.[state.ui] ?? entry.title?.en ?? entry.id;
}

// ---------- header ----------

function header() {
  const uiSelect = h(
    "select",
    {
      "aria-label": "Language / Idioma",
      onchange: (e) => {
        state.ui = e.target.value;
        saveState();
        route();
      },
    },
    h("option", { value: "en", selected: state.ui === "en" }, "English"),
    h("option", { value: "es", selected: state.ui === "es" }, "Español")
  );
  document.documentElement.lang = state.ui;
  document.title = `${t().title} · tatotux.dev`;
  return h(
    "header",
    { class: "top" },
    h(
      "a",
      { href: "#/", class: "brand" },
      h("span", { class: "logo", "aria-hidden": "true" }, ">_"),
      ` ${t().title}`
    ),
    uiSelect
  );
}

function languagePicker(languages, onPick) {
  return h(
    "div",
    { class: "segmented", role: "group", "aria-label": t().language },
    languages.map((lang) =>
      h(
        "button",
        {
          type: "button",
          class: lang === state.prog ? "on" : "",
          "aria-pressed": lang === state.prog ? "true" : "false",
          onclick: () => {
            state.prog = lang;
            saveState();
            onPick(lang);
          },
        },
        LANGS[lang]?.label ?? lang
      )
    )
  );
}

// ---------- exercise list ----------

let levelFilter = 0,
  limit = 24;
const tr = (es, en) => (state.ui === "es" ? es : en);
const linkTo = (entry, track = "") =>
  "#/ex/" + entry.id + (track ? "/" + track : "");

function challenge(total, stats) {
  const now = new Date(),
    today = localDay(now);
  const day = today - localDay(new Date(now.getFullYear(), 0, 1));
  // Keep rotating across New Year so every entry gets a turn.
  const daily =
    total[
      (today - localDay(new Date(2026, 0, 1)) + total.length * 100) %
        total.length
    ];
  const next = stats.path
    .flatMap((ch) => ch.items)
    .find((e) => !isSolved(e.id, state.prog));
  return h(
    "section",
    { class: "daily" },
    h(
      "div",
      { class: "badge" },
      tr("RETO DEL DÍA", "DAILY CHALLENGE") +
        "   /   " +
        (day + 1) +
        " · " +
        LANGS[state.prog].label
    ),
    h("h1", {}, title(daily)),
    h(
      "div",
      { class: "actions" },
      h(
        "a",
        { href: linkTo(daily), class: "play" },
        isSolved(daily.id, state.prog)
          ? tr("✓ Repetir", "✓ Replay")
          : tr("Jugar ahora →", "Play now →")
      ),
      next && next !== daily
        ? h(
            "a",
            { href: linkTo(next, "path") },
            tr("Seguir mi ruta →", "Follow my path →")
          )
        : null
    ),
    h("progress", {
      value: String(stats.solved),
      max: total.length,
      "aria-label": t().progress(stats.solved, total.length),
    }),
    h(
      "div",
      { class: "stats" },
      t().progress(stats.solved, total.length),
      h(
        "strong",
        {},
        "◆ " + stats.xp + " XP · " + tr("Racha ", "Streak ") + stats.streak
      )
    )
  );
}

function weeklyCard(stats) {
  const done = stats.weekDone === stats.week.length;
  return h(
    "a",
    { class: "week-card", href: "#/week" },
    h("span", { class: "week-icon", "aria-hidden": "true" }, done ? "✓" : "✦"),
    h(
      "span",
      {},
      h("strong", {}, tr("Reto semanal", "Weekly challenge")),
      h(
        "small",
        {},
        done
          ? tr("¡Ganaste 30 XP extra!", "You earned 30 bonus XP!")
          : tr("Completa el trío y gana 30 XP", "Finish the trio for 30 XP")
      )
    ),
    h("b", {}, stats.weekDone + "/" + stats.week.length + " →")
  );
}

function entryList(items, track = "") {
  const today = localDay(new Date());
  return h(
    "ol",
    { class: "cards" },
    items.map((e) => {
      const saved = state.ex[e.id]?.[state.prog];
      const done =
        track === "week"
          ? practiced(saved, weekStart(today), today)
          : saved?.solved;
      return h(
        "li",
        {},
        h(
          "a",
          { href: linkTo(e, track), class: "card" + (done ? " solved" : "") },
          h("span", { class: "num" }, e.id.slice(0, 3)),
          h("span", { class: "name" }, title(e)),
          h(
            "span",
            { class: "lvl" },
            (e.mission ? tr("Misión · ", "Mission · ") : "") +
              (t().level[e.level] ?? e.level)
          ),
          done
            ? h("span", { class: "check", "aria-label": t().solved }, "✓")
            : null
        )
      );
    })
  );
}

function pathView(stats) {
  const first = stats.path.findIndex((ch) =>
    ch.items.some((e) => !isSolved(e.id, state.prog))
  );
  return h(
    "section",
    { class: "path" },
    h("h1", {}, tr("Mi ruta", "My path")),
    h(
      "p",
      {},
      tr(
        "40 ejercicios en siete etapas. Puedes empezar por cualquiera.",
        "40 exercises in seven stages. Start anywhere."
      )
    ),
    stats.path.map(({ name, skill, items }, i) => {
      const n = items.filter((e) => isSolved(e.id, state.prog)).length;
      return h(
        "details",
        { class: "stage", open: first === i },
        h(
          "summary",
          {},
          h(
            "span",
            { class: "stage-marker" },
            n === items.length ? "✓" : i + 1
          ),
          h(
            "span",
            {},
            h("strong", {}, tr(...name)),
            h("small", {}, tr(...skill))
          ),
          h("b", {}, n + "/" + items.length)
        ),
        entryList(items, "path")
      );
    })
  );
}

function weeklyView(stats) {
  const today = localDay(new Date()),
    week = weekStart(today);
  const date = (day) =>
    new Date(day * 86400000).toLocaleDateString(state.ui, {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  return h(
    "section",
    { class: "week" },
    h("h1", {}, tr("Reto semanal", "Weekly challenge")),
    h(
      "strong",
      {},
      date(week) + " – " + date(week + 6) + " · " + stats.weekDone + "/3"
    ),
    h(
      "p",
      {},
      stats.bonusWeeks.has(week)
        ? tr(
            "¡Trío completo! Ganaste 30 XP extra. Vuelve el lunes por otro reto.",
            "Trio complete! You earned 30 bonus XP. Come back Monday for a new challenge."
          )
        : tr(
            "Resuelve estos tres ejercicios antes del lunes para ganar 30 XP extra. Repite los que ya conoces. Los tres cuentan aunque los hayas hecho antes.",
            "Solve all three before Monday for 30 bonus XP. Replay familiar ones. All three count even if you solved them before."
          )
    ),
    entryList(stats.week, "week")
  );
}

function badgeView(stats) {
  return h(
    "section",
    { class: "badges" },
    h("h1", {}, tr("Mis logros", "My badges")),
    h(
      "p",
      {},
      LANGS[state.prog].label +
        " · " +
        stats.xp +
        " XP · " +
        stats.badges.filter((b) => b.won).length +
        "/" +
        stats.badges.length
    ),
    h(
      "div",
      { class: "medals" },
      stats.badges.map(({ name, detail, value, goal, won }) =>
        h(
          "article",
          { class: won ? "medal earned" : "medal" },
          h(
            "span",
            { class: "medal-icon", "aria-hidden": "true" },
            won ? "★" : "☆"
          ),
          h(
            "div",
            {},
            h("strong", {}, tr(...name)),
            h("small", {}, tr(...detail)),
            h("b", {}, won ? tr("Conseguido", "Earned") : value + " / " + goal)
          )
        )
      )
    )
  );
}

let missionsOnly = false;
function catalog(total, stats) {
  const levels = [...new Set(total.map((e) => e.level))].sort();
  const visible = total.filter(
    (e) =>
      (!missionsOnly || e.mission) && (!levelFilter || e.level === levelFilter)
  );
  return [
    h(
      "div",
      { class: "highlights" },
      challenge(total, stats),
      weeklyCard(stats)
    ),
    h(
      "div",
      { class: "controls" },
      h(
        "button",
        {
          class: "missions-toggle",
          "aria-pressed": String(missionsOnly),
          onclick: () => {
            missionsOnly = !missionsOnly;
            limit = 24;
            renderHome();
          },
        },
        (missionsOnly ? "✓ " : "") + tr("Misiones", "Missions") + " · 12"
      ),
      h(
        "select",
        {
          "aria-label": t().all_levels,
          onchange: (e) => {
            limit = 24;
            levelFilter = Number(e.target.value);
            renderHome();
          },
        },
        [0, ...levels].map((lvl) =>
          h(
            "option",
            { value: String(lvl), selected: levelFilter === lvl },
            lvl ? t().level[lvl] : t().all_levels
          )
        )
      )
    ),
    h(
      "h2",
      {},
      (missionsOnly
        ? tr("Retos prácticos", "Practical challenges")
        : tr("Entrena a tu ritmo", "Practice at your pace")) +
        " · " +
        visible.length
    ),
    entryList(visible.slice(0, limit)),
    limit < visible.length
      ? h(
          "button",
          {
            class: "more",
            onclick: () => {
              limit += 24;
              renderHome();
            },
          },
          tr("Ver más retos", "More challenges")
        )
      : null,
  ];
}

async function renderHome(tab = "") {
  const { exercises } = await loadIndex();
  const total = exercises.filter((e) => e.languages.includes(state.prog));
  const stats = profile(total, state.ex, state.prog);
  const tabs = [
    ["", tr("Jugar", "Play")],
    ["path", tr("Ruta", "Path")],
    ["week", tr("Semana", "Week")],
    ["badges", tr("Logros", "Badges")],
  ];
  app.replaceChildren(
    header(),
    h(
      "main",
      { class: "home" },
      h(
        "div",
        { class: "hub" },
        h(
          "nav",
          { "aria-label": tr("Secciones", "Sections") },
          tabs.map(([name, label]) =>
            h(
              "a",
              {
                href: "#/" + name,
                "aria-current": name === tab ? "page" : null,
              },
              label
            )
          )
        ),
        languagePicker(Object.keys(LANGS), () => renderHome(tab))
      ),
      tab === "path"
        ? pathView(stats)
        : tab === "week"
        ? weeklyView(stats)
        : tab === "badges"
        ? badgeView(stats)
        : catalog(total, stats)
    ),
    footer()
  );
}
function footer() {
  return h(
    "footer",
    {},
    h("p", {}, t().privacy),
    h(
      "button",
      {
        type: "button",
        class: "link",
        onclick: () => {
          if (!confirm(t().clear_confirm)) return;
          state.ex = {};
          saveState();
          route();
        },
      },
      t().clear_progress
    )
  );
}

// ---------- one exercise ----------

async function renderExercise(id, track = "") {
  const { exercises } = await loadIndex();
  const entry = exercises.find((e) => e.id === id);
  if (!entry) {
    location.hash = "#/";
    return;
  }
  const base = `exercises/${id}/`;
  const exercise = JSON.parse(
    await fetchText(
      entry.workshop ? "year/" + id + ".json" : base + "exercise.json"
    )
  );
  if (!exercise.languages.includes(state.prog))
    state.prog = exercise.languages[0];
  const lang = state.prog;
  const guide = (exercise.guide ??
    JSON.parse(await fetchText("year/guides.json"))[id])[lang];
  const [statement, starter] = entry.workshop
    ? [exercise.statement[state.ui], exercise.starter[lang]]
    : await Promise.all([
        fetchText(`${base}README.${state.ui}.md`).catch(() =>
          fetchText(`${base}README.en.md`)
        ),
        fetchText(`${base}starter.${LANGS[lang].ext}`),
      ]);

  const saved = record(id, lang);
  const editor = h("textarea", {
    class: "editor",
    spellcheck: "false",
    autocapitalize: "off",
    autocomplete: "off",
    "aria-label": t().editor_label,
    "aria-describedby": "tab-hint",
  });
  editor.value = typeof saved.code === "string" ? saved.code : starter;
  setupEditor(editor, lang, () => {
    record(id, lang).code = editor.value;
    scheduleSave();
  });

  const mode = state.mode ?? (saved.code ? 2 : 0);
  if (mode === 0) editor.removeAttribute("aria-describedby");
  const modes = h(
    "div",
    { class: "segmented modes" },
    [
      tr("Básico", "Basic"),
      tr("Medio", "Medium"),
      tr("Avanzado", "Advanced"),
    ].map((label, i) =>
      h(
        "button",
        {
          class: mode === i ? "on" : "",
          "aria-pressed": String(mode === i),
          onclick: () => {
            state.mode = i;
            saveState();
            renderExercise(id, track);
          },
        },
        label
      )
    )
  );
  const help = h("div", { class: "guide" });
  const steps = guide.filter((line) => line.trim());
  let step =
    mode === 0 &&
    Number.isInteger(saved.step) &&
    saved.step > 0 &&
    saved.step <= steps.length
      ? saved.step
      : 0;
  function blocks() {
    runButton.disabled = step < steps.length;
    editor.readOnly = true;
    editor.value = steps.slice(0, step).join("\n");
    editor.scrollTop = editor.scrollHeight;
    editor.placeholder = tr(
      "Tu código aparecerá aquí",
      "Your code appears here"
    );
    const prompt = h(
      "p",
      { "aria-live": "polite" },
      step === steps.length
        ? tr("¡Listo! Prueba tu código.", "Ready! Test your code.")
        : tr("Elige la siguiente línea", "Choose the next line") +
            " · " +
            (step + 1) +
            "/" +
            steps.length
    );
    help.replaceChildren(prompt);
    if (step < steps.length) {
      const line = steps[step];
      const variants = [
        ...new Set([
          line,
          ...steps.slice(step + 1),
          ...steps.slice(0, step),
          lang === "python" ? "    return None" : "  return null;",
          lang === "python" ? "print(0)" : "console.log(0);",
        ]),
      ].slice(0, 3);
      for (let j = variants.length - 1; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [variants[j], variants[k]] = [variants[k], variants[j]];
      }
      for (const choice of variants)
        help.append(
          h(
            "button",
            {
              class: "block",
              onclick: (e) => {
                if (choice !== line) {
                  e.currentTarget.disabled = true;
                  prompt.textContent = tr(
                    "Intenta otra línea. Fíjate en el orden y la sangría.",
                    "Try another line. Check order and indentation."
                  );
                  return;
                }
                step++;
                saved.step = step;
                saveState();
                blocks();
              },
            },
            choice
          )
        );
    }
  }

  if (mode === 1) {
    const hint = h("pre", { hidden: true });
    help.append(
      h(
        "button",
        {
          onclick: (e) => {
            hint.hidden = false;
            hint.textContent = steps.slice(0, ++step).join("\n");
            e.currentTarget.disabled = step === steps.length;
          },
        },
        tr("Ver una línea más", "Reveal another line")
      ),
      hint
    );
  }
  const results = h("div", { class: "results", "aria-live": "polite" });
  const status = h("p", { class: "status", "aria-live": "polite" });
  const runButton = h("button", { type: "button", class: "primary" }, t().run);
  if (mode === 0) blocks();
  const run = async () => {
    if (runButton.disabled) return;

    runButton.disabled = true;
    runButton.textContent = t().running;
    results.replaceChildren();
    const view = resultsView(results, exercise, lang);
    await runCode(
      lang,
      editor.value,
      exercise,
      (msg) => {
        view(msg);
        if (msg.kind === "done" && msg.total > 0 && msg.passed === msg.total) {
          const previous = profile(exercises, state.ex, lang);
          if (mode === 0) delete saved.step;
          const win = recordWin(exercises, state.ex, id, lang, mode);
          saveState();
          const current = profile(exercises, state.ex, lang);
          const next = nextExercise(exercises, id, lang, track, current);
          if (win.xp)
            results.prepend(
              h(
                "strong",
                { class: "reward" },
                "◆ +" +
                  win.xp +
                  " XP" +
                  (win.bonus
                    ? tr(" · ¡Trío completo!", " · Trio complete!")
                    : "")
              )
            );
          const awards = current.badges.filter(
            (b, i) => b.won && !previous.badges[i].won
          );
          if (awards.length)
            results.prepend(
              h(
                "a",
                { class: "award", href: "#/badges" },
                "★ " +
                  tr("Nuevo logro", "New badge") +
                  " · " +
                  awards.map((b) => tr(...b.name)).join(" · ") +
                  " →"
              )
            );
          if (track && !next)
            results.prepend(
              h(
                "a",
                { class: "next", href: "#/" + track },
                track === "week"
                  ? tr("✓ Semana completa", "✓ Week complete")
                  : tr("✓ Ruta completa", "✓ Path complete")
              )
            );
          if (next)
            results.prepend(
              h(
                "a",
                { class: "next", href: linkTo(next, track) },
                `${t().next} ${title(next)}`
              )
            );
        }
      },
      (key) => {
        status.textContent = t()[key] ?? "";
      }
    );
    results.scrollIntoView({ block: "start" });
    runButton.disabled = false;
    runButton.textContent = t().run;
  };
  runButton.addEventListener("click", run);
  editor.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
    }
  });

  const reset = h(
    "button",
    {
      type: "button",
      onclick: () => {
        if (mode === 0) {
          step = 0;
          delete saved.step;
          saveState();
          blocks();
          results.replaceChildren();
          return;
        }
        if (!confirm(t().reset_confirm)) return;
        editor.value = starter;
        delete record(id, lang).code;
        saveState();
      },
    },
    t().reset
  );

  const statementEl = h(
    "article",
    { class: "statement" },
    h("p", { class: "lvl" }, t().level[exercise.level] ?? exercise.level),
    renderMarkdown(document, statement),
    mode !== 2 && exercise.hint?.[state.ui]
      ? h(
          "details",
          { class: "tip" },
          h("summary", {}, tr("Una pista para empezar", "A starting hint")),
          h("p", {}, exercise.hint[state.ui])
        )
      : null
  );

  app.replaceChildren(
    header(),
    h(
      "main",
      { class: "exercise" },
      h(
        "nav",
        {},
        h(
          "a",
          { href: "#/" + track },
          track === "week"
            ? tr("← Semana", "← Week")
            : track === "path"
            ? tr("← Ruta", "← Path")
            : t().back
        )
      ),
      h(
        "div",
        { class: "split" },
        statementEl,
        h(
          "section",
          { class: "workspace" },
          languagePicker(exercise.languages, () => renderExercise(id, track)),
          modes,
          help,
          editor,
          mode === 0
            ? null
            : h(
                "p",
                { id: "tab-hint", class: "hint-small" },
                `${t().tab_hint} Ctrl+Enter = ${t().run}.`
              ),
          h("div", { class: "buttons" }, runButton, reset),
          status,
          results
        )
      )
    ),
    footer()
  );
  if (lang === "python")
    python.warmUp((key) => {
      status.textContent = t()[key] ?? "";
    });
}

function nextExercise(exercises, id, lang, track, stats) {
  const day = localDay(new Date());
  if (track === "week")
    return stats.week.find(
      (e) => !practiced(state.ex[e.id]?.[lang], weekStart(day), day)
    );
  const list =
    track === "path"
      ? stats.path.flatMap((ch) => ch.items)
      : exercises.filter((e) => e.languages.includes(lang));
  const i = list.findIndex((e) => e.id === id);
  return (
    list
      .slice(i + 1)
      .concat(list.slice(0, i))
      .find((e) => !isSolved(e.id, lang)) ?? null
  );
}

let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveState, 400);
}

// Simple editor: Tab inserts spaces and Enter keeps the indentation.
// Esc lets keyboard users leave the editor with Tab.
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
    if (editor.readOnly) return;
    if (event.key === "Escape") {
      escaped = true;
      return;
    }
    if (event.key === "Tab" && !escaped && !event.shiftKey) {
      event.preventDefault();
      insert(indent);
      return;
    }
    escaped = false;
    if (
      event.key === "Enter" &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey
    ) {
      event.preventDefault();
      const before = editor.value.slice(0, editor.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      let lead = /^[ \t]*/.exec(line)[0];
      if (
        (lang === "python" && /:\s*$/.test(line)) ||
        (lang === "javascript" && /[{[(]\s*$/.test(line))
      )
        lead += indent;
      insert(`\n${lead}`);
    }
  });
  editor.addEventListener("input", onChange);
}

// ---------- results ----------

function resultsView(container, exercise, lang) {
  const ui = t();
  const errorBox = (error) => {
    const explain = explainError(state.ui, error);
    const where = error.line ? ` ${ui.on_line(error.line)}` : "";
    return h(
      "div",
      { class: "error" },
      h(
        "p",
        {},
        h(
          "strong",
          {},
          `${error.message === "NO_INPUT" ? "input()" : error.type}${where}`
        ),
        error.message && error.message !== "NO_INPUT"
          ? `: ${error.message}`
          : ""
      ),
      explain ? h("p", { class: "explain" }, explain) : null
    );
  };
  const outputBox = (text, truncated) =>
    text
      ? h(
          "div",
          { class: "output" },
          h("span", { class: "label" }, ui.output),
          h("pre", {}, text),
          truncated ? h("small", {}, ui.truncated) : null
        )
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
        container.append(
          h(
            "div",
            { class: "error" },
            h("p", {}, ui.missing_function(msg.name))
          ),
          outputBox(msg.stdout)
        );
        break;
      case "timeout":
        container.append(
          h(
            "div",
            { class: "error" },
            h(
              "p",
              {},
              msg.index >= 0 ? ui.timeout(msg.index) : ui.timeout_start
            )
          )
        );
        summary.textContent = "";
        break;
      case "internal_error":
        container.append(
          h("div", { class: "error" }, h("p", {}, ui.internal_error))
        );
        console.error(msg.message);
        break;
      case "test_result": {
        const test = exercise.tests[msg.index] ?? {};
        const isStdout = (exercise.kind ?? "function") === "stdout";
        const hint =
          state.mode !== 2 && !msg.passed
            ? test.hint?.[state.ui] ??
              (msg.hint_key ? ui.hints[msg.hint_key] : null)
            : null;
        container.append(
          h(
            "details",
            {
              class: `test ${msg.passed ? "pass" : "fail"}`,
              open: !msg.passed,
            },
            h(
              "summary",
              {},
              h("span", { "aria-hidden": "true" }, msg.passed ? "✓ " : "✗ "),
              ui.test(msg.index),
              msg.call ? h("code", {}, msg.call) : null
            ),
            h(
              "dl",
              {},
              msg.call
                ? [h("dt", {}, ui.call), h("dd", {}, h("code", {}, msg.call))]
                : null,
              h("dt", {}, ui.expected),
              h("dd", {}, h("pre", {}, msg.expected || ui.nothing)),
              msg.error
                ? null
                : [
                    h("dt", {}, isStdout ? ui.printed : ui.got),
                    h("dd", {}, h("pre", {}, msg.actual || ui.nothing)),
                  ]
            ),
            msg.error ? errorBox(msg.error) : null,
            hint ? h("p", { class: "hint" }, `💡 ${hint}`) : null,
            isStdout ? null : outputBox(msg.stdout, msg.truncated)
          )
        );
        break;
      }
      case "done":
        summary.textContent =
          msg.total && msg.passed === msg.total
            ? ui.all_passed(msg.total)
            : ui.some_passed(msg.passed, msg.total);
        summary.className = `summary ${
          msg.passed === msg.total ? "pass" : "fail"
        }`;
        break;
      default:
        break;
    }
  };
}

// ---------- routing ----------

async function route() {
  const m = /^#\/ex\/([^/?]+)(?:\/(path|week))?$/.exec(location.hash);
  try {
    if (m && ID_PATTERN.test(m[1])) await renderExercise(m[1], m[2]);
    else
      await renderHome(
        ["#/path", "#/badges", "#/week"].includes(location.hash)
          ? location.hash.slice(2)
          : ""
      );
  } catch (err) {
    console.error(err);
    app.replaceChildren(
      header(),
      h("main", {}, h("p", { class: "error" }, t().load_error))
    );
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
