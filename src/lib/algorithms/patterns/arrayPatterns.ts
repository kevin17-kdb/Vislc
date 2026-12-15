import type {
  ArrayPointerState,
  LinkedStructureState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

function makeEls(vals: (number | string)[]) {
  return vals.map((value, index) => ({ id: `el-${index}`, value, index }));
}

export function generateTwoSumHashTrace(
  rawNums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length >= 2 ? rawNums : [2, 7, 11, 15]).slice(0, 12);
  const elements = makeEls(nums);
  const seen = new Map<number, number>();
  const steps: VisualStep<ArrayPointerState>[] = [];

  steps.push({
    stepIndex: 0,
    title: "Initialize Empty Hash Map",
    explanation: `Scan once for target = ${target}. At each index i, check if complement (target - nums[i]) is already in the map.`,
    activeCodeLines: [1, 2],
    state: { elements, auxLabel: `target = ${target} | seen = {}` },
    highlights: [],
    variables: { target, seen: "{}" },
    metrics: { operations: 0 },
  });

  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    const seenStr = Array.from(seen.entries())
      .map(([k, v]) => `${k}:${v}`)
      .join(", ");

    if (seen.has(need)) {
      const j = seen.get(need)!;
      steps.push({
        stepIndex: steps.length,
        title: `Match! ${nums[j]} + ${nums[i]} = ${target}`,
        explanation: `Complement ${need} found in map at index ${j}! Return [${j}, ${i}] in O(1) lookup.`,
        activeCodeLines: [4, 5],
        state: {
          elements,
          auxLabel: `Found [${j}, ${i}] -> ${nums[j]} + ${nums[i]} = ${target}`,
        },
        highlights: [
          { id: `el-${j}`, role: "success", label: "seen[need]" },
          { id: `el-${i}`, role: "success", label: "i" },
        ],
        variables: { i, "nums[i]": nums[i], need, foundAt: j },
        metrics: { operations: i + 1 },
      });
      return {
        id: "frequency-hashing",
        label: "Hash Map Complement Lookup O(n)",
        complexity: { time: "O(n)", space: "O(n)" },
        code: [
          "function twoSum(nums, target) {",
          "  const seen = new Map();",
          "  for (let i = 0; i < nums.length; i++) {",
          "    const need = target - nums[i];",
          "    if (seen.has(need)) return [seen.get(need), i];",
          "    seen.set(nums[i], i);",
          "  }",
          "}",
        ],
        steps,
      };
    }

    seen.set(nums[i], i);
    steps.push({
      stepIndex: steps.length,
      title: `Check i=${i}: need ${need} (miss) -> Store ${nums[i]}`,
      explanation: `${need} is not in {${seenStr || "empty"}}. Save seen[${nums[i]}] = ${i} and advance.`,
      activeCodeLines: [3, 4, 6],
      state: { elements, auxLabel: `need ${need} | stored ${nums[i]}->${i}` },
      highlights: [{ id: `el-${i}`, role: "active", label: "i" }],
      variables: {
        i,
        "nums[i]": nums[i],
        need,
        seen: `{${Array.from(seen.entries()).map(([k, v]) => `${k}:${v}`).join(", ")}}`,
      },
      metrics: { operations: i + 1 },
    });
  }

  return {
    id: "frequency-hashing",
    label: "Hash Map Complement Lookup O(n)",
    complexity: { time: "O(n)", space: "O(n)" },
    code: [
      "function twoSum(nums, target) {",
      "  const seen = new Map();",
      "  for (let i = 0; i < nums.length; i++) {",
      "    const need = target - nums[i];",
      "    if (seen.has(need)) return [seen.get(need), i];",
      "    seen.set(nums[i], i);",
      "  }",
      "}",
    ],
    steps,
  };
}

