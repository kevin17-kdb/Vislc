import type { LeetCodeProblem, ProblemDifficulty } from "./types";

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function inferPatternFromTitle(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("window") || t.includes("substring")) return "sliding-window";
  if (t.includes("binary search") || t.includes("rotated") || t.includes("kth smallest"))
    return "binary-search-answer";
  if (t.includes("interval") || t.includes("meeting")) return "merge-intervals";
  if (t.includes("tree") || t.includes("bst") || t.includes("ancestor"))
    return "tree-bfs-dfs";
  if (t.includes("island") || t.includes("graph") || t.includes("ladder") || t.includes("rotting"))
    return "graph-bfs-dfs";
  if (t.includes("course") || t.includes("alien") || t.includes("schedule"))
    return "topological-sort";
  if (t.includes("connected") || t.includes("redundant")) return "union-find";
  if (t.includes("shortest") || t.includes("delay") || t.includes("flight") || t.includes("path"))
    return "shortest-path-mst";
  if (t.includes("subset") || t.includes("permut") || t.includes("combin") || t.includes("queen"))
    return "backtracking";
  if (t.includes("stack") || t.includes("parenthes") || t.includes("temperature") || t.includes("histogram"))
    return "monotonic-stack";
  if (t.includes("kth") || t.includes("top k") || t.includes("median")) return "top-k-heaps";
  if (t.includes("linked list") || t.includes("cycle")) return "fast-slow-pointers";
  if (t.includes("subarray") || t.includes("prefix") || t.includes("sum")) return "prefix-sum";
  if (t.includes("bit") || t.includes("xor") || t.includes("single number"))
    return "bit-manipulation";
  if (t.includes("coin") || t.includes("rob") || t.includes("stairs") || t.includes("edit") || t.includes("dp"))
    return "dp-1d-2d";
  if (t.includes("palindrome") || t.includes("water") || t.includes("two sum ii"))
    return "two-pointers";
  return "frequency-hashing";
}

export function createImportedProblem(opts: {
  id: number;
  title: string;
  slug?: string;
  difficulty?: ProblemDifficulty;
  patternSlug?: string;
  category?: "Algorithms" | "SQL";
  summary?: string;
}): LeetCodeProblem {
  const slug = opts.slug?.trim() || slugifyTitle(opts.title) || `problem-${opts.id}`;
  const patternSlug = opts.patternSlug || inferPatternFromTitle(opts.title);
  const difficulty: ProblemDifficulty = opts.difficulty ?? "Medium";
  const category = opts.category ?? "Algorithms";

  return {
    id: opts.id,
    slug,
    title: opts.title.trim(),
    category,
    difficulty,
    patternSlug,
    dataStructures: [patternSlug],
    complexity: { time: "Pattern Dependent", space: "Pattern Dependent" },
    officialUrl: `https://leetcode.com/problems/${slug}/`,
    summary:
      opts.summary?.trim() ||
      `Imported LeetCode #${opts.id} (${opts.title}). Open the official link for the full problem statement and use the interactive ${patternSlug} visualizer below to build intuition.`,
    intuition: `Mapped to the ${patternSlug} pattern visualizer. Customize inputs in the bar above to experiment step-by-step.`,
    examples: [
      {
        input: "Custom input via visualizer bar",
        output: "Step-by-step execution trace",
        explanation: "Use the interactive controls to test edge cases.",
      },
    ],
    constraints: ["See official LeetCode problem statement for full constraints"],
    prerequisites: [patternSlug],
    hints: [
      `Try breaking the problem down with the ${patternSlug} pattern.`,
      "Test small examples directly in the interactive visualizer above.",
    ],
    edgeCases: ["Empty input", "Single element", "Duplicate values"],
    commonMistakes: ["Jumping into code before verifying the invariant visually"],
    defaultInput: "2, 7, 11, 15",
    defaultParam: "9",
    inputLabel: "input",
    paramLabel: "param",
    verificationNote: "Imported problem metadata linked to interactive pattern visualizer & JS sandbox.",
    solutions: {
      typescript: `// Write and test your TypeScript / JavaScript solution in the sandbox below!\nfunction solve(input: number[]) {\n  return input;\n}`,
      python: `# Write your Python solution notes here`,
      java: `// Write your Java solution notes here`,
      cpp: `// Write your C++ solution notes here`,
      csharp: `// Write your C# solution notes here`,
    },
  };
}

export function parseImportedProblemsJson(rawText: string): {
  problems: LeetCodeProblem[];
  error?: string;
} {
  try {
    const data = JSON.parse(rawText);

    // Format 1: Official public LeetCode /api/problems/all/ payload
    if (
      data &&
      typeof data === "object" &&
      Array.isArray((data as { stat_status_pairs?: unknown[] }).stat_status_pairs)
    ) {
      const pairs = (
        data as {
          stat_status_pairs: {
            stat?: {
              frontend_question_id?: number;
              question__title?: string;
              question__title_slug?: string;
            };
            difficulty?: { level?: number };
          }[];
        }
      ).stat_status_pairs;

      const parsed: LeetCodeProblem[] = [];
      for (const item of pairs) {
        const id = Number(item.stat?.frontend_question_id);
        const title = item.stat?.question__title;
        const slug = item.stat?.question__title_slug;
        if (!Number.isFinite(id) || !title || !slug) continue;
        const lvl = item.difficulty?.level;
        const difficulty: ProblemDifficulty =
          lvl === 1 ? "Easy" : lvl === 3 ? "Hard" : "Medium";
        parsed.push(createImportedProblem({ id, title, slug, difficulty }));
      }
      return { problems: parsed };
    }

    // Format 2: Simple JSON Array [{ id, title, slug?, difficulty?, patternSlug? }]
    if (Array.isArray(data)) {
      const parsed: LeetCodeProblem[] = [];
      for (const item of data) {
        if (!item || typeof item !== "object") continue;
        const rec = item as Record<string, unknown>;
        const id = Number(rec.id);
        const title = String(rec.title ?? "").trim();
        if (!Number.isFinite(id) || !title) continue;
        const diffRaw = String(rec.difficulty ?? "Medium");
        const difficulty: ProblemDifficulty =
          diffRaw === "Easy" || diffRaw === "Hard" ? diffRaw : "Medium";
        parsed.push(
          createImportedProblem({
            id,
            title,
            slug: typeof rec.slug === "string" ? rec.slug : undefined,
            difficulty,
            patternSlug:
              typeof rec.patternSlug === "string" ? rec.patternSlug : undefined,
            summary: typeof rec.summary === "string" ? rec.summary : undefined,
          })
        );
      }
      return { problems: parsed };
    }

    return {
      problems: [],
      error: "Expected a JSON array or LeetCode stat_status_pairs object.",
    };
  } catch (err) {
    return {
      problems: [],
      error: err instanceof Error ? err.message : "Invalid JSON",
    };
  }
}
