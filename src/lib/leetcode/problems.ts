import { DSA_PROBLEMS_PART_A } from "./dsaProblemsA";
import { DSA_PROBLEMS_PART_B } from "./dsaProblemsB";
import { EXTRA_NEETCODE_PROBLEMS } from "./neetcode150";
import { validateProblemCatalog, type LeetCodeProblem } from "./types";

function mergeUniqueProblems(lists: LeetCodeProblem[][]): LeetCodeProblem[] {
  const seenIds = new Set<number>();
  const seenSlugs = new Set<string>();
  const out: LeetCodeProblem[] = [];

  for (const list of lists) {
    for (const p of list) {
      if (seenIds.has(p.id) || seenSlugs.has(p.slug)) continue;
      seenIds.add(p.id);
      seenSlugs.add(p.slug);
      out.push(p);
    }
  }
  return out.sort((a, b) => a.id - b.id);
}

export const LEETCODE_PROBLEMS: LeetCodeProblem[] = mergeUniqueProblems([
  DSA_PROBLEMS_PART_A,
  DSA_PROBLEMS_PART_B,
  EXTRA_NEETCODE_PROBLEMS,
]);

export function getProblemBySlug(slug: string): LeetCodeProblem | undefined {
  return LEETCODE_PROBLEMS.find((p) => p.slug === slug);
}

export function verifyCatalogIntegrity() {
  return validateProblemCatalog(LEETCODE_PROBLEMS);
}