export function generateTwoPointersTrace(
  rawNums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const nums = [...(rawNums.length >= 2 ? rawNums : [1, 3, 4, 6, 8, 11, 15])]
    .slice(0, 12)
    .sort((a, b) => a - b);
  const elements = makeEls(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let l = 0;
  let r = nums.length - 1;
  let cmp = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize L=0, R=n-1",
    explanation: `Find two numbers summing to ${target} in sorted array using O(1) space.`,
    activeCodeLines: [1, 2],
    state: { elements, windowRange: [l, r], auxLabel: `target = ${target}` },
    highlights: [
      { id: `el-${l}`, role: "active", label: "L" },
      { id: `el-${r}`, role: "compare", label: "R" },
    ],
    variables: { L: l, R: r, target },
    metrics: { comparisons: 0, operations: 0 },
  });

  while (l < r) {
    cmp++;
    const sum = nums[l] + nums[r];
    if (sum === target) {
      steps.push({
        stepIndex: steps.length,
        title: `Found Pair! ${nums[l]} + ${nums[r]} = ${target}`,
        explanation: `Sum equals ${target} at indices [${l}, ${r}].`,
        activeCodeLines: [5],
        state: { elements, windowRange: [l, r], auxLabel: `Found [${l}, ${r}]` },
        highlights: [
          { id: `el-${l}`, role: "success", label: "L" },
          { id: `el-${r}`, role: "success", label: "R" },
        ],
        variables: { L: l, R: r, sum, target },
        metrics: { comparisons: cmp, operations: cmp },
      });
      break;
    }
    const moveL = sum < target;
    steps.push({
      stepIndex: steps.length,
      title: `Sum = ${sum} ${moveL ? "<" : ">"} ${target}`,
      explanation: moveL
        ? `${nums[l]} + ${nums[r]} = ${sum} is too small. Since array is sorted, increment L to increase sum.`
        : `${nums[l]} + ${nums[r]} = ${sum} is too large. Decrement R to decrease sum.`,
      activeCodeLines: moveL ? [6] : [7],
      state: { elements, windowRange: [l, r], auxLabel: `sum = ${sum} vs ${target}` },
      highlights: [
        { id: `el-${l}`, role: moveL ? "mutate" : "active", label: "L" },
        { id: `el-${r}`, role: !moveL ? "mutate" : "compare", label: "R" },
      ],
      variables: { L: l, R: r, sum, target },
      metrics: { comparisons: cmp, operations: cmp },
    });
    if (moveL) l++;
    else r--;
  }

  return {
    id: "two-pointers",
    label: "Converging Two Pointers O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "function twoSumSorted(nums, target) {",
      "  let l = 0, r = nums.length - 1;",
      "  while (l < r) {",
      "    const sum = nums[l] + nums[r];",
      "    if (sum === target) return [l, r];",
      "    if (sum < target) l++;",
      "    else r--;",
      "  }",
      "}",
    ],
    steps,
  };
}

export function generateFastSlowTrace(
  rawValues: string[]
): VisualTrace<LinkedStructureState> {
  const vals = (rawValues.length >= 3 ? rawValues : ["10", "20", "30", "40", "50", "60"]).slice(0, 9);
  const nodes = vals.map((v, i) => ({ id: `n-${i}`, value: v, subLabel: `idx ${i}` }));
  const steps: VisualStep<LinkedStructureState>[] = [];

  let slow = 0;
  let fast = 0;
  let stepCount = 0;

  while (fast < nodes.length && fast + 1 < nodes.length) {
    steps.push({
      stepIndex: steps.length,
      title: `Step ${stepCount}: slow=${slow}, fast=${fast}`,
      explanation: `Slow moves +1 step per turn; Fast moves +2 steps. When Fast reaches the end, Slow sits exactly at the middle!`,
      activeCodeLines: [3, 4],
      state: {
        kind: "linked-list",
        nodes,
        pointers: [
          { nodeId: nodes[slow].id, label: "SLOW" },
          { nodeId: nodes[fast].id, label: "FAST" },
        ],
        operationTag: `step ${stepCount}`,
      },
      highlights: [
        { id: nodes[slow].id, role: "active" },
        { id: nodes[fast].id, role: "compare" },
      ],
      variables: { slow, fast, slowVal: nodes[slow].value, fastVal: nodes[fast].value },
      metrics: { operations: stepCount },
    });
    slow += 1;
    fast += 2;
    stepCount++;
  }

  steps.push({
    stepIndex: steps.length,
    title: `Middle Node Found: ${nodes[slow].value} (index ${slow})`,
    explanation: `Fast pointer reached the tail. Slow pointer is at index ${slow} (${nodes[slow].value}) in O(n) single pass, O(1) space.`,
    activeCodeLines: [6],
    state: {
      kind: "linked-list",
      nodes,
      pointers: [{ nodeId: nodes[slow].id, label: "MIDDLE" }],
      operationTag: "DONE",
    },
    highlights: [{ id: nodes[slow].id, role: "success" }],
    variables: { middleIndex: slow, middleValue: nodes[slow].value },
    metrics: { operations: stepCount },
  });

  return {
    id: "fast-slow-pointers",
    label: "Fast & Slow Pointers (1x vs 2x)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "function middleNode(head) {",
      "  let slow = head, fast = head;",
      "  while (fast && fast.next) {",
      "    slow = slow.next; // +1",
      "    fast = fast.next.next; // +2",
      "  }",
      "  return slow;",
      "}",
    ],
    steps,
  };
}

