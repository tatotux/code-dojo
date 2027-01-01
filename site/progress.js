// Dates are local calendar days. UTC is used only for arithmetic across DST.
export function localDay(date) {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}

export const chapters = [
  {
    name: ["Primeros pasos", "First steps"],
    skill: [
      "Imprime mensajes y devuelve valores.",
      "Print messages and return values.",
    ],
    ids: [1, 10, 2, 11, 12, 14],
  },
  {
    name: ["Tomar decisiones", "Make decisions"],
    skill: [
      "Combina condiciones para elegir un resultado.",
      "Combine conditions to choose a result.",
    ],
    ids: [3, 13, 4, 16, 389],
  },
  {
    name: ["Repetir y contar", "Loop and count"],
    skill: ["Usa ciclos y acumula totales.", "Use loops and running totals."],
    ids: [9, 18, 19, 7, 22, 390],
  },
  {
    name: ["Jugar con texto", "Play with text"],
    skill: [
      "Separa, transforma y reconstruye palabras.",
      "Split, transform and rebuild words.",
    ],
    ids: [5, 6, 8, 23, 24, 391],
  },
  {
    name: ["Listas y datos", "Lists and data"],
    skill: [
      "Filtra, ordena y agrupa elementos.",
      "Filter, sort and group items.",
    ],
    ids: [15, 17, 20, 21, 25, 27, 394],
  },
  {
    name: ["Pensar en algoritmos", "Think in algorithms"],
    skill: [
      "Actualiza el estado paso a paso.",
      "Update state one step at a time.",
    ],
    ids: [26, 28, 397, 399],
  },
  {
    name: ["Operaciones en la nube", "Cloud operations"],
    skill: [
      "Supervisa, mide y distribuye trabajo.",
      "Monitor, measure and distribute work.",
    ],
    ids: [392, 393, 396, 395, 398, 400],
  },
];

export function learningPath(entries) {
  const byNumber = new Map(entries.map((e) => [Number(e.id.slice(0, 3)), e]));
  return chapters
    .map((ch) => ({
      ...ch,
      items: ch.ids.map((n) => byNumber.get(n)).filter(Boolean),
    }))
    .filter((ch) => ch.items.length);
}

export function weekStart(day) {
  // Day zero was a Thursday. Weeks start on Monday.
  return day - ((((day + 3) % 7) + 7) % 7);
}

export function weekly(entries, day) {
  const week = Math.floor(weekStart(day) / 7);
  const pools = [
    entries.filter((e) => !e.workshop),
    entries.filter((e) => e.workshop && !e.mission),
    entries.filter((e) => e.mission),
  ];
  return pools
    .filter((pool) => pool.length)
    .map(
      (pool) => pool[(((week * 13) % pool.length) + pool.length) % pool.length]
    );
}

function solveDay(saved) {
  if (!saved?.solvedAt) return;
  const day = localDay(new Date(saved.solvedAt));
  if (Number.isFinite(day)) return day;
}

export function practiced(saved, start, end) {
  const inRange = (d) => Number.isInteger(d) && d >= start && d <= end;
  return inRange(solveDay(saved)) || inRange(saved?.lastDay);
}

// Keep the original first solve date and base XP. Replays count toward a
// weekly challenge and the streak, without farming XP for a solved problem.
export function recordWin(entries, records, id, lang, mode, now = new Date()) {
  const saved = ((records[id] ??= {})[lang] ??= {});
  const day = localDay(now);
  const progress = profile(entries, records, lang, day);
  const first = !saved.solved;
  const week = weekStart(day);
  if (first) saved.solvedAt = now.toISOString();
  saved.solved = true;
  saved.lastDay = day;
  if (mode === 2) saved.advanced = true;
  const streak = progress.days.has(day) ? progress.streak : progress.streak + 1;
  saved.bestStreak = Math.max(progress.streak, saved.bestStreak || 0, streak);
  if (saved.practice?.at(-1) !== day) (saved.practice ??= []).push(day);
  // Store one receipt on the final mission per week, local to each language.
  const completed = progress.week.every((e) =>
    practiced(records[e.id]?.[lang], week, day)
  );
  const bonus = completed && !progress.bonusWeeks.has(week);
  if (bonus) (saved.weeks ??= []).push(week);
  return { first, bonus, xp: (first ? 10 : 0) + (bonus ? 30 : 0) };
}

