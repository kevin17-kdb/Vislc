import type { LeetCodeProblem } from "./types";
import type { DispatchedPatternTrace } from "@/lib/algorithms/patterns/dispatch";
import { buildPatternTrace } from "@/lib/algorithms/patterns/dispatch";
import { generateLcsTrace } from "@/lib/algorithms/dp2d";
import {
  generateBinarySearchTrace,
  generateLinearSearchTrace,
} from "@/lib/algorithms/binarySearch";
import { generateSlidingWindowOptimalTrace } from "@/lib/algorithms/slidingWindow";
import {
  generateKadaneTrace,
  generateMonotonicStackTrace,
  generateReverseLinkedListTrace,
} from "@/lib/algorithms/patterns/arrayPatterns";
import { generateGreedyVsDpCoinTrace, generateHouseRobberTrace } from "@/lib/algorithms/patterns/graphDpStringPatterns";
import {
  generateTwoSumReferenceTrace,
  type TwoSumStepState,
} from "@/lib/algorithms/twoSumReference";
import {
  generateContainerWaterTrace,
  generateTrappingRainWaterTrace,
  type WaterElevationStepState,
} from "@/lib/algorithms/waterProblems";
import {
  generateMergeIntervalsTimelineTrace,
  generateStockProfitTrace,
  type IntervalTimelineStepState,
  type StockChartStepState,
} from "@/lib/algorithms/stockAndIntervals";
import {
  generateLongestSubstringTrace,
  generateValidParenthesesTrace,
  type CharWindowStepState,
  type StackBracketStepState,
} from "@/lib/algorithms/stackAndSubstring";
import {
  generateIslandsGridTrace,
  generateRottingOrangesTrace,
  type GridSimulationStepState,
} from "@/lib/algorithms/gridSimulations";
import {
  generateClimbStairsTrace,
  generateInvertTreeTrace,
  generateThreeSumTrace,
} from "@/lib/algorithms/problemSpecificTraces";
import {
  generateLargestRectangleTrace,
  generateLruCacheTrace,
  type HistogramStepState,
  type LruCacheStepState,
} from "@/lib/algorithms/batch3AdvancedScenes";
import {
  generateMergeSortedListsTrace,
  generateRotateMatrixTrace,
  type MatrixRotateStepState,
  type MergeListsStepState,
} from "@/lib/algorithms/batch3LinkedAndMatrix";
import {
  generateAddTwoNumbersTrace,
  generateGenerateParenthesesTrace,
  generateRemoveDuplicatesSortedTrace,
  generateSearchRangeTrace,
  generateSearchRotatedTrace,
} from "@/lib/algorithms/batch3ArrayAndTreeTraces";
import {
  generateCommonPrefixTrace,
  generateLongestPalindromeTrace,
  generateMinStackTrace,
  generateRemoveNthNodeTrace,
  generateReverseIntegerTrace,
  generateSpiralMatrixTrace,
  generateTrieBuildTrace,
  type CommonPrefixStepState,
  type MinStackStepState,
  type PalindromeExpandStepState,
  type ReverseIntegerStepState,
  type SpiralMatrixStepState,
} from "@/lib/algorithms/batch4TracesA";
import {
  generateBacktrackingComboOrPermuteTrace,
  generateDedicatedSqlTrace,
  generateJumpGameTrace,
  generateLinkedCycleFloydTrace,
  generateLisTailsTrace,
  generateMinWindowSubstringTrace,
  generateSlidingWindowMaxDequeTrace,
  generateSudokuGridTrace,
  generateTopKFrequentTrace,
} from "@/lib/algorithms/batch4TracesB";
import type {
  ArrayPointerState,
  MatrixGridState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export type DedicatedRendererKind =
  | "two-sum"
  | "water-elevation"
  | "stock-chart"
  | "interval-timeline"
  | "valid-parentheses"
  | "longest-substring"
  | "grid-flood"
  | "histogram"
  | "lru-cache"
  | "merge-lists"
  | "rotate-matrix"
  | "palindrome-expand"
  | "reverse-integer"
  | "common-prefix"
  | "spiral-matrix"
  | "min-stack";

export interface ProblemDispatchResult extends DispatchedPatternTrace {
  customKind?: DedicatedRendererKind;
  isDedicatedTrace: boolean;
  twoSumTrace?: VisualTrace<TwoSumStepState>;
  waterTrace?: VisualTrace<WaterElevationStepState>;
  stockTrace?: VisualTrace<StockChartStepState>;
  intervalTrace?: VisualTrace<IntervalTimelineStepState>;
  stackTrace?: VisualTrace<StackBracketStepState>;
  substringTrace?: VisualTrace<CharWindowStepState>;
  gridTrace?: VisualTrace<GridSimulationStepState>;
  histogramTrace?: VisualTrace<HistogramStepState>;
  lruTrace?: VisualTrace<LruCacheStepState>;
  mergeListsTrace?: VisualTrace<MergeListsStepState>;
  rotateMatrixTrace?: VisualTrace<MatrixRotateStepState>;
  palindromeTrace?: VisualTrace<PalindromeExpandStepState>;
  reverseIntTrace?: VisualTrace<ReverseIntegerStepState>;
  commonPrefixTrace?: VisualTrace<CommonPrefixStepState>;
  spiralTrace?: VisualTrace<SpiralMatrixStepState>;
  minStackTrace?: VisualTrace<MinStackStepState>;
}

function parseNums(raw: string, fallback: number[]): number[] {
  const arr = raw
    .split(/[,\s]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return arr.length > 0 ? arr : fallback;
}

function buildTwoSumBruteTrace(nums: number[], target: number): VisualTrace<ArrayPointerState> {
  const safe = nums.slice(0, 8);
  const elements = safe.map((value, index) => ({ id: `el-${index}`, value, index }));
  const steps: VisualStep<ArrayPointerState>[] = [];
  let ops = 0;

  for (let i = 0; i < safe.length; i++) {
    for (let j = i + 1; j < safe.length; j++) {
      ops++;
      const sum = safe[i] + safe[j];
      const match = sum === target;
      steps.push({
        stepIndex: steps.length,
        title: match ? `Brute Match [${i}, ${j}]` : `Check (${i}, ${j}): ${safe[i]}+${safe[j]}=${sum}`,
        explanation: match
          ? `Found after ${ops} pair checks (O(n²)).`
          : `${sum} ≠ ${target}. Keep checking remaining pairs.`,
        activeCodeLines: [2, 3],
        state: { elements, auxLabel: `Pair (${i}, ${j}) | ops=${ops}` },
        highlights: [
          { id: `el-${i}`, role: match ? "success" : "active", label: "i" },
          { id: `el-${j}`, role: match ? "success" : "compare", label: "j" },
        ],
        variables: { i, j, sum, target, ops },
        metrics: { operations: ops, comparisons: ops },
      });
      if (match) {
        return {
          id: "two-sum-brute",
          label: "Brute Force Nested Loop O(n²)",
          complexity: { time: "O(n²)", space: "O(1)" },
          code: [
            "for (let i = 0; i < nums.length; i++)",
            "  for (let j = i + 1; j < nums.length; j++)",
            "    if (nums[i] + nums[j] === target) return [i, j];",
          ],
          steps,
        };
      }
    }
  }

  return {
    id: "two-sum-brute",
    label: "Brute Force Nested Loop O(n²)",
    complexity: { time: "O(n²)", space: "O(1)" },
    code: [
      "for (let i = 0; i < nums.length; i++)",
      "  for (let j = i + 1; j < nums.length; j++)",
      "    if (nums[i] + nums[j] === target) return [i, j];",
    ],
    steps:
      steps.length > 0
        ? steps
        : [
            {
              stepIndex: 0,
              title: "No Pair Found",
              explanation: "Checked all pairs.",
              activeCodeLines: [1],
              state: { elements },
              highlights: [],
              variables: { target },
              metrics: { operations: 0 },
            },
          ],
  };
}

function buildSqlRowTrace(problem: LeetCodeProblem): VisualTrace<MatrixGridState> {
  const isLeftJoin = problem.slug === "combine-two-tables";
  const isWindow = problem.slug === "department-highest-salary";

  const steps: VisualStep<MatrixGridState>[] = isLeftJoin
    ? [
        {
          stepIndex: 0,
          title: "Scan Left Table (Person)",
          explanation: "Start with all rows from Person (id 1 Allen, id 2 Bob).",
          activeCodeLines: [1, 2],
          state: {
            rowLabels: ["Row 1", "Row 2"],
            colLabels: ["personId", "name", "city", "state"],
            cells: [
              { id: "c00", row: 0, col: 0, value: 1 },
              { id: "c01", row: 0, col: 1, value: "Allen" },
              { id: "c02", row: 0, col: 2, value: "?" },
              { id: "c03", row: 0, col: 3, value: "?" },
              { id: "c10", row: 1, col: 0, value: 2 },
              { id: "c11", row: 1, col: 1, value: "Bob" },
              { id: "c12", row: 1, col: 2, value: "?" },
              { id: "c13", row: 1, col: 3, value: "?" },
            ],
            summaryText: "FROM Person p",
          },
          highlights: [
            { id: "c00", role: "active" },
            { id: "c10", role: "active" },
          ],
          variables: { table: "Person", rows: 2 },
          metrics: { operations: 1 },
        },
        {
          stepIndex: 1,
          title: "LEFT JOIN Address (Preserve NULLs)",
          explanation: "Person 2 matches NYC; Person 1 has no Address row so LEFT JOIN emits NULL instead of dropping Allen.",
          activeCodeLines: [3, 4],
          state: {
            rowLabels: ["Row 1 (NULL)", "Row 2 (Matched)"],
            colLabels: ["personId", "name", "city", "state"],
            cells: [
              { id: "c00", row: 0, col: 0, value: 1 },
              { id: "c01", row: 0, col: 1, value: "Allen" },
              { id: "c02", row: 0, col: 2, value: "NULL" },
              { id: "c03", row: 0, col: 3, value: "NULL" },
              { id: "c10", row: 1, col: 0, value: 2 },
              { id: "c11", row: 1, col: 1, value: "Bob" },
              { id: "c12", row: 1, col: 2, value: "NYC" },
              { id: "c13", row: 1, col: 3, value: "NY" },
            ],
            summaryText: "LEFT JOIN preserves unmatched left rows",
          },
          highlights: [
            { id: "c02", role: "mutate", label: "NULL" },
            { id: "c03", role: "mutate", label: "NULL" },
            { id: "c12", role: "success", label: "match" },
            { id: "c13", role: "success", label: "match" },
          ],
          variables: { matched: 1, nullFilled: 1 },
          metrics: { operations: 2 },
        },
      ]
    : [
        {
          stepIndex: 0,
          title: isWindow ? "Partition & Rank Salaries" : "Sort Distinct Salaries DESC",
          explanation: problem.intuition,
          activeCodeLines: [1, 2],
          state: {
            rowLabels: ["Emp 1", "Emp 2", "Emp 3"],
            colLabels: ["Name", "Salary", "Rank"],
            cells: [
              { id: "r00", row: 0, col: 0, value: "Max" },
              { id: "r01", row: 0, col: 1, value: 90000 },
              { id: "r02", row: 0, col: 2, value: 1 },
              { id: "r10", row: 1, col: 0, value: "Jim" },
              { id: "r11", row: 1, col: 1, value: 90000 },
              { id: "r12", row: 1, col: 2, value: 1 },
              { id: "r20", row: 2, col: 0, value: "Joe" },
              { id: "r21", row: 2, col: 1, value: 70000 },
              { id: "r22", row: 2, col: 2, value: 2 },
            ],
            summaryText: isWindow ? "DENSE_RANK() keeps tied #1 rows" : "Rank #2 isolated cleanly",
          },
          highlights: [
            { id: "r02", role: isWindow ? "success" : "dim", label: "rnk=1" },
            { id: "r12", role: isWindow ? "success" : "dim", label: "rnk=1" },
            { id: "r22", role: isWindow ? "dim" : "success", label: "rnk=2" },
          ],
          variables: { sqlOperator: isWindow ? "DENSE_RANK()" : "DISTINCT + OFFSET" },
          metrics: { operations: 1 },
        },
      ];

  return {
    id: `sql-${problem.slug}`,
    label: "SQL Row Transformation Preview",
    complexity: problem.complexity,
    code: (problem.solutions.sql ?? "-- SQL query").split("\n"),
    steps,
  };
}

export function buildProblemTrace(
  problem: LeetCodeProblem,
  inputRaw: string,
  paramRaw: string,
  customGrid?: number[][]
): ProblemDispatchResult {
  if (problem.category === "SQL") {
    if (
      problem.slug === "second-highest-salary" ||
      problem.slug === "rank-scores" ||
      problem.slug === "rising-temperature"
    ) {
      return {
        renderer: "matrix-grid",
        isDedicatedTrace: true,
        primary: generateDedicatedSqlTrace(
          problem.slug,
          problem.solutions.sql ?? "-- SQL query"
        ),
      };
    }
    return {
      renderer: "matrix-grid",
      isDedicatedTrace:
        problem.slug === "combine-two-tables" ||
        problem.slug === "department-highest-salary",
      primary: buildSqlRowTrace(problem),
    };
  }

  switch (problem.slug) {
    case "two-sum": {
      const nums = parseNums(inputRaw, [2, 7, 11, 15]);
      const targetNum = Number(paramRaw);
      const target = Number.isFinite(targetNum) ? targetNum : 9;
      const refTrace = generateTwoSumReferenceTrace(nums, target);
      return {
        renderer: "array-pointer",
        customKind: "two-sum",
        isDedicatedTrace: true,
        primary: refTrace,
        twoSumTrace: refTrace,
        comparison: buildTwoSumBruteTrace(nums, target),
        comparisonLabel: "Compare Brute Force",
      };
    }

    case "container-with-most-water": {
      const trace = generateContainerWaterTrace(
        parseNums(inputRaw, [1, 8, 6, 2, 5, 4, 8, 3, 7])
      );
      return {
        renderer: "array-pointer",
        customKind: "water-elevation",
        isDedicatedTrace: true,
        primary: trace,
        waterTrace: trace,
      };
    }

    case "trapping-rain-water": {
      const trace = generateTrappingRainWaterTrace(
        parseNums(inputRaw, [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])
      );
      return {
        renderer: "array-pointer",
        customKind: "water-elevation",
        isDedicatedTrace: true,
        primary: trace,
        waterTrace: trace,
      };
    }

    case "best-time-to-buy-and-sell-stock": {
      const trace = generateStockProfitTrace(
        parseNums(inputRaw, [7, 1, 5, 3, 6, 4])
      );
      return {
        renderer: "array-pointer",
        customKind: "stock-chart",
        isDedicatedTrace: true,
        primary: trace,
        stockTrace: trace,
      };
    }

    case "merge-intervals": {
      const trace = generateMergeIntervalsTimelineTrace(
        inputRaw || "8-10, 1-3, 2-6, 15-18"
      );
      return {
        renderer: "array-pointer",
        customKind: "interval-timeline",
        isDedicatedTrace: true,
        primary: trace,
        intervalTrace: trace,
      };
    }

    case "valid-parentheses": {
      const trace = generateValidParenthesesTrace(inputRaw || "([{}])");
      return {
        renderer: "linked-structure",
        customKind: "valid-parentheses",
        isDedicatedTrace: true,
        primary: trace,
        stackTrace: trace,
      };
    }

    case "longest-substring-without-repeating-characters": {
      const trace = generateLongestSubstringTrace(inputRaw || "abcabcbb");
      return {
        renderer: "array-pointer",
        customKind: "longest-substring",
        isDedicatedTrace: true,
        primary: trace,
        substringTrace: trace,
      };
    }

    case "number-of-islands": {
      const trace = generateIslandsGridTrace(customGrid);
      return {
        renderer: "matrix-grid",
        customKind: "grid-flood",
        isDedicatedTrace: true,
        primary: trace,
        gridTrace: trace,
      };
    }

    case "rotting-oranges": {
      const trace = generateRottingOrangesTrace(customGrid);
      return {
        renderer: "matrix-grid",
        customKind: "grid-flood",
        isDedicatedTrace: true,
        primary: trace,
        gridTrace: trace,
      };
    }

    case "3sum":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateThreeSumTrace(parseNums(inputRaw, [-1, 0, 1, 2, -1, -4])),
      };

    case "maximum-subarray":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateKadaneTrace(parseNums(inputRaw, [-2, 1, -3, 4, -1, 2, 1, -5, 4])),
      };

    case "daily-temperatures":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateMonotonicStackTrace(
          parseNums(inputRaw, [73, 74, 75, 71, 69, 72, 76, 73])
        ),
      };

    case "climbing-stairs":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateClimbStairsTrace(Number(inputRaw) || 5),
      };

    case "coin-change": {
      const targetNum = Number(paramRaw);
      const res = generateGreedyVsDpCoinTrace(
        parseNums(inputRaw, [1, 3, 4]),
        Number.isFinite(targetNum) ? targetNum : 6
      );
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: res.optimal,
        comparison: res.greedy,
        comparisonLabel: "Compare Greedy Trap",
      };
    }

    case "invert-binary-tree":
      return {
        renderer: "tree-graph",
        isDedicatedTrace: true,
        primary: generateInvertTreeTrace(),
      };

    case "reverse-linked-list": {
      const vals = inputRaw
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      return {
        renderer: "linked-structure",
        isDedicatedTrace: true,
        primary: generateReverseLinkedListTrace(vals),
      };
    }

    case "longest-common-subsequence":
      return {
        renderer: "matrix-grid",
        isDedicatedTrace: true,
        primary: generateLcsTrace(inputRaw || "ABCBD", paramRaw || "BDCAB"),
      };

    case "binary-search": {
      const nums = parseNums(inputRaw, [-1, 0, 3, 5, 9, 12]);
      const targetNum = Number(paramRaw);
      const target = Number.isFinite(targetNum) ? targetNum : 9;
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateBinarySearchTrace(nums, target),
        comparison: generateLinearSearchTrace(nums, target),
        comparisonLabel: "Compare Linear Scan",
      };
    }

    case "minimum-size-subarray-sum": {
      const nums = parseNums(inputRaw, [2, 3, 1, 2, 4, 3]);
      const targetNum = Number(paramRaw);
      const target = Number.isFinite(targetNum) ? targetNum : 7;
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateSlidingWindowOptimalTrace({
          nums,
          k: 2,
          mode: "variable",
          target,
        }),
      };
    }

    case "largest-rectangle-in-histogram": {
      const trace = generateLargestRectangleTrace(
        parseNums(inputRaw, [2, 1, 5, 6, 2, 3])
      );
      return {
        renderer: "array-pointer",
        customKind: "histogram",
        isDedicatedTrace: true,
        primary: trace,
        histogramTrace: trace,
      };
    }

    case "lru-cache": {
      const cap = Number(paramRaw) || Number(inputRaw) || 2;
      const trace = generateLruCacheTrace(cap);
      return {
        renderer: "linked-structure",
        customKind: "lru-cache",
        isDedicatedTrace: true,
        primary: trace,
        lruTrace: trace,
      };
    }

    case "merge-two-sorted-lists": {
      const trace = generateMergeSortedListsTrace(
        parseNums(inputRaw, [1, 2, 4]),
        parseNums(paramRaw, [1, 3, 4])
      );
      return {
        renderer: "linked-structure",
        customKind: "merge-lists",
        isDedicatedTrace: true,
        primary: trace,
        mergeListsTrace: trace,
      };
    }

    case "rotate-image": {
      const trace = generateRotateMatrixTrace();
      return {
        renderer: "matrix-grid",
        customKind: "rotate-matrix",
        isDedicatedTrace: true,
        primary: trace,
        rotateMatrixTrace: trace,
      };
    }

    case "add-two-numbers":
      return {
        renderer: "linked-structure",
        isDedicatedTrace: true,
        primary: generateAddTwoNumbersTrace(
          parseNums(inputRaw, [2, 4, 3]),
          parseNums(paramRaw, [5, 6, 4])
        ),
      };

    case "generate-parentheses":
      return {
        renderer: "tree-graph",
        isDedicatedTrace: true,
        primary: generateGenerateParenthesesTrace(),
      };

    case "remove-duplicates-from-sorted-array":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateRemoveDuplicatesSortedTrace(
          parseNums(inputRaw, [0, 0, 1, 1, 1, 2, 2, 3])
        ),
      };

    case "search-in-rotated-sorted-array":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateSearchRotatedTrace(
          parseNums(inputRaw, [4, 5, 6, 7, 0, 1, 2]),
          Number.isFinite(Number(paramRaw)) ? Number(paramRaw) : 0
        ),
      };

    case "find-first-and-last-position":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateSearchRangeTrace(
          parseNums(inputRaw, [5, 7, 7, 8, 8, 10]),
          Number.isFinite(Number(paramRaw)) ? Number(paramRaw) : 8
        ),
      };

    case "house-robber":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateHouseRobberTrace(
          parseNums(inputRaw, [2, 7, 9, 3, 1, 5])
        ),
      };

    case "longest-palindromic-substring": {
      const trace = generateLongestPalindromeTrace(inputRaw || "babad");
      return {
        renderer: "array-pointer",
        customKind: "palindrome-expand",
        isDedicatedTrace: true,
        primary: trace,
        palindromeTrace: trace,
      };
    }

    case "reverse-integer": {
      const trace = generateReverseIntegerTrace(Number(inputRaw) || 1234);
      return {
        renderer: "array-pointer",
        customKind: "reverse-integer",
        isDedicatedTrace: true,
        primary: trace,
        reverseIntTrace: trace,
      };
    }

    case "longest-common-prefix": {
      const trace = generateCommonPrefixTrace(
        inputRaw || "flower, flow, flight"
      );
      return {
        renderer: "array-pointer",
        customKind: "common-prefix",
        isDedicatedTrace: true,
        primary: trace,
        commonPrefixTrace: trace,
      };
    }

    case "remove-nth-node-from-end-of-list": {
      const vals = inputRaw
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      return {
        renderer: "linked-structure",
        isDedicatedTrace: true,
        primary: generateRemoveNthNodeTrace(vals, Number(paramRaw) || 2),
      };
    }

    case "spiral-matrix": {
      const trace = generateSpiralMatrixTrace();
      return {
        renderer: "matrix-grid",
        customKind: "spiral-matrix",
        isDedicatedTrace: true,
        primary: trace,
        spiralTrace: trace,
      };
    }

    case "min-stack": {
      const trace = generateMinStackTrace(
        parseNums(inputRaw, [-2, 0, -3, 4])
      );
      return {
        renderer: "linked-structure",
        customKind: "min-stack",
        isDedicatedTrace: true,
        primary: trace,
        minStackTrace: trace,
      };
    }

    case "implement-trie-prefix-tree":
      return {
        renderer: "tree-graph",
        isDedicatedTrace: true,
        primary: generateTrieBuildTrace(inputRaw || "app, apple, bat"),
      };

    case "letter-combinations-of-a-phone-number":
      return {
        renderer: "tree-graph",
        isDedicatedTrace: true,
        primary: generateBacktrackingComboOrPermuteTrace("phone"),
      };

    case "combination-sum":
      return {
        renderer: "tree-graph",
        isDedicatedTrace: true,
        primary: generateBacktrackingComboOrPermuteTrace("combo"),
      };

    case "permutations":
      return {
        renderer: "tree-graph",
        isDedicatedTrace: true,
        primary: generateBacktrackingComboOrPermuteTrace("permute"),
      };

    case "valid-sudoku":
      return {
        renderer: "matrix-grid",
        isDedicatedTrace: true,
        primary: generateSudokuGridTrace(),
      };

    case "jump-game":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateJumpGameTrace(parseNums(inputRaw, [2, 3, 1, 1, 4])),
      };

    case "minimum-window-substring": {
      const trace = generateMinWindowSubstringTrace(
        inputRaw || "ADOBECODEBANC",
        paramRaw || "ABC"
      );
      return {
        renderer: "array-pointer",
        customKind: "longest-substring",
        isDedicatedTrace: true,
        primary: trace,
        substringTrace: trace,
      };
    }

    case "linked-list-cycle":
      return {
        renderer: "linked-structure",
        isDedicatedTrace: true,
        primary: generateLinkedCycleFloydTrace(),
      };

    case "sliding-window-maximum":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateSlidingWindowMaxDequeTrace(
          parseNums(inputRaw, [1, 3, -1, -3, 5, 3, 6, 7]),
          Number(paramRaw) || 3
        ),
      };

    case "longest-increasing-subsequence":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateLisTailsTrace(
          parseNums(inputRaw, [10, 9, 2, 5, 3, 7, 101, 18])
        ),
      };

    case "top-k-frequent-elements":
      return {
        renderer: "array-pointer",
        isDedicatedTrace: true,
        primary: generateTopKFrequentTrace(
          parseNums(inputRaw, [1, 1, 1, 2, 2, 3]),
          Number(paramRaw) || 2
        ),
      };

    default:
      return {
        ...buildPatternTrace(problem.patternSlug, inputRaw, paramRaw),
        isDedicatedTrace: false,
      };
  }
}