export function generatePrefixSumTrace(
  rawNums: number[],
  k: number
): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length > 0 ? rawNums : [1, 2, 3, -2, 5]).slice(0, 12);
  const elements = makeEls(nums);
  const map = new Map<number, number>([[0, 1]]);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let sum = 0;
  let count = 0;

  steps.push({
    stepIndex: 0,
    title: "Seed Prefix Map with {0: 1}",
    explanation: `Handle negative numbers cleanly: if (currSum - k) appeared earlier as a prefix, the subarray between them sums to k = ${k}.`,
    activeCodeLines: [1, 2],
    state: { elements, auxLabel: `k = ${k} | count = 0` },
    highlights: [],
    variables: { k, currSum: 0, count: 0, prefixCounts: "{0:1}" },
    metrics: { operations: 0 },
  });

  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    const need = sum - k;
    const hits = map.get(need) ?? 0;
    count += hits;
    map.set(sum, (map.get(sum) ?? 0) + 1);

    steps.push({
      stepIndex: steps.length,
      title: hits > 0 ? `i=${i}: Found +${hits} Subarray(s)!` : `i=${i}: currSum=${sum}`,
      explanation: `currSum = ${sum}. Check if prefix (${sum} - ${k} = ${need}) exists -> ${hits} match(es). Total count = ${count}.`,
      activeCodeLines: [4, 5, 6],
      state: { elements, windowRange: [0, i], auxLabel: `currSum=${sum} | count=${count}` },
      highlights: [{ id: `el-${i}`, role: hits > 0 ? "success" : "active", label: `sum=${sum}` }],
      variables: { i, "nums[i]": nums[i], currSum: sum, need, hits, totalCount: count },
      metrics: { operations: i + 1 },
    });
  }

  return {
    id: "prefix-sum",
    label: "Prefix Sum + HashMap O(n)",
    complexity: { time: "O(n)", space: "O(n)" },
    code: [
      "function subarraySum(nums, k) {",
      "  const map = new Map([[0, 1]]);",
      "  let sum = 0, count = 0;",
      "  for (const x of nums) {",
      "    sum += x;",
      "    count += map.get(sum - k) ?? 0;",
      "    map.set(sum, (map.get(sum) ?? 0) + 1);",
      "  }",
      "  return count;",
      "}",
    ],
    steps,
  };
}

