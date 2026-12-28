// node --experimental-strip-types scripts/check-studio.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { presets, trace } from "../src/lib/leetcode/steps.ts";
const rows = JSON.parse(
  readFileSync(
    new URL("../src/lib/leetcode/index.json", import.meta.url),
    "utf8",
  ),
);
assert.equal(new Set(rows.map((r) => r[1])).size, rows.length);
rows.forEach(([id], i) => assert.equal(id, i + 1));
assert.equal(rows[1247][1], "count-number-of-nice-subarrays");
assert.equal(rows[2679][1], "maximum-or");
const results = {
  3: 3,
  76: "BANC",
  159: 3,
  209: 2,
  219: true,
  340: 3,
  424: 4,
  438: "[0,6]",
  485: 3,
  567: true,
  643: 12.75,
  904: 4,
  1004: 6,
  1052: 16,
  1208: 3,
  1343: 3,
  1456: 3,
  1493: 3,
  1695: 17,
  1876: 1,
  2379: 3,
  2461: 15,
};
assert.deepEqual(Object.keys(results), Object.keys(presets));
for (const [id, result] of Object.entries(results)) {
  const steps = trace(Number(id));
  assert.equal(steps.at(-1).title, "Result · " + result, "#" + id);
  for (const s of steps)
    assert.ok(
      s.left >= 0 &&
        s.right < s.values.length &&
        s.left <= s.right + 1 &&
        s.why,
    );
}
for (let n = 1; n <= 7; n++) {
  for (let seed = 0; seed < 3 ** n; seed++) {
    const values = seed.toString(3).padStart(n, "0").split("");
    let best = 0;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j <= n; j++)
        if (new Set(values.slice(i, j)).size <= 2) best = Math.max(best, j - i);
    assert.equal(trace(904, values.join(",")).at(-1).title, "Result · " + best);
  }
}
console.log(
  rows.length,
  "catalog rows,",
  Object.keys(results).length,
  "presets and 3,279 basket inputs passed",
);
