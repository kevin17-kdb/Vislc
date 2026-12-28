import rows from "./index.json";
import { LEETCODE_PROBLEMS } from "./problems";
import type { ProblemDifficulty, ProblemCategory } from "./types";
const lessons = new Map(LEETCODE_PROBLEMS.map((p) => [p.id, p]));
const patterns: Record<string, string> = {
  "Sliding Window": "sliding-window",
  "Union-Find": "union-find",
  "Shortest Path": "shortest-path-mst",
  "Topological Sort": "topological-sort",
  "Prefix Sum": "prefix-sum",
  "Monotonic Stack": "monotonic-stack",
  "Binary Search": "binary-search-answer",
  "Two Pointers": "two-pointers",
  "Heap (Priority Queue)": "top-k-heaps",
  Backtracking: "backtracking",
  Tree: "tree-bfs-dfs",
  "Graph Theory": "graph-bfs-dfs",
  "Breadth-First Search": "graph-bfs-dfs",
  "Depth-First Search": "graph-bfs-dfs",
  "Dynamic Programming": "dp-1d-2d",
  "Bit Manipulation": "bit-manipulation",
  Greedy: "greedy-vs-dp",
  "Hash Table": "frequency-hashing",
};
export const library = rows.map((row) => {
  const [id, canonical, title, difficulty, paid, tags] = row as [
    number,
    string,
    string,
    ProblemDifficulty,
    boolean,
    string[],
  ];
  const lesson = lessons.get(id);
  const category: ProblemCategory =
    lesson?.category ??
    (tags.includes("Database")
      ? "SQL"
      : tags.includes("Concurrency")
        ? "Concurrency"
        : "Algorithms");
  const topic = Object.keys(patterns).find((t) => tags.includes(t));
  return {
    id,
    canonical,
    title,
    difficulty,
    paid,
    tags,
    category,
    slug: lesson?.slug ?? canonical,
    patternSlug:
      lesson?.patternSlug ??
      (topic ? patterns[topic] : (tags.at(-1) ?? "General")),
    dataStructures: tags.concat(lesson?.dataStructures ?? []),
    summary: lesson?.summary ?? tags.join(" · "),
    complexity: { time: lesson?.complexity.time ?? "—" },
    officialUrl: "https://leetcode.com/problems/" + canonical + "/",
  };
});
export type Entry = (typeof library)[number];
export function findEntry(slug: string) {
  return library.find(
    (p) => p.slug === slug || p.canonical === slug || String(p.id) === slug,
  );
}