export function generateKadaneTrace(rawNums: number[]): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length > 0 ? rawNums : [-2, 1, -3, 4, -1, 2, 1, -5, 4]).slice(0, 12);
  const elements = makeEls(nums);
  const steps: VisualStep<ArrayPointerState>[] = [];

  let curr = nums[0];
  let best = nums[0];
  let start = 0;
  let bestRange: [number, number] = [0, 0];

  steps.push({
    stepIndex: 0,
    title: `Initialize at index 0 (${nums[0]})`,
    explanation: `Start currSum = bestSum = nums[0] = ${nums[0]}. (Never initialize best to 0 in case all numbers are negative!)`,
    activeCodeLines: [1, 2],
    state: { elements, windowRange: [0, 0], auxLabel: `curr=${curr} | best=${best}` },
    highlights: [{ id: "el-0", role: "success", label: "start" }],
    variables: { i: 0, curr, best },
    metrics: { operations: 1 },
  });

  for (let i = 1; i < nums.length; i++) {
    const reset = nums[i] > curr + nums[i];
    curr = reset ? nums[i] : curr + nums[i];
    if (reset) start = i;
    const newBest = curr > best;
    if (newBest) {
      best = curr;
      bestRange = [start, i];
    }

    steps.push({
      stepIndex: steps.length,
      title: reset
        ? `i=${i}: Reset Window at ${nums[i]}`
        : `i=${i}: Extend Subarray -> curr=${curr}`,
      explanation: reset
        ? `Previous sum dragged us down, so nums[${i}] (${nums[i]}) > curr + nums[${i}]. Start fresh at index ${i}!`
        : `Extending gives ${curr} ≥ ${nums[i]}. Keep growing subarray [${start}..${i}].${newBest ? ` New bestSum = ${best}!` : ""}`,
      activeCodeLines: [4, 5],
      state: {
        elements,
        windowRange: [start, i],
        auxLabel: `curr=${curr} | best=${best} @ [${bestRange[0]}..${bestRange[1]}]`,
      },
      highlights: [
        { id: `el-${i}`, role: newBest ? "success" : reset ? "mutate" : "active", label: reset ? "RESET" : "i" },
      ],
      variables: { i, val: nums[i], curr, best },
      metrics: { operations: i + 1 },
    });
  }

  return {
    id: "kadane",
    label: "Kadane's Algorithm O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "function maxSubArray(nums) {",
      "  let curr = nums[0], best = nums[0];",
      "  for (let i = 1; i < nums.length; i++) {",
      "    curr = Math.max(nums[i], curr + nums[i]);",
      "    best = Math.max(best, curr);",
      "  }",
      "  return best;",
      "}",
    ],
    steps,
  };
}

export function generateCyclicSortTrace(rawNums: number[]): VisualTrace<ArrayPointerState> {
  const arr = [...(rawNums.length > 0 ? rawNums : [3, 1, 5, 4, 2])].slice(0, 10);
  const steps: VisualStep<ArrayPointerState>[] = [];
  let i = 0;
  let ops = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize Cyclic Sort (1..N)",
    explanation: `Each value x belongs at index x - 1. While nums[i] isn't at its home index, swap it home!`,
    activeCodeLines: [1, 2],
    state: { elements: makeEls(arr), auxLabel: "Target: nums[i] === i + 1" },
    highlights: [{ id: "el-0", role: "active", label: "i" }],
    variables: { i: 0 },
    metrics: { operations: 0 },
  });

  while (i < arr.length && ops < 40) {
    const correctIdx = arr[i] - 1;
    if (correctIdx >= 0 && correctIdx < arr.length && arr[i] !== arr[correctIdx]) {
      [arr[i], arr[correctIdx]] = [arr[correctIdx], arr[i]];
      ops++;
      steps.push({
        stepIndex: steps.length,
        title: `Swap index ${i} ↔ home index ${correctIdx}`,
        explanation: `Moved ${arr[correctIdx]} directly to its home index ${correctIdx}. Keep i=${i} to check the incoming element!`,
        activeCodeLines: [4, 5],
        state: { elements: makeEls(arr), auxLabel: `Placed ${arr[correctIdx]} at [${correctIdx}]` },
        highlights: [
          { id: `el-${i}`, role: "mutate", label: "i" },
          { id: `el-${correctIdx}`, role: "success", label: "home" },
        ],
        variables: { i, swappedTo: correctIdx },
        metrics: { operations: ops },
      });
    } else {
      ops++;
      steps.push({
        stepIndex: steps.length,
        title: `Index ${i} Correct (${arr[i]}) -> Advance i`,
        explanation: `${arr[i]} is already at its home index ${i} (or duplicate). Advance i to ${i + 1}.`,
        activeCodeLines: [6],
        state: { elements: makeEls(arr), auxLabel: `Verified [0..${i}]` },
        highlights: [{ id: `el-${i}`, role: "success", label: "ok" }],
        variables: { i, val: arr[i] },
        metrics: { operations: ops },
      });
      i++;
    }
  }

  return {
    id: "cyclic-sort",
    label: "Cyclic Sort O(n), O(1) Space",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let i = 0;",
      "while (i < nums.length) {",
      "  const home = nums[i] - 1;",
      "  if (nums[i] !== nums[home])",
      "    [nums[i], nums[home]] = [nums[home], nums[i]];",
      "  else i++;",
      "}",
    ],
    steps,
  };
}

