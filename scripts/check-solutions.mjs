import { extraSolutions } from "../src/lib/leetcode/extraSolutions.ts";
// Run from the repository root with node scripts/check-solutions.mjs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(path, "utf8"));
const catalog = read("src/lib/leetcode/index.json");
let batch, complete = 0, available = 0;
for (const [id] of catalog) {
  if (id === 1 || id % 50 === 0) batch = read(`public/solutions/${Math.floor(id/50)}.json`);
  const {code: bundled, path, sources} = batch[id];
  const code = {...extraSolutions[id], ...bundled};
  assert(path.includes("/" + String(id).padStart(4, "0") + "."));
  for (const [lang, text] of Object.entries(code)) {
    assert(text.trim(), `Empty ${lang} for #${id}`);
    if (sources[lang]) assert(sources[lang].startsWith("solutions/" + id + "."));
  }
  if (Object.keys(code).length) available++;
  if (code.python && code.java && code.cpp) complete++;
  else assert(![1,3,76,209,424,567,904].includes(id), "Missing language for #" + id);
  if (id === 175) assert(code.sql);
}
assert(complete >= 3610 && available >= 4028);
console.log({complete, available, total: catalog.length});

const {coreSolutions} = await import("../src/lib/leetcode/coreSolutions.ts");
const {readingNotes} = await import("../src/lib/leetcode/readingNotes.ts");
const windows=read("src/lib/leetcode/windowSolutions.json");
assert.equal(Object.keys(windows).length,22);
assert.equal(Object.keys(readingNotes).length,112);
for (const [id,lesson] of Object.entries({...coreSolutions,...windows})) {
  assert(lesson.idea && lesson.cpp.includes("class Solution") && lesson.space, id);
  if (id in coreSolutions || id==="904") {
    assert(lesson.python.includes("class Solution") && lesson.java.includes("class Solution"),id);
  }
}
assert(windows[904].cpp.includes("h[fruits[l]]--;"));
assert(coreSolutions[300].cpp.includes("lower_bound"));
