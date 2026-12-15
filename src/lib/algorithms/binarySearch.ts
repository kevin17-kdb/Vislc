import type {
  ArrayPointerState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

const BINARY_SEARCH_CODE = [
  "function binarySearch(nums: number[], target: number): number {",
  "  let left = 0, right = nums.length - 1;",
  "  while (left <= right) {",
  "    const mid = left + Math.floor((right - left) / 2);",
  "    if (nums[mid] === target) return mid;",
  "    if (nums[mid] < target) left = mid + 1;",
  "    else right = mid - 1;",
  "  }",
  "  return -1;",
  "}",
];

const LINEAR_SEARCH_CODE = [
  "function linearSearch(nums: number[], target: number): number {",
  "  for (let i = 0; i < nums.length; i++) {",
  "    if (nums[i] === target) return i;",
  "  }",
  "  return -1;",
  "}",
];

function makeElements(nums: number[]) {
  return nums.map((value, index) => ({
    id: `el-${index}`,
    value,
    index,
  }));
}

export function generateBinarySearchTrace(
  rawNums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const nums =
    rawNums.length > 0
      ? [...rawNums].sort((a, b) => a - b)
      : [3, 9, 14, 19, 23, 31, 45, 58, 72, 86, 99];
  const elements = makeElements(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let left = 0;
  let right = nums.length - 1;
  const discarded: [number, number][] = [];
  let comparisons = 0;
  let foundIndex = -1;

  const isDiscarded = (idx: number) =>
    discarded.some(([a, b]) => idx >= a && idx <= b);

  const buildDimHighlights = (
    active: VisualHighlight[]
  ): VisualHighlight[] => {
    const out: VisualHighlight[] = [];
    for (let i = 0; i < nums.length; i++) {
      const explicit = active.find((h) => h.id === `el-${i}`);
      if (explicit) out.push(explicit);
      else if (isDiscarded(i)) out.push({ id: `el-${i}`, role: "dim" });
    }
    return out;
  };

  steps.push({
    stepIndex: 0,
    title: "Initialize Search Space",
    explanation: `Search for target = ${target} across ${nums.length} sorted elements [0..${nums.length - 1}].`,
    intuitionNote:
      "Because the array is sorted, testing the middle value tells us which half CANNOT contain the target.",
    advancedNote: "Invariant: if target exists in nums, its index lies in [left, right].",
    activeCodeLines: [1, 2],
    state: {
      elements,
      windowRange: [left, right],
      discardedRanges: [],
      auxLabel: `Target: ${target} | Active range: [${left}..${right}]`,
    },
    highlights: [
      { id: `el-${left}`, role: "active", label: "L" },
      ...(right !== left ? [{ id: `el-${right}`, role: "active" as const, label: "R" }] : []),
    ],
    variables: { target, left, right, mid: null, searchSize: right - left + 1 },
    metrics: { comparisons: 0, operations: 1, memoryUnits: 3 },
  });

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    comparisons++;
    const midVal = nums[mid];

    if (midVal === target) {
      foundIndex = mid;
      steps.push({
        stepIndex: steps.length,
        title: `Target Found at index ${mid}!`,
        explanation: `nums[${mid}] = ${midVal} equals target ${target}. Binary search succeeded in just ${comparisons} comparison${comparisons === 1 ? "" : "s"}.`,
        activeCodeLines: [4, 5],
        state: {
          elements,
          windowRange: [left, right],
          discardedRanges: [...discarded],
          auxLabel: `Found ${target} at index ${mid}`,
        },
        highlights: buildDimHighlights([
          { id: `el-${mid}`, role: "success", label: "FOUND (mid)" },
        ]),
        variables: { target, left, right, mid, midVal, foundIndex },
        metrics: { comparisons, operations: comparisons, memoryUnits: 3 },
      });
      break;
    }

    const goRight = midVal < target;
    const discardRange: [number, number] = goRight ? [left, mid] : [mid, right];

    steps.push({
      stepIndex: steps.length,
      title: `Compare mid (${midVal}) vs ${target}`,
      explanation: goRight
        ? `${midVal} is smaller than ${target}, so everything from ${nums[left]} through ${midVal} is too small. Discard the entire left half!`
        : `${midVal} is greater than ${target}, so everything from ${midVal} through ${nums[right]} is too big. Discard the entire right half!`,
      beginnerText: goRight
        ? `Because the numbers are sorted from smallest to largest and the middle number (${midVal}) is smaller than ${target}, every number to its left is also smaller than ${target}. We can throw away that whole left half at once!`
        : `Because the numbers are sorted and the middle number (${midVal}) is bigger than ${target}, every number to its right is also too big. We can throw away that whole right half at once!`,
      intermediateText: goRight
        ? `nums[${mid}] = ${midVal} < ${target}: eliminate [${left}..${mid}] (${discardRange[1] - discardRange[0] + 1} values) and set left = mid + 1 = ${mid + 1}.`
        : `nums[${mid}] = ${midVal} > ${target}: eliminate [${mid}..${right}] (${discardRange[1] - discardRange[0] + 1} values) and set right = mid - 1 = ${mid - 1}.`,
      advancedText: `Invariant preserved: target cannot lie inside [${discardRange[0]}..${discardRange[1]}], halving candidate interval cardinality in 1 comparison.`,
      intuitionNote: `Eliminated ${discardRange[1] - discardRange[0] + 1} elements in 1 comparison.`,
      activeCodeLines: goRight ? [4, 6] : [4, 7],
      state: {
        elements,
        windowRange: [left, right],
        discardedRanges: [...discarded],
        auxLabel: `${midVal} ${goRight ? "<" : ">"} ${target} · Throw away ${goRight ? "left" : "right"} half`,
      },
      highlights: buildDimHighlights([
        { id: `el-${left}`, role: "active", label: "L" },
        { id: `el-${right}`, role: "active", label: "R" },
        { id: `el-${mid}`, role: "compare", label: `mid (${midVal})` },
      ]),
      variables: { target, left, right, mid, midVal, searchSize: right - left + 1 },
      metrics: { comparisons, operations: comparisons, memoryUnits: 3 },
      predictionPrompt: {
        question: `nums[${mid}] = ${midVal} and target = ${target}. Which boundary updates next?`,
        options: [
          `left = mid + 1 (${mid + 1})`,
          `right = mid - 1 (${mid - 1})`,
          "Return mid immediately",
        ],
        correctIndex: goRight ? 0 : 1,
        feedback: goRight
          ? `Right! Since ${midVal} < ${target}, target can only be to the right of mid -> left = ${mid + 1}.`
          : `Right! Since ${midVal} > ${target}, target can only be to the left of mid -> right = ${mid - 1}.`,
      },
    });

    discarded.push(discardRange);
    if (goRight) left = mid + 1;
    else right = mid - 1;

    if (left <= right) {
      steps.push({
        stepIndex: steps.length,
        title: `Shrink Range to [${left}..${right}]`,
        explanation: `Search space halved to ${right - left + 1} element${right - left + 1 === 1 ? "" : "s"}: indices [${left}..${right}].`,
        activeCodeLines: [3],
        state: {
          elements,
          windowRange: [left, right],
          discardedRanges: [...discarded],
          auxLabel: `Remaining: ${right - left + 1} elements`,
        },
        highlights: buildDimHighlights([
          { id: `el-${left}`, role: "active", label: left === right ? "L,R" : "L" },
          ...(left !== right ? [{ id: `el-${right}`, role: "active" as const, label: "R" }] : []),
        ]),
        variables: { target, left, right, mid: null, searchSize: right - left + 1 },
        metrics: { comparisons, operations: comparisons, memoryUnits: 3 },
      });
    }
  }

  if (foundIndex === -1) {
    steps.push({
      stepIndex: steps.length,
      title: `Not Found (${comparisons} comparisons)`,
      explanation: `left (${left}) > right (${right}), so the search space is empty. Return -1.`,
      activeCodeLines: [9],
      state: {
        elements,
        windowRange: null,
        discardedRanges: [...discarded],
        auxLabel: `Target ${target} not in array`,
      },
      highlights: elements.map((e) => ({ id: e.id, role: "dim" })),
      variables: { target, left, right, foundIndex: -1 },
      metrics: { comparisons, operations: comparisons, memoryUnits: 3 },
    });
  }

  return {
    id: "binary-search-optimal",
    label: "Binary Search O(log n)",
    complexity: { time: "O(log n)", space: "O(1)" },
    code: BINARY_SEARCH_CODE,
    steps,
  };
}

export function generateLinearSearchTrace(
  rawNums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const nums =
    rawNums.length > 0
      ? [...rawNums].sort((a, b) => a - b)
      : [3, 9, 14, 19, 23, 31, 45, 58, 72, 86, 99];
  const elements = makeElements(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let comparisons = 0;
  let found = -1;

  steps.push({
    stepIndex: 0,
    title: "Initialize Linear Scan",
    explanation: `Linear search ignores sorted order and checks elements one by one from index 0.`,
    activeCodeLines: [1, 2],
    state: { elements, windowRange: null, auxLabel: `Target: ${target}` },
    highlights: [],
    variables: { target, i: 0 },
    metrics: { comparisons: 0, operations: 0, memoryUnits: 1 },
  });

  for (let i = 0; i < nums.length; i++) {
    comparisons++;
    const match = nums[i] === target;
    steps.push({
      stepIndex: steps.length,
      title: match ? `Found at index ${i}` : `Check index ${i}: ${nums[i]} ≠ ${target}`,
      explanation: match
        ? `nums[${i}] = ${nums[i]} matches ${target} after ${comparisons} comparisons.`
        : `nums[${i}] = ${nums[i]} does not match ${target}. Move to next element.`,
      activeCodeLines: [2, 3],
      state: {
        elements,
        windowRange: [0, i],
        discardedRanges: match ? [] : [[0, i]],
        auxLabel: `Checked ${i + 1} / ${nums.length}`,
      },
      highlights: [
        ...Array.from({ length: i }, (_, k) => ({ id: `el-${k}`, role: "dim" as const })),
        {
          id: `el-${i}`,
          role: match ? ("success" as const) : ("compare" as const),
          label: "i",
        },
      ],
      variables: { target, i, value: nums[i] },
      metrics: { comparisons, operations: comparisons, memoryUnits: 1 },
    });
    if (match) {
      found = i;
      break;
    }
  }

  if (found === -1) {
    steps.push({
      stepIndex: steps.length,
      title: `Not Found (${comparisons} comparisons)`,
      explanation: `Scanned all ${nums.length} elements without finding ${target}.`,
      activeCodeLines: [5],
      state: {
        elements,
        windowRange: null,
        discardedRanges: [[0, nums.length - 1]],
        auxLabel: "Not found (-1)",
      },
      highlights: elements.map((e) => ({ id: e.id, role: "dim" })),
      variables: { target, found: -1 },
      metrics: { comparisons, operations: comparisons, memoryUnits: 1 },
    });
  }

  return {
    id: "linear-search",
    label: "Linear Scan O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: LINEAR_SEARCH_CODE,
    steps,
  };
}
