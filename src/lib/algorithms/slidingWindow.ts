import type {
  ArrayPointerState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export interface SlidingWindowInput {
  nums: number[];
  k: number;
  mode: "fixed" | "variable";
  target?: number;
}

const FIXED_OPTIMAL_CODE = [
  "function maxSumSubarray(nums: number[], k: number): number {",
  "  let windowSum = 0, bestSum = -Infinity;",
  "  for (let right = 0; right < nums.length; right++) {",
  "    windowSum += nums[right]; // add entering element",
  "    if (right >= k - 1) {",
  "      bestSum = Math.max(bestSum, windowSum);",
  "      windowSum -= nums[right - k + 1]; // slide: drop left",
  "    }",
  "  }",
  "  return bestSum;",
  "}",
];

const FIXED_BRUTE_CODE = [
  "function maxSumBrute(nums: number[], k: number): number {",
  "  let bestSum = -Infinity;",
  "  for (let i = 0; i <= nums.length - k; i++) {",
  "    let currentSum = 0;",
  "    for (let j = i; j < i + k; j++) {",
  "      currentSum += nums[j]; // re-sum every element",
  "    }",
  "    bestSum = Math.max(bestSum, currentSum);",
  "  }",
  "  return bestSum;",
  "}",
];

const VARIABLE_OPTIMAL_CODE = [
  "function minSubArrayLen(target: number, nums: number[]): number {",
  "  let left = 0, windowSum = 0, minLen = Infinity;",
  "  for (let right = 0; right < nums.length; right++) {",
  "    windowSum += nums[right]; // expand window right",
  "    while (windowSum >= target) {",
  "      minLen = Math.min(minLen, right - left + 1);",
  "      windowSum -= nums[left++]; // shrink from left",
  "    }",
  "  }",
  "  return minLen === Infinity ? 0 : minLen;",
  "}",
];

function makeElements(nums: number[]) {
  return nums.map((value, index) => ({
    id: `el-${index}`,
    value,
    index,
  }));
}

export function generateSlidingWindowOptimalTrace(
  input: SlidingWindowInput
): VisualTrace<ArrayPointerState> {
  const nums = input.nums.length > 0 ? input.nums : [2, 1, 5, 1, 3, 2];
  if (input.mode === "variable") {
    return generateVariableWindowTrace(nums, input.target ?? 7);
  }
  const k = Math.max(1, Math.min(input.k, nums.length));
  const elements = makeElements(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let windowSum = 0;
  let bestSum = -Infinity;
  let bestRange: [number, number] | null = null;
  let ops = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize Window",
    explanation: `Start with an empty window at the left edge. We want the maximum sum of any contiguous window of size k = ${k}.`,
    intuitionNote:
      "Instead of re-adding k numbers each time, we maintain a running sum and update it in O(1) per step.",
    advancedNote: "Loop invariant: before expanding, windowSum holds sum(nums[left..right-1]).",
    activeCodeLines: [1, 2],
    state: { elements, windowRange: null, auxLabel: `k = ${k}` },
    highlights: [],
    variables: { k, left: 0, right: 0, windowSum: 0, bestSum: "-∞" },
    metrics: { operations: 0, comparisons: 0, memoryUnits: 2 },
  });

  let comparisons = 0;
  for (let right = 0; right < nums.length; right++) {
    const left = Math.max(0, right - k + 1);
    windowSum += nums[right];
    ops++;

    const buildHighlights = (
      extra: VisualHighlight[] = []
    ): VisualHighlight[] => {
      const h: VisualHighlight[] = [];
      for (let idx = left; idx <= right; idx++) {
        const custom = extra.find((e) => e.id === `el-${idx}`);
        if (custom) h.push(custom);
        else h.push({ id: `el-${idx}`, role: "active" });
      }
      return h;
    };

    steps.push({
      stepIndex: steps.length,
      title: `Expand Right -> index ${right}`,
      explanation: `Add entering value nums[${right}] = ${nums[right]} into windowSum. Current running sum = ${windowSum}.`,
      intuitionNote:
        right < k - 1
          ? `Building the first full window (${right + 1}/${k} elements collected).`
          : `Window has reached size ${k} covering indices [${left}..${right}].`,
      activeCodeLines: [3, 4],
      state: {
        elements,
        windowRange: [left, right],
        auxLabel: `Window [${left}..${right}] Sum = ${windowSum}`,
      },
      highlights: buildHighlights([
        { id: `el-${right}`, role: "mutate", label: "R (+)" },
        ...(left !== right ? [{ id: `el-${left}`, role: "active" as const, label: "L" }] : []),
      ]),
      variables: {
        k,
        left,
        right,
        entering: nums[right],
        windowSum,
        bestSum: bestSum === -Infinity ? "-∞" : bestSum,
      },
      metrics: { operations: ops, comparisons, memoryUnits: 2 },
    });

    if (right >= k - 1) {
      comparisons++;
      const improved = windowSum > bestSum;
      if (improved) {
        bestSum = windowSum;
        bestRange = [left, right];
      }

      steps.push({
        stepIndex: steps.length,
        title: improved ? `New Best Sum: ${bestSum}` : `Compare Sum (${windowSum} ≤ ${bestSum})`,
        explanation: improved
          ? `Window [${left}..${right}] adds up to ${windowSum}, beating our previous best. Save ${bestSum} as the best window so far!`
          : `This window adds up to ${windowSum}, which does not beat our best sum (${bestSum}).`,
        beginnerText: improved
          ? `Our glass window currently holds numbers totaling ${windowSum} — the highest total we have seen yet! Notice the green underline saving the best window.`
          : `This window totals ${windowSum}, which is smaller than or equal to our saved best (${bestSum}), so we keep our old best.`,
        intermediateText: `Full window [${left}..${right}] sum = ${windowSum}; update bestSum = ${bestSum} in O(1) without recounting inner elements.`,
        advancedText: `Invariant: windowSum = Σ_{j=${left}}^{${right}} nums[j] = ${windowSum}; max updated in O(1).`,
        intuitionNote: "Every full window of size k is evaluated exactly once in O(1).",
        activeCodeLines: [5, 6],
        state: {
          elements,
          windowRange: [left, right],
          bestRange: bestRange ? [...bestRange] as [number, number] : null,
          auxLabel: `Window Sum = ${windowSum} · Best So Far = ${bestSum}`,
        },
        highlights: buildHighlights(
          improved
            ? [
                { id: `el-${left}`, role: "success", label: "L" },
                { id: `el-${right}`, role: "success", label: "R" },
              ]
            : [
                { id: `el-${left}`, role: "compare", label: "L" },
                { id: `el-${right}`, role: "compare", label: "R" },
              ]
        ),
        variables: {
          k,
          left,
          right,
          windowSum,
          bestSum,
        },
        metrics: { operations: ops, comparisons, memoryUnits: 2 },
        predictionPrompt:
          right < nums.length - 1
            ? {
                question: `Next we slide the window right by 1. Which element must be subtracted from windowSum (${windowSum})?`,
                options: [
                  `nums[${left}] = ${nums[left]}`,
                  `nums[${right}] = ${nums[right]}`,
                  `nums[${right + 1}] = ${nums[right + 1]}`,
                ],
                correctIndex: 0,
                feedback: `Correct! As the window moves from [${left}..${right}] to [${left + 1}..${right + 1}], nums[${left}] (${nums[left]}) leaves the left side.`,
              }
            : undefined,
      });

      if (right < nums.length - 1) {
        windowSum -= nums[left];
        ops++;
        steps.push({
          stepIndex: steps.length,
          title: `Slide Window: Drop nums[${left}]`,
          explanation: `Subtract outgoing left element nums[${left}] = ${nums[left]} so the window can accept index ${right + 1}. Remaining sum = ${windowSum}.`,
          intuitionNote:
            "This single subtraction replaces re-adding k-1 overlapping elements!",
          activeCodeLines: [7],
          state: {
            elements,
            windowRange: left + 1 <= right ? [left + 1, right] : null,
            auxLabel: `Dropped ${nums[left]}, carry sum = ${windowSum}`,
          },
          highlights: [
            { id: `el-${left}`, role: "error", label: "drop (-)" },
            ...Array.from({ length: Math.max(0, right - left) }, (_, idx) => ({
              id: `el-${left + 1 + idx}`,
              role: "active" as const,
            })),
          ],
          variables: {
            k,
            left: left + 1,
            right,
            dropped: nums[left],
            windowSum,
            bestSum,
          },
          metrics: { operations: ops, comparisons, memoryUnits: 2 },
        });
      }
    }
  }

  const finalHighlights: VisualHighlight[] = bestRange
    ? Array.from({ length: bestRange[1] - bestRange[0] + 1 }, (_, i) => ({
        id: `el-${bestRange![0] + i}`,
        role: "success" as const,
        label: i === 0 ? "bestL" : i === bestRange![1] - bestRange![0] ? "bestR" : undefined,
      }))
    : [];

  steps.push({
    stepIndex: steps.length,
    title: `Complete: Max Sum = ${bestSum}`,
    explanation: `Finished scanning in ${ops} arithmetic operations (O(n)). Optimal window is [${bestRange?.[0]}..${bestRange?.[1]}] with sum ${bestSum}.`,
    activeCodeLines: [10],
    state: {
      elements,
      windowRange: bestRange,
      auxLabel: `Answer: ${bestSum}`,
    },
    highlights: finalHighlights,
    variables: { bestSum, totalOps: ops, comparisons },
    metrics: { operations: ops, comparisons, memoryUnits: 2 },
  });

  return {
    id: "sliding-window-optimal",
    label: "Optimal Sliding Window O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: FIXED_OPTIMAL_CODE,
    steps,
  };
}

