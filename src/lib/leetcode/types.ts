export type ProblemCategory = "Algorithms" | "SQL" | "Concurrency" | "JavaScript";
export type ProblemDifficulty = "Easy" | "Medium" | "Hard";

export interface ProblemExample {
  input: string;
  output: string;
  explanation: string;
}

export interface MultiLangSolution {
  typescript: string;
  python: string;
  java: string;
  cpp: string;
  csharp: string;
  sql?: string;
}

export interface LeetCodeProblem {
  id: number;
  slug: string;
  title: string;
  category: ProblemCategory;
  difficulty: ProblemDifficulty;
  patternSlug: string;
  dataStructures: string[];
  complexity: {
    time: string;
    space: string;
    bruteTime?: string;
  };
  officialUrl: string;
  summary: string;
  intuition: string;
  examples: ProblemExample[];
  constraints: string[];
  prerequisites: string[];
  hints: string[];
  edgeCases: string[];
  commonMistakes: string[];
  defaultInput: string;
  defaultParam?: string;
  inputLabel: string;
  paramLabel?: string;
  solutions: MultiLangSolution;
  verificationNote: string;
}

export interface ProblemValidationResult {
  valid: boolean;
  errors: string[];
  count: number;
}

export function validateProblemCatalog(
  problems: LeetCodeProblem[]
): ProblemValidationResult {
  const errors: string[] = [];
  const seenIds = new Set<number>();
  const seenSlugs = new Set<string>();

  for (const p of problems) {
    if (p.id <= 0) errors.push(`Invalid id for ${p.slug}`);
    if (seenIds.has(p.id)) errors.push(`Duplicate problem id: ${p.id}`);
    if (seenSlugs.has(p.slug)) errors.push(`Duplicate problem slug: ${p.slug}`);
    seenIds.add(p.id);
    seenSlugs.add(p.slug);

    if (!p.title.trim() || !p.summary.trim() || !p.intuition.trim()) {
      errors.push(`Missing core text on #${p.id}`);
    }
    if (!p.officialUrl.startsWith("https://leetcode.com/problems/")) {
      errors.push(`Invalid officialUrl on #${p.id}`);
    }
    if (p.examples.length === 0 || p.hints.length === 0) {
      errors.push(`Missing examples or hints on #${p.id}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    count: problems.length,
  };
}
