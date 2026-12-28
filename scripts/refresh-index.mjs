// Public metadata only. Existing lessons are matched by frontend ID.
import { readFile, writeFile } from "node:fs/promises";
const destination = new URL("../src/lib/leetcode/index.json", import.meta.url);
const old = JSON.parse(await readFile(destination, "utf8"));
const response = await fetch(
  "https://raw.githubusercontent.com/Zanger67/leetcode-question-data/main/data/leetcode.json",
  { signal: AbortSignal.timeout(30000) },
);
if (!response.ok) throw Error("Catalog source returned " + response.status);
const { total, questions } = (await response.json()).data
  .problemsetQuestionList;
const rows = questions
  .map((p) => [
    Number(p.frontendQuestionId),
    p.titleSlug,
    p.title,
    p.difficulty,
    p.paidOnly,
    p.topicTags.map((t) => t.name),
  ])
  .sort((a, b) => a[0] - b[0]);
if (
  total !== rows.length ||
  rows.length < old.length ||
  new Set(rows.map((r) => r[1])).size !== rows.length
)
  throw Error("Incomplete snapshot");
rows.forEach(([id, slug, title, difficulty, paid, tags], i) => {
  if (
    id !== i + 1 ||
    !slug ||
    slug.includes("/") ||
    !title ||
    !["Easy", "Medium", "Hard"].includes(difficulty) ||
    typeof paid !== "boolean" ||
    tags.some((t) => typeof t !== "string")
  )
    throw Error("Invalid record at position " + i);
  if (old[i] && old[i][1] !== slug)
    throw Error("Review changed slug for #" + id);
});
await writeFile(
  destination,
  "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]",
);
console.log("Indexed", rows.length, "problems");