export function generateSlidingWindowBruteTrace(
  input: SlidingWindowInput
): VisualTrace<ArrayPointerState> {
  const nums = input.nums.length > 0 ? input.nums : [2, 1, 5, 1, 3, 2];
  const k = Math.max(1, Math.min(input.k, nums.length));
  const elements = makeElements(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let bestSum = -Infinity;
  let bestRange: [number, number] | null = null;
  let ops = 0;
  let comparisons = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize Brute Force",
    explanation: `Brute force checks every starting index i and re-sums all k = ${k} elements from scratch.`,
    activeCodeLines: [1, 2],
    state: { elements, windowRange: null, auxLabel: `k = ${k}` },
    highlights: [],
    variables: { k, bestSum: "-∞" },
    metrics: { operations: 0, comparisons: 0, memoryUnits: 2 },
  });

  for (let i = 0; i <= nums.length - k; i++) {
    let currentSum = 0;
    for (let j = i; j < i + k; j++) {
      currentSum += nums[j];
      ops++;
      steps.push({
        stepIndex: steps.length,
        title: `Window i=${i}: Re-add nums[${j}]`,
        explanation: `Inner loop adds nums[${j}] = ${nums[j]} -> currentSum = ${currentSum}. Notice we re-read overlapping elements!`,
        activeCodeLines: [5, 6],
        state: {
          elements,
          windowRange: [i, i + k - 1],
          auxLabel: `Window [${i}..${i + k - 1}] partial = ${currentSum}`,
        },
        highlights: [
          ...Array.from({ length: j - i }, (_, idx) => ({
            id: `el-${i + idx}`,
            role: "compare" as const,
          })),
          { id: `el-${j}`, role: "mutate", label: "j (+)" },
        ],
        variables: { i, j, currentSum, bestSum: bestSum === -Infinity ? "-∞" : bestSum },
        metrics: { operations: ops, comparisons, memoryUnits: 2 },
      });
    }
    comparisons++;
    if (currentSum > bestSum) {
      bestSum = currentSum;
      bestRange = [i, i + k - 1];
    }
    steps.push({
      stepIndex: steps.length,
      title: `Window [${i}..${i + k - 1}] Sum = ${currentSum}`,
      explanation: `Inner loop finished. bestSum is now ${bestSum}.`,
      activeCodeLines: [8],
      state: {
        elements,
        windowRange: [i, i + k - 1],
        auxLabel: `Best = ${bestSum}`,
      },
      highlights: Array.from({ length: k }, (_, idx) => ({
        id: `el-${i + idx}`,
        role: currentSum === bestSum ? ("success" as const) : ("active" as const),
      })),
      variables: { i, currentSum, bestSum },
      metrics: { operations: ops, comparisons, memoryUnits: 2 },
    });
  }

  steps.push({
    stepIndex: steps.length,
    title: `Brute Force Done (${ops} adds)`,
    explanation: `Took ${ops} additions (O(n·k)) vs O(n) for the sliding window.`,
    activeCodeLines: [10],
    state: { elements, windowRange: bestRange, auxLabel: `Answer: ${bestSum}` },
    highlights: bestRange
      ? Array.from({ length: k }, (_, idx) => ({
          id: `el-${bestRange![0] + idx}`,
          role: "success" as const,
        }))
      : [],
    variables: { bestSum, totalOps: ops },
    metrics: { operations: ops, comparisons, memoryUnits: 2 },
  });

  return {
    id: "sliding-window-brute",
    label: "Brute Force O(n·k)",
    complexity: { time: "O(n·k)", space: "O(1)" },
    code: FIXED_BRUTE_CODE,
    steps,
  };
}

