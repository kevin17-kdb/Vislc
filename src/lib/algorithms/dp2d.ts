import type {
  MatrixCell,
  MatrixDependencyArrow,
  MatrixGridState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

const LCS_CODE = [
  "function lcs(a: string, b: string): number {",
  "  const dp = Array.from({length: a.length+1}, () => Array(b.length+1).fill(0));",
  "  for (let i = 1; i <= a.length; i++) {",
  "    for (let j = 1; j <= b.length; j++) {",
  "      if (a[i - 1] === b[j - 1])",
  "        dp[i][j] = 1 + dp[i - 1][j - 1]; // diagonal match",
  "      else",
  "        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); // top or left",
  "    }",
  "  }",
  "  return dp[a.length][b.length];",
  "}",
];

const KNAPSACK_CODE = [
  "function knapsack(weights: number[], values: number[], cap: number): number {",
  "  const dp = Array.from({length: weights.length+1}, () => Array(cap+1).fill(0));",
  "  for (let i = 1; i <= weights.length; i++) {",
  "    for (let w = 0; w <= cap; w++) {",
  "      dp[i][w] = dp[i - 1][w]; // skip item i",
  "      if (weights[i - 1] <= w)",
  "        dp[i][w] = Math.max(dp[i][w], values[i - 1] + dp[i - 1][w - weights[i - 1]]);",
  "    }",
  "  }",
  "  return dp[weights.length][cap];",
  "}",
];

function flattenMatrix(dp: number[][]): MatrixCell[] {
  const cells: MatrixCell[] = [];
  for (let r = 0; r < dp.length; r++) {
    for (let c = 0; c < dp[r].length; c++) {
      cells.push({
        id: `cell-${r}-${c}`,
        row: r,
        col: c,
        value: dp[r][c],
      });
    }
  }
  return cells;
}

export function generateLcsTrace(
  rawA: string,
  rawB: string
): VisualTrace<MatrixGridState> {
  const a = (rawA.trim() || "ABCBDAB").slice(0, 8).toUpperCase();
  const b = (rawB.trim() || "BDCABA").slice(0, 8).toUpperCase();
  const m = a.length;
  const n = b.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  const rowLabels = ["∅", ...a.split("")];
  const colLabels = ["∅", ...b.split("")];
  const steps: VisualStep<MatrixGridState>[] = [];
  let ops = 0;
  let comparisons = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize DP Base Cases",
    explanation: `Create a (${m + 1}) × (${n + 1}) table filled with 0. Row 0 and Column 0 represent empty prefixes (LCS length = 0).`,
    intuitionNote: "Subproblem dp[i][j] = LCS length of prefixes A[0..i-1] and B[0..j-1].",
    activeCodeLines: [1, 2],
    state: {
      rowLabels,
      colLabels,
      cells: flattenMatrix(dp),
      summaryText: `Comparing "${a}" and "${b}"`,
    },
    highlights: [
      ...Array.from({ length: m + 1 }, (_, r) => ({ id: `cell-${r}-0`, role: "dim" as const })),
      ...Array.from({ length: n + 1 }, (_, c) => ({ id: `cell-0-${c}`, role: "dim" as const })),
    ],
    variables: { strA: a, strB: b, m, n },
    metrics: { operations: 0, comparisons: 0, memoryUnits: (m + 1) * (n + 1) },
  });

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      comparisons++;
      ops++;
      const chA = a[i - 1];
      const chB = b[j - 1];
      const isMatch = chA === chB;
      const deps: MatrixDependencyArrow[] = [];

      if (isMatch) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
        deps.push({
          fromId: `cell-${i - 1}-${j - 1}`,
          toId: `cell-${i}-${j}`,
          label: "+1",
        });
      } else {
        const top = dp[i - 1][j];
        const left = dp[i][j - 1];
        dp[i][j] = Math.max(top, left);
        deps.push(
          { fromId: `cell-${i - 1}-${j}`, toId: `cell-${i}-${j}`, label: `top=${top}` },
          { fromId: `cell-${i}-${j - 1}`, toId: `cell-${i}-${j}`, label: `left=${left}` }
        );
      }

      const highlights: VisualHighlight[] = isMatch
        ? [
            { id: `cell-${i}-${j}`, role: "success", label: "+1" },
            { id: `cell-${i - 1}-${j - 1}`, role: "compare", label: "diag" },
          ]
        : [
            { id: `cell-${i}-${j}`, role: "active", label: "max" },
            { id: `cell-${i - 1}-${j}`, role: "compare", label: "top" },
            { id: `cell-${i}-${j - 1}`, role: "compare", label: "left" },
          ];

      steps.push({
        stepIndex: steps.length,
        title: isMatch
          ? `Match '${chA}' at (${i},${j}) -> ${dp[i][j]}`
          : `Mismatch '${chA}' vs '${chB}' at (${i},${j}) -> ${dp[i][j]}`,
        explanation: isMatch
          ? `A[${i - 1}] ('${chA}') === B[${j - 1}] ('${chB}'). Extend diagonal subproblem: 1 + dp[${i - 1}][${j - 1}] (${dp[i - 1][j - 1]}) = ${dp[i][j]}.`
          : `A[${i - 1}] ('${chA}') ≠ B[${j - 1}] ('${chB}'). Take max(top dp[${i - 1}][${j}] = ${dp[i - 1][j]}, left dp[${i}][${j - 1}] = ${dp[i][j - 1]}) = ${dp[i][j]}.`,
        intuitionNote: isMatch
          ? "Matching characters always extend the longest subsequence found before both characters."
          : "When characters differ, the best answer skips one of the two characters.",
        activeCodeLines: isMatch ? [5, 6] : [7, 8],
        state: {
          rowLabels,
          colLabels,
          cells: flattenMatrix(dp),
          dependencies: deps,
          summaryText: `dp[${i}][${j}] = ${dp[i][j]}`,
        },
        highlights,
        variables: {
          i,
          j,
          "A[i-1]": chA,
          "B[j-1]": chB,
          "dp[i][j]": dp[i][j],
        },
        metrics: { operations: ops, comparisons, memoryUnits: (m + 1) * (n + 1) },
      });
    }
  }

  // Backtrack one optimal LCS path
  let r = m;
  let c = n;
  const pathIds: string[] = [`cell-${r}-${c}`];
  const lcsChars: string[] = [];
  while (r > 0 && c > 0) {
    if (a[r - 1] === b[c - 1]) {
      lcsChars.unshift(a[r - 1]);
      r--;
      c--;
    } else if (dp[r - 1][c] >= dp[r][c - 1]) {
      r--;
    } else {
      c--;
    }
    pathIds.push(`cell-${r}-${c}`);
  }

  steps.push({
    stepIndex: steps.length,
    title: `Complete! LCS = "${lcsChars.join("")}" (length ${dp[m][n]})`,
    explanation: `Backtracking from dp[${m}][${n}] recovers an optimal subsequence "${lcsChars.join("")}" of length ${dp[m][n]}.`,
    activeCodeLines: [11],
    state: {
      rowLabels,
      colLabels,
      cells: flattenMatrix(dp),
      optimalPathIds: pathIds,
      summaryText: `LCS: "${lcsChars.join("")}" (Length ${dp[m][n]})`,
    },
    highlights: pathIds.map((id) => ({ id, role: "success" })),
    variables: { lcsLength: dp[m][n], subsequence: lcsChars.join("") || "∅" },
    metrics: { operations: ops, comparisons, memoryUnits: (m + 1) * (n + 1) },
  });

  return {
    id: "dp-lcs",
    label: "2D DP: Longest Common Subsequence",
    complexity: { time: "O(m · n)", space: "O(m · n)" },
    code: LCS_CODE,
    steps,
  };
}

