import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  profile,
  recordWin,
  weekly,
  weekStart,
  localDay,
  learningPath,
} from "../site/progress.js";
const load = async (path) => JSON.parse(await readFile(path, "utf8"));
const entries = [
  ...(await load("site/exercises/index.json")).exercises,
  ...(await load("site/year/index.json")),
];
test("all legacy IDs and unique path lessons", () => {
  assert.deepEqual(
    entries.map((e) => Number(e.id.slice(0, 3))),
    Array.from({ length: 400 }, (_, i) => i + 1)
  );
  const ids = learningPath(entries).flatMap((ch) => ch.items.map((e) => e.id));
  assert.equal(ids.length, 40);
  assert.equal(new Set(ids).size, 40);
  assert.deepEqual(
    new Set(ids),
    new Set(entries.filter((e) => !e.workshop || e.mission).map((e) => e.id))
  );
});
test("weekly rotation stays fixed across New Year's Day then changes on Monday", () => {
  const monday = localDay(new Date(2026, 11, 28));
  assert.equal(weekStart(monday + 6), monday);
  assert.deepEqual(weekly(entries, monday + 6), weekly(entries, monday));
  assert.notDeepEqual(weekly(entries, monday + 7), weekly(entries, monday));
});
test("old drafts, replay bonus, language separation, no farming XP", () => {
  const now = new Date(2027, 0, 4);
  const day = localDay(now);
  const week = weekly(entries, day);
  const id = week[0].id;
  const records = {
    [id]: {
      python: {
        code: "keep",
        solved: true,
        solvedAt: new Date(2026, 4, 1).toISOString(),
      },
    },
  };
  assert.equal(profile(entries, records, "python", day).weekDone, 0);
  assert.equal(profile(entries, records, "python", day).xp, 10);
  for (const e of week) recordWin(entries, records, e.id, "python", 0, now);
  assert.equal(profile(entries, records, "python", day).xp, 60);
  assert.equal(recordWin(entries, records, id, "python", 2, now).xp, 0);
  assert.equal(records[id].python.code, "keep");
  assert.equal(profile(entries, records, "javascript", day).xp, 0);
  assert.equal(profile(entries, records, "python", day + 7).weekDone, 0);
  assert.equal(profile(entries, records, "python", day + 7).xp, 60);
});
test("daily practice includes replays but streak resets after a missed day", () => {
  const records = {},
    id = entries[0].id;
  for (let i = 1; i <= 5; i++)
    recordWin(entries, records, id, "python", 0, new Date(2026, 11, i));
  const day = localDay(new Date(2026, 11, 5));
  assert.equal(profile(entries, records, "python", day + 1).streak, 5);
  assert.equal(profile(entries, records, "python", day + 2).streak, 0);
  recordWin(entries, records, id, "python", 0, new Date(2026, 11, 7));
  assert.equal(profile(entries, records, "python", day + 2).streak, 1);
  assert.equal(profile(entries, records, "python", day + 2).xp, 10);
});