export function generateMergeIntervalsTrace(
  rawText: string
): VisualTrace<ArrayPointerState> {
  const parsed = rawText
    .split(",")
    .map((p) => {
      const [s, e] = p.split(":").map((n) => Number(n.trim()));
      return Number.isFinite(s) && Number.isFinite(e) ? ([Math.min(s, e), Math.max(s, e)] as [number, number]) : null;
    })
    .filter((x): x is [number, number] => x !== null)
    .slice(0, 8);

  const fallbackIvs: [number, number][] = [[1, 3], [2, 6], [8, 10], [9, 12], [15, 18]];
  const intervals: [number, number][] = (
    parsed.length > 0 ? parsed : fallbackIvs
  ).sort((a, b) => a[0] - b[0]);

  const fmt = (ivs: [number, number][]) =>
    ivs.map(([a, b], index) => ({ id: `el-${index}`, value: `[${a},${b}]`, index }));

  const merged: [number, number][] = [intervals[0]];
  const steps: VisualStep<ArrayPointerState>[] = [
    {
      stepIndex: 0,
      title: "Sort by Start & Seed Output",
      explanation: `Sorted ${intervals.length} intervals by start time. Seed merged list with [${intervals[0][0]},${intervals[0][1]}].`,
      activeCodeLines: [1, 2],
      state: { elements: fmt(intervals), auxLabel: `merged = [${intervals[0][0]},${intervals[0][1]}]` },
      highlights: [{ id: "el-0", role: "success", label: "seed" }],
      variables: { merged: `[${intervals[0][0]},${intervals[0][1]}]` },
      metrics: { operations: 1 },
    },
  ];

  for (let i = 1; i < intervals.length; i++) {
    const cur = intervals[i];
    const last = merged[merged.length - 1];
    const overlaps = cur[0] <= last[1];
    if (overlaps) {
      last[1] = Math.max(last[1], cur[1]);
    } else {
      merged.push([...cur]);
    }

    steps.push({
      stepIndex: steps.length,
      title: overlaps
        ? `Overlap! Merge [${cur[0]},${cur[1]}] -> [${last[0]},${last[1]}]`
        : `Disjoint! Append [${cur[0]},${cur[1]}]`,
      explanation: overlaps
        ? `${cur[0]} ≤ ${last[1]} -> overlaps! Extend previous end to max(${last[1]}, ${cur[1]}).`
        : `${cur[0]} > ${last[1]} -> no overlap. Push [${cur[0]},${cur[1]}] as a new interval.`,
      activeCodeLines: overlaps ? [4, 5] : [6],
      state: {
        elements: fmt(intervals),
        auxLabel: `merged: ${merged.map(([a, b]) => `[${a},${b}]`).join(" ")}`,
      },
      highlights: [{ id: `el-${i}`, role: overlaps ? "mutate" : "success", label: overlaps ? "merge" : "push" }],
      variables: { current: `[${cur[0]},${cur[1]}]`, overlap: overlaps, mergedCount: merged.length },
      metrics: { operations: i + 1 },
    });
  }

  return {
    id: "merge-intervals",
    label: "Merge Intervals O(n log n)",
    complexity: { time: "O(n log n)", space: "O(n)" },
    code: [
      "intervals.sort((a, b) => a[0] - b[0]);",
      "const merged = [intervals[0]];",
      "for (const [s, e] of intervals.slice(1)) {",
      "  const last = merged[merged.length - 1];",
      "  if (s <= last[1]) last[1] = Math.max(last[1], e);",
      "  else merged.push([s, e]);",
      "}",
    ],
    steps,
  };
}