export interface KnapsackItem {
  weight: number;
  value: number;
}

export function generateKnapsackTrace(
  items: KnapsackItem[],
  rawCap: number
): VisualTrace<MatrixGridState> {
  const safeItems =
    items.length > 0
      ? items.slice(0, 6)
      : [
          { weight: 1, value: 15 },
          { weight: 3, value: 20 },
          { weight: 4, value: 30 },
        ];
  const cap = Math.max(1, Math.min(rawCap, 8));
  const n = safeItems.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array(cap + 1).fill(0)
  );

  const rowLabels = [
    "∅",
    ...safeItems.map((it, idx) => `#${idx + 1}(w=${it.weight},v=${it.value})`),
  ];
  const colLabels = Array.from({ length: cap + 1 }, (_, w) => `w=${w}`);
  const steps: VisualStep<MatrixGridState>[] = [];
  let ops = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize 0/1 Knapsack Table",
    explanation: `Rows represent items considered; columns represent remaining capacity w = 0..${cap}.`,
    activeCodeLines: [1, 2],
    state: {
      rowLabels,
      colLabels,
      cells: flattenMatrix(dp),
      summaryText: `${n} items, max capacity = ${cap}`,
    },
    highlights: [],
    variables: { items: n, capacity: cap },
    metrics: { operations: 0, comparisons: 0, memoryUnits: (n + 1) * (cap + 1) },
  });

  for (let i = 1; i <= n; i++) {
    const { weight, value } = safeItems[i - 1];
    for (let w = 0; w <= cap; w++) {
      ops++;
      const skipVal = dp[i - 1][w];
      const canTake = weight <= w;
      const takeVal = canTake ? value + dp[i - 1][w - weight] : -1;
      const choseTake = canTake && takeVal > skipVal;
      dp[i][w] = choseTake ? takeVal : skipVal;

      const deps: MatrixDependencyArrow[] = [
        { fromId: `cell-${i - 1}-${w}`, toId: `cell-${i}-${w}`, label: `skip=${skipVal}` },
      ];
      const highlights: VisualHighlight[] = [
        { id: `cell-${i}-${w}`, role: choseTake ? "success" : "active", label: choseTake ? "take" : "skip" },
        { id: `cell-${i - 1}-${w}`, role: "compare", label: "skip" },
      ];

      if (canTake) {
        deps.push({
          fromId: `cell-${i - 1}-${w - weight}`,
          toId: `cell-${i}-${w}`,
          label: `+${value}`,
        });
        highlights.push({
          id: `cell-${i - 1}-${w - weight}`,
          role: "mutate",
          label: `w-${weight}`,
        });
      }

      steps.push({
        stepIndex: steps.length,
        title: `Item #${i} @ cap ${w}: ${choseTake ? "Take" : "Skip"} -> ${dp[i][w]}`,
        explanation: canTake
          ? `Skip gives ${skipVal}. Taking item #${i} (w=${weight}, v=${value}) gives ${value} + dp[${i - 1}][${w - weight}] = ${takeVal}. Best = ${dp[i][w]}.`
          : `Item #${i} weight (${weight}) exceeds capacity ${w}, so copy skip value dp[${i - 1}][${w}] = ${skipVal}.`,
        activeCodeLines: canTake ? [5, 6, 7] : [5],
        state: {
          rowLabels,
          colLabels,
          cells: flattenMatrix(dp),
          dependencies: deps,
          summaryText: `dp[${i}][${w}] = ${dp[i][w]}`,
        },
        highlights,
        variables: { i, w, itemW: weight, itemV: value, best: dp[i][w] },
        metrics: { operations: ops, comparisons: ops, memoryUnits: (n + 1) * (cap + 1) },
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    title: `Max Knapsack Value = ${dp[n][cap]}`,
    explanation: `Optimal value for capacity ${cap} is dp[${n}][${cap}] = ${dp[n][cap]}.`,
    activeCodeLines: [10],
    state: {
      rowLabels,
      colLabels,
      cells: flattenMatrix(dp),
      optimalPathIds: [`cell-${n}-${cap}`],
      summaryText: `Max Value: ${dp[n][cap]}`,
    },
    highlights: [{ id: `cell-${n}-${cap}`, role: "success", label: "OPT" }],
    variables: { maxValue: dp[n][cap] },
    metrics: { operations: ops, comparisons: ops, memoryUnits: (n + 1) * (cap + 1) },
  });

  return {
    id: "dp-knapsack",
    label: "2D DP: 0/1 Knapsack",
    complexity: { time: "O(n · W)", space: "O(n · W)" },
    code: KNAPSACK_CODE,
    steps,
  };
}