function generateVariableWindowTrace(
  nums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const safeNums = nums.map((n) => Math.max(1, Math.abs(n)));
  const elements = makeElements(safeNums);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let left = 0;
  let windowSum = 0;
  let minLen = Infinity;
  let bestRange: [number, number] | null = null;
  let ops = 0;
  let comparisons = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize Variable Window",
    explanation: `Find the shortest contiguous subarray whose sum ≥ target (${target}). Expand right to grow sum; shrink left while sum ≥ target.`,
    intuitionNote: "Because all numbers are positive, adding grows the sum and removing shrinks it monotonically.",
    activeCodeLines: [1, 2],
    state: { elements, windowRange: null, auxLabel: `target ≥ ${target}` },
    highlights: [],
    variables: { target, left: 0, windowSum: 0, minLen: "∞" },
    metrics: { operations: 0, comparisons: 0, memoryUnits: 3 },
  });

  for (let right = 0; right < safeNums.length; right++) {
    windowSum += safeNums[right];
    ops++;

    steps.push({
      stepIndex: steps.length,
      title: `Expand Right -> index ${right}`,
      explanation: `Add nums[${right}] = ${safeNums[right]}. windowSum = ${windowSum} (target = ${target}).`,
      activeCodeLines: [3, 4],
      state: {
        elements,
        windowRange: [left, right],
        auxLabel: `sum = ${windowSum} / target = ${target}`,
      },
      highlights: Array.from({ length: right - left + 1 }, (_, i) => ({
        id: `el-${left + i}`,
        role: left + i === right ? ("mutate" as const) : ("active" as const),
        label: left + i === left ? "L" : left + i === right ? "R" : undefined,
      })),
      variables: {
        target,
        left,
        right,
        windowSum,
        minLen: minLen === Infinity ? "∞" : minLen,
      },
      metrics: { operations: ops, comparisons, memoryUnits: 3 },
    });

    while (windowSum >= target && left <= right) {
      comparisons++;
      const curLen = right - left + 1;
      if (curLen < minLen) {
        minLen = curLen;
        bestRange = [left, right];
      }

      steps.push({
        stepIndex: steps.length,
        title: `Target Met! Length = ${curLen}`,
        explanation: `windowSum (${windowSum}) ≥ ${target}. Record minLen = ${minLen}, then shrink from left (drop nums[${left}] = ${safeNums[left]}) to try a shorter window.`,
        intuitionNote: "Two pointers never move backward — each index enters and leaves at most once -> O(n) total.",
        activeCodeLines: [5, 6, 7],
        state: {
          elements,
          windowRange: [left, right],
          auxLabel: `minLen = ${minLen} @ [${bestRange?.[0]}..${bestRange?.[1]}]`,
        },
        highlights: [
          { id: `el-${left}`, role: "error", label: "L (-)" },
          ...Array.from({ length: Math.max(0, right - left) }, (_, i) => ({
            id: `el-${left + 1 + i}`,
            role: "success" as const,
            label: left + 1 + i === right ? "R" : undefined,
          })),
        ],
        variables: { target, left, right, windowSum, minLen },
        metrics: { operations: ops, comparisons, memoryUnits: 3 },
      });

      windowSum -= safeNums[left];
      left++;
      ops++;
    }
  }

  const answer = minLen === Infinity ? 0 : minLen;
  steps.push({
    stepIndex: steps.length,
    title: answer > 0 ? `Shortest Length = ${answer}` : "No Valid Subarray",
    explanation:
      answer > 0
        ? `Shortest subarray reaching ≥ ${target} has length ${answer} at [${bestRange?.[0]}..${bestRange?.[1]}].`
        : `Even the full array did not reach target ${target}.`,
    activeCodeLines: [10],
    state: {
      elements,
      windowRange: bestRange,
      auxLabel: `minLen = ${answer}`,
    },
    highlights: bestRange
      ? Array.from({ length: bestRange[1] - bestRange[0] + 1 }, (_, i) => ({
          id: `el-${bestRange![0] + i}`,
          role: "success" as const,
        }))
      : [],
    variables: { minLen: answer, operations: ops },
    metrics: { operations: ops, comparisons, memoryUnits: 3 },
  });

  return {
    id: "sliding-window-variable",
    label: "Variable Sliding Window O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: VARIABLE_OPTIMAL_CODE,
    steps,
  };
}