export function generateMonotonicStackTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length > 0 ? rawNums : [2, 1, 2, 4, 3, 5]).slice(0, 12);
  const ans = Array(nums.length).fill(-1);
  const stack: number[] = [];
  const steps: VisualStep<ArrayPointerState>[] = [];

  steps.push({
    stepIndex: 0,
    title: "Initialize Monotonic Decreasing Stack",
    explanation: `Stack stores indices waiting for a strictly greater element to their right.`,
    activeCodeLines: [1, 2],
    state: { elements: makeEls(nums), barsMode: true, auxLabel: "stack: []" },
    highlights: [],
    variables: { stack: "[]", nextGreater: ans.join(", ") },
    metrics: { operations: 0 },
  });

  for (let i = 0; i < nums.length; i++) {
    while (stack.length > 0 && nums[i] > nums[stack[stack.length - 1]]) {
      const idx = stack.pop()!;
      ans[idx] = nums[i];
      steps.push({
        stepIndex: steps.length,
        title: `nums[${i}]=${nums[i]} > nums[${idx}]=${nums[idx]} -> Pop [${idx}]`,
        explanation: `Found next greater element for index ${idx}: ${nums[i]}! Pop ${idx} from stack and record answer[${idx}] = ${nums[i]}.`,
        activeCodeLines: [4, 5],
        state: {
          elements: makeEls(nums),
          barsMode: true,
          auxLabel: `ans: [${ans.join(", ")}]`,
        },
        highlights: [
          { id: `el-${i}`, role: "success", label: "NGE" },
          { id: `el-${idx}`, role: "mutate", label: `->${nums[i]}` },
        ],
        variables: { i, poppedIdx: idx, stack: `[${stack.join(", ")}]`, ans: `[${ans.join(", ")}]` },
        metrics: { operations: steps.length },
      });
    }
    stack.push(i);
    steps.push({
      stepIndex: steps.length,
      title: `Push index ${i} (${nums[i]}) onto Stack`,
      explanation: `Stack remains decreasing: indices [${stack.join(", ")}] (values: ${stack.map((k) => nums[k]).join(", ")}).`,
      activeCodeLines: [7],
      state: {
        elements: makeEls(nums),
        barsMode: true,
        auxLabel: `stack idx: [${stack.join(", ")}] | ans: [${ans.join(", ")}]`,
      },
      highlights: stack.map((k) => ({
        id: `el-${k}`,
        role: k === i ? ("active" as const) : ("compare" as const),
        label: k === i ? "push" : "wait",
      })),
      variables: { i, stack: `[${stack.join(", ")}]`, ans: `[${ans.join(", ")}]` },
      metrics: { operations: steps.length },
    });
  }

  return {
    id: "monotonic-stack",
    label: "Monotonic Stack (Next Greater) O(n)",
    complexity: { time: "O(n)", space: "O(n)" },
    code: [
      "const ans = Array(n).fill(-1), stack = [];",
      "for (let i = 0; i < n; i++) {",
      "  while (stack.length && nums[i] > nums[stack.at(-1)]) {",
      "    const idx = stack.pop();",
      "    ans[idx] = nums[i];",
      "  }",
      "  stack.push(i);",
      "}",
    ],
    steps,
  };
}

