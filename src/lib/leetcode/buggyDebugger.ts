import type {
  ArrayPointerState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";
import { generateBinarySearchTrace } from "@/lib/algorithms/binarySearch";
import { generateSlidingWindowOptimalTrace } from "@/lib/algorithms/slidingWindow";
import { generateKadaneTrace, generateTwoSumHashTrace } from "@/lib/algorithms/patterns/arrayPatterns";

export interface BuggyScenario {
  id: string;
  title: string;
  bugSummary: string;
  fixSummary: string;
  fixedTrace: VisualTrace<ArrayPointerState>;
  buggyTrace: VisualTrace<ArrayPointerState>;
}

function makeEls(nums: number[]) {
  return nums.map((value, index) => ({ id: `el-${index}`, value, index }));
}

function buildBuggyBinarySearchTrace(
  nums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const elements = makeEls(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];
  let l = 0;
  let r = nums.length - 1;
  let guard = 0;

  while (l < r && guard < 8) {
    guard++;
    const mid = Math.floor((l + r) / 2); // floor biases left!
    const stuck = l === mid && nums[mid] < target;
    steps.push({
      stepIndex: steps.length,
      title: stuck
        ? `BUG: Infinite Loop Stuck at L=${l}, mid=${mid}, R=${r}`
        : `Compare mid=${mid} (${nums[mid]}) vs ${target}`,
      explanation: stuck
        ? `nums[${mid}]=${nums[mid]} < ${target}, so buggy code executes left = mid (${mid}). Since mid floored to ${l}, L never changes -> INFINITE LOOP!`
        : `${nums[mid]} < ${target}, setting left = mid (${mid}) instead of mid + 1.`,
      activeCodeLines: stuck ? [4] : [3, 4],
      state: {
        elements,
        windowRange: [l, r],
        auxLabel: stuck ? `INFINITE LOOP AT [${l}..${r}]` : `L=${l}, mid=${mid}, R=${r}`,
      },
      highlights: [
        { id: `el-${l}`, role: stuck ? "error" : "active", label: stuck ? "STUCK L=mid" : "L" },
        { id: `el-${r}`, role: "compare", label: "R" },
      ],
      variables: { L: l, mid, R: r, iterations: guard, stuck },
      metrics: { comparisons: guard },
    });
    if (nums[mid] === target) break;
    if (nums[mid] < target) l = mid; // THE BUG!
    else r = mid - 1;
  }

  return {
    id: "buggy-binary-search",
    label: "Buggy Binary Search (left = mid)",
    complexity: { time: "Infinite Loop!", space: "O(1)" },
    code: [
      "while (left < right) {",
      "  const mid = Math.floor((left + right) / 2);",
      "  if (nums[mid] < target)",
      "    left = mid; // BUG: stalls when right = left + 1!",
      "  else right = mid;",
      "}",
    ],
    steps,
  };
}

function buildBuggySlidingIfTrace(
  nums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const elements = makeEls(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];
  let l = 0;
  let sum = 0;
  let best = Infinity;

  for (let r = 0; r < nums.length; r++) {
    sum += nums[r];
    if (sum >= target) {
      // BUG: 'if' shrinks only once instead of 'while'
      best = Math.min(best, r - l + 1);
      const excess = sum - nums[l] >= target;
      steps.push({
        stepIndex: steps.length,
        title: excess
          ? `BUG: Shrunk Once Only -> Missed Shorter Window!`
          : `Shrink Once (sum=${sum} ≥ ${target})`,
        explanation: excess
          ? `Used 'if' instead of 'while'! After dropping nums[${l}]=${nums[l]}, remaining sum ${sum - nums[l]} STILL ≥ ${target}, so we missed an even shorter window!`
          : `Dropped nums[${l}] (${nums[l]}), minLen = ${best}.`,
        activeCodeLines: [4, 5],
        state: {
          elements,
          windowRange: [l, r],
          auxLabel: `bestLen=${best} | sum after 1 drop=${sum - nums[l]}`,
        },
        highlights: [
          { id: `el-${l}`, role: excess ? "error" : "mutate", label: "only 1 drop" },
          { id: `el-${r}`, role: "active", label: "R" },
        ],
        variables: { L: l, R: r, sum, bestLen: best },
        metrics: { operations: r + 1 },
      });
      sum -= nums[l++];
    } else {
      steps.push({
        stepIndex: steps.length,
        title: `Expand R=${r} (sum=${sum} < ${target})`,
        explanation: `Sum ${sum} is below ${target}; keep expanding.`,
        activeCodeLines: [3],
        state: { elements, windowRange: [l, r], auxLabel: `sum=${sum}` },
        highlights: [{ id: `el-${r}`, role: "active", label: "R" }],
        variables: { L: l, R: r, sum, bestLen: best === Infinity ? "∞" : best },
        metrics: { operations: r + 1 },
      });
    }
  }

  return {
    id: "buggy-sliding-if",
    label: "Buggy Window ('if' instead of 'while')",
    complexity: { time: "Wrong Answer", space: "O(1)" },
    code: [
      "for (let r = 0; r < nums.length; r++) {",
      "  sum += nums[r];",
      "  if (sum >= target) { // BUG: should be while!",
      "    best = Math.min(best, r - l + 1);",
      "    sum -= nums[l++];",
      "  }",
      "}",
    ],
    steps,
  };
}

function buildBuggyKadaneZeroTrace(nums: number[]): VisualTrace<ArrayPointerState> {
  const elements = makeEls(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];
  let curr = 0;
  let best = 0; // BUG on all-negative inputs!

  nums.forEach((x, i) => {
    curr = Math.max(0, curr + x);
    best = Math.max(best, curr);
    steps.push({
      stepIndex: i,
      title: `i=${i}: curr=${curr}, best=${best}`,
      explanation: `Because best started at 0 and curr resets to 0 on negatives, all-negative array incorrectly reports max sum = 0 instead of -2!`,
      activeCodeLines: [1, 3],
      state: { elements, auxLabel: `BUGGY best = ${best} (Expected: -2)` },
      highlights: [{ id: `el-${i}`, role: "error", label: `best=0` }],
      variables: { i, val: x, curr, best },
      metrics: { operations: i + 1 },
    });
  });

  return {
    id: "buggy-kadane-zero",
    label: "Buggy Kadane (best = 0)",
    complexity: { time: "Wrong on Negatives", space: "O(1)" },
    code: [
      "let curr = 0, best = 0; // BUG on all-negative arrays!",
      "for (const x of nums) {",
      "  curr = Math.max(0, curr + x);",
      "  best = Math.max(best, curr);",
      "}",
    ],
    steps,
  };
}

function buildBuggyTwoSumSelfReuse(
  nums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const elements = makeEls(nums);
  const steps: VisualStep<ArrayPointerState>[] = [
    {
      stepIndex: 0,
      title: "BUG: Pre-loaded All Indices into Map",
      explanation: `Pre-loading map={3:0, 2:1, 4:2} allows index 0 (value 3) to match itself because target - 3 = 3!`,
      activeCodeLines: [1, 2],
      state: { elements, auxLabel: `map = {3:0, 2:1, 4:2}` },
      highlights: [],
      variables: { target },
      metrics: { operations: 0 },
    },
    {
      stepIndex: 1,
      title: "BUG: Returned [0, 0] (Reused Same Index!)",
      explanation: `At i=0, need = 6 - 3 = 3. Forgot 'map.get(need) !== i', so it returned [0, 0] instead of [1, 2]!`,
      activeCodeLines: [4],
      state: { elements, auxLabel: `BUGGY RETURN: [0, 0]` },
      highlights: [{ id: "el-0", role: "error", label: "SELF-MATCH!" }],
      variables: { i: 0, need: 3, returned: "[0, 0]" },
      metrics: { operations: 1 },
    },
  ];

  return {
    id: "buggy-two-sum",
    label: "Buggy Two Sum (Self-Pairing)",
    complexity: { time: "Invalid Index Pair", space: "O(n)" },
    code: [
      "const map = new Map(nums.map((v, i) => [v, i]));",
      "for (let i = 0; i < nums.length; i++) {",
      "  const need = target - nums[i];",
      "  if (map.has(need)) return [i, map.get(need)]; // BUG: missing !== i!",
      "}",
    ],
    steps,
  };
}

export function getBuggyScenarios(): BuggyScenario[] {
  const bsNums = [2, 5, 9, 14];
  const swNums = [1, 1, 1, 10, 2];
  const negNums = [-5, -2, -8, -4];
  const tsNums = [3, 2, 4];

  return [
    {
      id: "binary-search-loop",
      title: "Bug #1: Binary Search Infinite Loop (left = mid)",
      bugSummary: "Setting `left = mid` with `Math.floor((l+r)/2)` stalls forever when `r = l + 1`.",
      fixSummary: "Use `left = mid + 1` and `right = mid - 1` under `while (left <= right)`.",
      buggyTrace: buildBuggyBinarySearchTrace(bsNums, 14),
      fixedTrace: generateBinarySearchTrace(bsNums, 14),
    },
    {
      id: "sliding-window-if",
      title: "Bug #2: Variable Window Using `if` Instead of `while`",
      bugSummary: "Shrinking only once misses shorter subarrays when a huge right element arrives.",
      fixSummary: "Use `while (sum >= target)` to shrink as far as possible.",
      buggyTrace: buildBuggySlidingIfTrace(swNums, 7),
      fixedTrace: generateSlidingWindowOptimalTrace({
        nums: swNums,
        k: 2,
        mode: "variable",
        target: 7,
      }),
    },
    {
      id: "kadane-zero-init",
      title: "Bug #3: Kadane's Initialized to 0 on Negative Array",
      bugSummary: "Returning empty-subarray 0 violates the non-empty requirement on [-5, -2, -8, -4].",
      fixSummary: "Initialize `curr = nums[0]` and `best = nums[0]`.",
      buggyTrace: buildBuggyKadaneZeroTrace(negNums),
      fixedTrace: generateKadaneTrace(negNums),
    },
    {
      id: "two-sum-self-pair",
      title: "Bug #4: Two Sum Pairing Element With Itself",
      bugSummary: "Pre-populating the map without checking `j !== i` returns `[0, 0]` for `[3, 2, 4]`, target 6.",
      fixSummary: "Check `seen.has(need)` BEFORE inserting `nums[i]` in a single pass.",
      buggyTrace: buildBuggyTwoSumSelfReuse(tsNums, 6),
      fixedTrace: generateTwoSumHashTrace(tsNums, 6),
    },
  ];
}
