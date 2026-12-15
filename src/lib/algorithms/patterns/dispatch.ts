import { generateSlidingWindowOptimalTrace } from "@/lib/algorithms/slidingWindow";
import { generateBinarySearchTrace } from "@/lib/algorithms/binarySearch";
import {
  GRAPH_PRESETS,
  generateBfsTrace,
} from "@/lib/algorithms/graphTraversal";
import {
  generateMinHeapTrace,
  generateUnionFindTrace,
} from "@/lib/algorithms/fundamentals/dataStructures";
import {
  generateCyclicSortTrace,
  generateFastSlowTrace,
  generateKadaneTrace,
  generateMergeIntervalsTrace,
  generateMonotonicStackTrace,
  generatePrefixSumTrace,
  generateTwoPointersTrace,
  generateTwoSumHashTrace,
} from "./arrayPatterns";
import {
  generateBacktrackingSubsetsTrace,
  generateBitXorTrace,
  generateDijkstraTrace,
  generateGreedyVsDpCoinTrace,
  generateHouseRobberTrace,
  generateKmpTrace,
  generateTopoSortTrace,
} from "./graphDpStringPatterns";
import type { RendererKind, VisualTrace } from "@/lib/viz/types";

function toNums(raw: string, fallback: number[]): number[] {
  const arr = raw
    .split(/[,\s]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return arr.length > 0 ? arr : fallback;
}

export interface DispatchedPatternTrace {
  renderer: RendererKind;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  primary: VisualTrace<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  comparison?: VisualTrace<any>;
  comparisonLabel?: string;
}

export function buildPatternTrace(
  slug: string,
  inputRaw: string,
  paramRaw: string
): DispatchedPatternTrace {
  switch (slug) {
    case "frequency-hashing":
      return {
        renderer: "array-pointer",
        primary: generateTwoSumHashTrace(
          toNums(inputRaw, [2, 7, 11, 15]),
          Number(paramRaw) || 9
        ),
      };
    case "two-pointers":
      return {
        renderer: "array-pointer",
        primary: generateTwoPointersTrace(
          toNums(inputRaw, [1, 3, 4, 6, 8, 11, 15]),
          Number(paramRaw) || 14
        ),
      };
    case "fast-slow-pointers":
      return {
        renderer: "linked-structure",
        primary: generateFastSlowTrace(
          inputRaw
            .split(/[,\s]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        ),
      };
    case "sliding-window":
      return {
        renderer: "array-pointer",
        primary: generateSlidingWindowOptimalTrace({
          nums: toNums(inputRaw, [2, 1, 5, 1, 3, 2, 4]),
          k: Number(paramRaw) || 3,
          mode: "fixed",
        }),
      };
    case "prefix-sum":
      return {
        renderer: "array-pointer",
        primary: generatePrefixSumTrace(
          toNums(inputRaw, [1, 2, 3, -2, 5]),
          Number(paramRaw) || 3
        ),
      };
    case "kadane":
      return {
        renderer: "array-pointer",
        primary: generateKadaneTrace(toNums(inputRaw, [-2, 1, -3, 4, -1, 2, 1, -5, 4])),
      };
    case "binary-search-answer":
      return {
        renderer: "array-pointer",
        primary: generateBinarySearchTrace(
          toNums(inputRaw, [3, 9, 14, 19, 23, 31, 45, 58, 72]),
          Number(paramRaw) || 31
        ),
      };
    case "cyclic-sort":
      return {
        renderer: "array-pointer",
        primary: generateCyclicSortTrace(toNums(inputRaw, [3, 1, 5, 4, 2])),
      };
    case "merge-intervals":
      return {
        renderer: "array-pointer",
        primary: generateMergeIntervalsTrace(inputRaw),
      };
    case "monotonic-stack":
      return {
        renderer: "array-pointer",
        primary: generateMonotonicStackTrace(toNums(inputRaw, [2, 1, 2, 4, 3, 5])),
      };
    case "top-k-heaps": {
      const nums = toNums(inputRaw, [3, 2, 1, 5, 6, 4]);
      return {
        renderer: "tree-graph",
        primary: generateMinHeapTrace(nums.slice(0, 4), [
          ...nums.slice(4).map((v) => ({ type: "insert" as const, value: v })),
          { type: "pop" },
        ]),
      };
    }
    case "tree-bfs-dfs": {
      const tree = GRAPH_PRESETS[1];
      return {
        renderer: "tree-graph",
        primary: generateBfsTrace(tree.nodes, tree.edges, inputRaw.trim() || "1"),
      };
    }
    case "graph-bfs-dfs": {
      const metro = GRAPH_PRESETS[0];
      return {
        renderer: "tree-graph",
        primary: generateBfsTrace(metro.nodes, metro.edges, "A", "F"),
      };
    }
    case "topological-sort":
      return {
        renderer: "tree-graph",
        primary: generateTopoSortTrace(),
      };
    case "union-find": {
      const pairs = inputRaw
        .split(",")
        .map((p) => {
          const [a, b] = p.split("-").map((n) => Number(n.trim()));
          return Number.isFinite(a) && Number.isFinite(b)
            ? ([a, b] as [number, number])
            : null;
        })
        .filter((x): x is [number, number] => x !== null);
      return {
        renderer: "tree-graph",
        primary: generateUnionFindTrace(
          5,
          pairs.length > 0 ? pairs : [[0, 1], [1, 2], [3, 4], [2, 4], [0, 4]]
        ),
      };
    }
    case "shortest-path-mst":
      return {
        renderer: "tree-graph",
        primary: generateDijkstraTrace(inputRaw.trim().toUpperCase() || "A"),
      };
    case "backtracking":
      return {
        renderer: "tree-graph",
        primary: generateBacktrackingSubsetsTrace(
          inputRaw
            .split(/[,\s]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        ),
      };
    case "greedy-vs-dp": {
      const res = generateGreedyVsDpCoinTrace(
        toNums(inputRaw, [1, 3, 4]),
        Number(paramRaw) || 6
      );
      return {
        renderer: "array-pointer",
        primary: res.optimal,
        comparison: res.greedy,
        comparisonLabel: "Compare Greedy Trap",
      };
    }
    case "dp-1d-2d":
      return {
        renderer: "array-pointer",
        primary: generateHouseRobberTrace(toNums(inputRaw, [2, 7, 9, 3, 1, 5])),
      };
    case "bit-manipulation":
      return {
        renderer: "array-pointer",
        primary: generateBitXorTrace(toNums(inputRaw, [4, 1, 2, 1, 2])),
      };
    case "kmp-string-matching":
    default:
      return {
        renderer: "array-pointer",
        primary: generateKmpTrace(inputRaw, paramRaw || "ABABCABAB"),
      };
  }
}