export function generateReverseLinkedListTrace(
  rawValues: string[]
): VisualTrace<LinkedStructureState> {
  const vals = (rawValues.length >= 2 ? rawValues : ["1", "2", "3", "4"]).slice(0, 8);
  const nodes = vals.map((v, i) => ({ id: `n-${i}`, value: v, subLabel: `node ${i}` }));
  const steps: VisualStep<LinkedStructureState>[] = [];
  const dirs: ("right" | "left" | "broken")[] = nodes.map(() => "right");

  steps.push({
    stepIndex: 0,
    title: "Initialize prev = null and curr = head",
    explanation: "Start before the list with prev = null and curr pointing to the first node.",
    beginnerText: `Before reversing any arrows, we keep two bookmarks: "prev" (starts at NULL) and "curr" (starts at ${vals[0]}).`,
    intermediateText: "Initialize prev = null, curr = head. Reversing will redirect each curr.next backward to prev.",
    advancedText: "Loop invariant: nodes [0..i-1] already form a reversed prefix headed by prev.",
    activeCodeLines: [1],
    state: {
      kind: "linked-list",
      nodes,
      pointers: [{ nodeId: nodes[0].id, label: "curr" }],
      linkDirections: [...dirs],
      showLeftNull: true,
      operationTag: "prev = NULL, curr = head",
    },
    highlights: [{ id: nodes[0].id, role: "active" }],
    variables: { prev: "null", curr: vals[0], next: "—" },
    metrics: { operations: 0 },
  });

  for (let i = 0; i < nodes.length; i++) {
    const nextLabel = i + 1 < nodes.length ? vals[i + 1] : "null";

    // Step A: Save next before breaking arrow
    dirs[i] = "broken";
    steps.push({
      stepIndex: steps.length,
      title: `Save next (${nextLabel}) & rewire ${vals[i]}.next`,
      explanation: `Save a pointer to ${nextLabel} first so we don't lose the rest of the list, then flip ${vals[i]}'s arrow backward.`,
      beginnerText: `First we bookmark the next node (${nextLabel}) so it doesn't disappear into thin air! Now we can safely cut ${vals[i]}'s forward arrow.`,
      intermediateText: `const next = curr.next (${nextLabel}). Keeping next preserves reachability of remaining suffix nodes.`,
      advancedText: `Hold reference next = curr.next before mutating curr.next to maintain O(1) auxiliary space.`,
      activeCodeLines: [3, 4],
      state: {
        kind: "linked-list",
        nodes,
        pointers: [
          ...(i > 0 ? [{ nodeId: nodes[i - 1].id, label: "prev" }] : []),
          { nodeId: nodes[i].id, label: "curr" },
          ...(i + 1 < nodes.length ? [{ nodeId: nodes[i + 1].id, label: "next" }] : []),
        ],
        linkDirections: [...dirs],
        showLeftNull: true,
        operationTag: `next = ${nextLabel}`,
      },
      highlights: [
        ...(i > 0 ? [{ id: nodes[i - 1].id, role: "compare" as const }] : []),
        { id: nodes[i].id, role: "mutate" },
        ...(i + 1 < nodes.length ? [{ id: nodes[i + 1].id, role: "active" as const }] : []),
      ],
      variables: { prev: i > 0 ? vals[i - 1] : "null", curr: vals[i], next: nextLabel },
      metrics: { operations: steps.length },
    });

    // Step B: Reverse the arrow to left (emerald) and advance prev -> curr
    dirs[i] = "left";
    steps.push({
      stepIndex: steps.length,
      title: `Flip arrow left: ${vals[i]} -> ${i > 0 ? vals[i - 1] : "NULL"}`,
      explanation: `${vals[i]}.next now points backward to ${i > 0 ? vals[i - 1] : "NULL"}. Advance prev to ${vals[i]} and curr to ${nextLabel}.`,
      beginnerText: `Great! ${vals[i]}'s arrow now points backward (shown in green) toward ${i > 0 ? vals[i - 1] : "NULL"}. Next we slide forward to ${nextLabel}.`,
      intermediateText: `curr.next = prev; prev = curr; curr = next. Prefix [0..${i}] is now reversed.`,
      advancedText: `Link ${i} inverted cleanly; loop invariant restored for index ${i + 1}.`,
      activeCodeLines: [4, 5, 6],
      state: {
        kind: "linked-list",
        nodes,
        pointers: [
          { nodeId: nodes[i].id, label: "prev" },
          ...(i + 1 < nodes.length ? [{ nodeId: nodes[i + 1].id, label: "curr" }] : []),
        ],
        linkDirections: [...dirs],
        showLeftNull: true,
        operationTag: `flipped ${vals[i]} <-`,
      },
      highlights: [
        ...nodes.slice(0, i + 1).map((n) => ({ id: n.id, role: "success" as const })),
        ...(i + 1 < nodes.length ? [{ id: nodes[i + 1].id, role: "active" as const }] : []),
      ],
      variables: { prev: vals[i], curr: nextLabel },
      metrics: { operations: steps.length, writes: i + 1 },
    });
  }

  return {
    id: "reverse-linked-list",
    label: "In-Place Pointer Reversal O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let prev = null, curr = head;",
      "while (curr !== null) {",
      "  const next = curr.next;",
      "  curr.next = prev;",
      "  prev = curr;",
      "  curr = next;",
      "}",
      "return prev;",
    ],
    steps,
  };
}