export function profile(entries, records, lang, day = localDay(new Date())) {
  const days = new Set(),
    bonusWeeks = new Set();
  let solved = 0,
    advanced = 0,
    missions = 0,
    bestStreak = 0,
    bilingual = 0;
  for (const entry of entries) {
    const r = records[entry.id]?.[lang];
    if (!r?.solved) continue;
    solved++;
    if (entry.mission) missions++;
    if (r.advanced) advanced++;
    if (
      records[entry.id]?.[lang === "python" ? "javascript" : "python"]?.solved
    )
      bilingual++;
    const first = solveDay(r);
    if (first !== undefined) days.add(first);
    if (Number.isInteger(r.lastDay)) days.add(r.lastDay);
    if (Array.isArray(r.practice))
      for (const d of r.practice) if (Number.isInteger(d)) days.add(d);
    if (Array.isArray(r.weeks))
      for (const w of r.weeks) if (Number.isInteger(w)) bonusWeeks.add(w);
    bestStreak = Math.max(bestStreak, r.bestStreak || 0);
  }
  let streak = 0;
  const end = days.has(day) ? day : day - 1;
  while (days.has(end - streak)) streak++;
  bestStreak = Math.max(bestStreak, streak);
  const path = learningPath(entries);
  const week = weekly(entries, day);
  const weekDone = week.filter((e) =>
    practiced(records[e.id]?.[lang], weekStart(day), day)
  ).length;
  const completed = path.filter((ch) =>
    ch.items.every((e) => records[e.id]?.[lang]?.solved)
  ).length;
  const badges = [
    [
      ["Primer paso", "First step"],
      ["Resuelve tu primer ejercicio.", "Solve your first exercise."],
      solved,
      1,
    ],
    [
      ["Doble código", "Code switch"],
      [
        "Resuelve el mismo reto en ambos lenguajes.",
        "Solve the same challenge in both languages.",
      ],
      bilingual,
      1,
    ],
    [
      ["Ritmo", "Momentum"],
      ["Practica tres días seguidos.", "Practice three days in a row."],
      bestStreak,
      3,
    ],
    [
      ["Trío semanal", "Weekly trio"],
      [
        "Completa los tres retos de una semana.",
        "Complete all three weekly challenges.",
      ],
      bonusWeeks.size,
      1,
    ],
    [
      ["Sin pistas", "No hints"],
      [
        "Resuelve un reto en modo avanzado.",
        "Solve a challenge in advanced mode.",
      ],
      advanced,
      1,
    ],
    [
      ["En marcha", "On the move"],
      ["Completa una etapa de la ruta.", "Finish one stage on the path."],
      completed,
      1,
    ],
    [
      ["Misión cumplida", "Mission complete"],
      [
        "Resuelve las 12 misiones prácticas.",
        "Solve all 12 practical missions.",
      ],
      missions,
      12,
    ],
    [
      ["Cien retos", "Century"],
      ["Supera 100 ejercicios distintos.", "Pass 100 different exercises."],
      solved,
      100,
    ],
    [
      ["Ruta completa", "Trailblazer"],
      ["Completa todas las etapas.", "Finish every stage."],
      completed,
      path.length,
    ],
  ].map(([name, detail, value, goal]) => ({
    name,
    detail,
    value: Math.min(value, goal),
    goal,
    won: value >= goal,
  }));
  return {
    days,
    streak,
    solved,
    week,
    bonusWeeks,
    weekDone,
    path,
    completed,
    badges,
    xp: 10 * solved + 30 * bonusWeeks.size,
  };
}
