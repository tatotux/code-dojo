import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { runCode } from "./validate.mjs";

const read = async (path) =>
  JSON.parse(await readFile("site/year/" + path + ".json"));
const index = await read("index");
assert.equal(index.filter((e) => !e.mission).length, 360);
assert.equal(index.filter((e) => e.mission).length, 12);
assert.equal(new Set(index.map((e) => e.id)).size, index.length);
for (const lang of ["es", "en"])
  assert.equal(new Set(index.map((e) => e.title[lang])).size, index.length);
for (const { id } of index) {
  const ex = await read(id);
  for (const lang of ex.languages) {
    const result = (await runCode(lang, ex.guide[lang].join("\n"), ex)).at(-1);
    assert.equal(result.passed, ex.tests.length, id + " " + lang);
    const start = (await runCode(lang, ex.starter[lang], ex)).at(-1);
    assert.notEqual(start.passed, ex.tests.length, id);
  }
}
console.log("360 workshops and 12 missions validated in Python and JavaScript");
