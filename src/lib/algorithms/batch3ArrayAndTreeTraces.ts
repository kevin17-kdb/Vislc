import type {
  ArrayPointerState,
  LinkedStructureState,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export function generateSearchRotatedTrace(
  rawNums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const nums = (
    rawNums.length >= 3 ? rawNums : [4, 5, 6, 7, 0, 1, 2]
  ).slice(0, 12);
  const elements = nums.map((value, index) => ({
    id: `el-${index}`,
    value,
    index,
  }));
  const steps: VisualStep<ArrayPointerState>[] = [];

  let l = 0;
  let r = nums.length - 1;
  const discarded: [number, number][] = [];
  let ops = 0;

  while (l <= r) {
    ops++;
    const m = (l + r) >> 1;
    if (nums[m] === target) {
      steps.push({
        stepIndex: steps.length,
        title: `Found Target ${target} at index ${m}!`,
        explanation: `nums[${m}] equals ${target}. Returned index ${m} in ${ops} binary checks.`,
        beginnerText: `Boom! Checking the middle landed directly on ${target} at index ${m}!`,
        activeCodeLines: [4],
        state: {
          elements,
          windowRange: [l, r],
          discardedRanges: [...discarded],
          auxLabel: `Found ${target} @ index ${m}`,
        },
        highlights: [{ id: `el-${m}`, role: "success", label: `FOUND (${m})` }],
        variables: { left: l, right: r, mid: m, value: nums[m] },
        metrics: { operations: ops, comparisons: ops },
      });
      break;
    }

    const leftSorted = nums[l] <= nums[m];
    const targetInLeft = leftSorted
      ? nums[l] <= target && target < nums[m]
      : !(nums[m] < target && target <= nums[r]);

    steps.push({
      stepIndex: steps.length,
      title: leftSorted
        ? `Left half [${l}..${m}] is cleanly sorted (${nums[l]}..${nums[m]})`
        : `Right half [${m}..${r}] is cleanly sorted (${nums[m]}..${nums[r]})`,
      explanation: targetInLeft
        ? `Target ${target} fits inside the left region, so eliminate the right half.`
        : `Target ${target} belongs to the right region, so eliminate the left half.`,
      beginnerText: `In a rotated array, AT LEAST ONE side of the middle (${nums[m]}) is still cleanly sorted! Check whether ${target} fits inside that sorted side — if yes go there, otherwise search the other side.`,
      activeCodeLines: leftSorted ? [5, 6] : [8, 9],
      state: {
        elements,
        windowRange: [l, r],
        discardedRanges: [...discarded],
        auxLabel: `${leftSorted ? "Left" : "Right"} half sorted · go ${targetInLeft ? "left" : "right"}`,
      },
      highlights: [
        { id: `el-${l}`, role: "active", label: "L" },
        { id: `el-${m}`, role: "compare", label: `mid (${nums[m]})` },
        { id: `el-${r}`, role: "active", label: "R" },
      ],
      variables: { left: l, mid: m, right: r, target, leftSorted },
      metrics: { operations: ops, comparisons: ops },
    });

    if (targetInLeft) {
      discarded.push([m, r]);
      r = m - 1;
    } else {
      discarded.push([l, m]);
      l = m + 1;
    }
  }

  return {
    id: "search-rotated-sorted",
    label: "Rotated Half-Sorted Binary Search O(log n)",
    complexity: { time: "O(log n)", space: "O(1)" },
    code: [
      "let l = 0, r = nums.length - 1;",
      "while (l <= r) {",
      "  const m = (l + r) >> 1;",
      "  if (nums[m] === target) return m;",
      "  if (nums[l] <= nums[m]) {",
      "    if (nums[l] <= target && target < nums[m]) r = m - 1; else l = m + 1;",
      "  } else {",
      "    if (nums[m] < target && target <= nums[r]) l = m + 1; else r = m - 1;",
      "  }",
      "}",
    ],
    steps,
  };
}

export function generateSearchRangeTrace(
  rawNums: number[],
  target: number
): VisualTrace<ArrayPointerState> {
  const nums = [...(rawNums.length >= 2 ? rawNums : [5, 7, 7, 8, 8, 10])]
    .slice(0, 12)
    .sort((a, b) => a - b);
  const elements = nums.map((value, index) => ({
    id: `el-${index}`,
    value,
    index,
  }));
  const steps: VisualStep<ArrayPointerState>[] = [];

  const firstIdx = nums.indexOf(target);
  const lastIdx = nums.lastIndexOf(target);

  steps.push({
    stepIndex: 0,
    title: `Find First & Last Position of ${target}`,
    explanation: `Run Binary Search twice: first biasing Left whenever nums[mid] === ${target}, then biasing Right to locate both endpoints.`,
    beginnerText: `Think of searching twice: once sliding as far LEFT as possible while staying on ${target}, then sliding as far RIGHT as possible!`,
    activeCodeLines: [1, 2],
    state: { elements, auxLabel: `Target = ${target}` },
    highlights: [],
    variables: { target },
    metrics: { operations: 0 },
  });

  if (firstIdx !== -1) {
    steps.push({
      stepIndex: 1,
      title: `Left Boundary Found at index ${firstIdx}`,
      explanation: `Even when we find ${target}, keep checking left (r = mid - 1) until reaching the very first occurrence at index ${firstIdx}.`,
      beginnerText: `Found the leftmost ${target} at index ${firstIdx} by continuing left after matching!`,
      activeCodeLines: [4, 5],
      state: {
        elements,
        windowRange: [0, firstIdx],
        auxLabel: `Left bound = ${firstIdx}`,
      },
      highlights: [{ id: `el-${firstIdx}`, role: "active", label: "First" }],
      variables: { leftBound: firstIdx },
      metrics: { operations: 1 },
    });

    steps.push({
      stepIndex: 2,
      title: `Range Complete: [${firstIdx}, ${lastIdx}]`,
      explanation: `Right-biased search locks onto index ${lastIdx}. Final range is [${firstIdx}, ${lastIdx}].`,
      beginnerText: `Second search locked onto the rightmost ${target} at index ${lastIdx}. So ${target} spans indices [${firstIdx}, ${lastIdx}]!`,
      activeCodeLines: [6],
      state: {
        elements,
        windowRange: [firstIdx, lastIdx],
        auxLabel: `Range = [${firstIdx}, ${lastIdx}]`,
      },
      highlights: [
        { id: `el-${firstIdx}`, role: "success", label: "First" },
        { id: `el-${lastIdx}`, role: "success", label: "Last" },
      ],
      variables: { first: firstIdx, last: lastIdx, result: `[${firstIdx}, ${lastIdx}]` },
      metrics: { operations: 2 },
    });
  } else {
    steps.push({
      stepIndex: 1,
      title: `${target} Not Present -> [-1, -1]`,
      explanation: `Target ${target} does not appear in the array. Return [-1, -1].`,
      activeCodeLines: [6],
      state: { elements, auxLabel: `Result = [-1, -1]` },
      highlights: elements.map((e) => ({ id: e.id, role: "dim" })),
      variables: { result: "[-1, -1]" },
      metrics: { operations: 1 },
    });
  }

  return {
    id: "find-first-last-position",
    label: "Dual Boundary Binary Search O(log n)",
    complexity: { time: "O(log n)", space: "O(1)" },
    code: [
      "const findBound = (leftBias) => {",
      "  let l = 0, r = nums.length - 1, ans = -1;",
      "  while (l <= r) {",
      "    const m = (l + r) >> 1;",
      "    if (nums[m] === target) { ans = m; if (leftBias) r = m - 1; else l = m + 1; }",
      "    else if (nums[m] < target) l = m + 1; else r = m - 1;",
      "  } return ans;",
      "};",
    ],
    steps,
  };
}

export function generateRemoveDuplicatesSortedTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const nums = [...(rawNums.length >= 2 ? rawNums : [0, 0, 1, 1, 1, 2, 2, 3])]
    .slice(0, 10)
    .sort((a, b) => a - b);
  const steps: VisualStep<ArrayPointerState>[] = [];

  const arr = [...nums];
  let w = 1;
  const makeEls = () =>
    arr.map((value, index) => ({ id: `el-${index}`, value, index }));

  steps.push({
    stepIndex: 0,
    title: "Initialize Write Pointer at Index 1",
    explanation: `Index 0 (${arr[0]}) is always unique. Fast scanner 'r' reads ahead while slow 'w' marks the next empty unique slot.`,
    beginnerText: `Think of two people reading a sorted list: Reader runs ahead looking for a brand-new number, and Writer copies each new unique number into the clean front zone!`,
    activeCodeLines: [1],
    state: { elements: makeEls(), auxLabel: `Unique boundary w = 1` },
    highlights: [{ id: "el-0", role: "success", label: "unique" }],
    variables: { write: 1, uniqueCount: 1 },
    metrics: { operations: 0 },
  });

  for (let r = 1; r < arr.length; r++) {
    const isNew = arr[r] !== arr[r - 1];
    if (isNew) {
      arr[w] = arr[r];
      const placed = w;
      w++;
      steps.push({
        stepIndex: steps.length,
        title: `New Unique Value ${arr[placed]} -> Copy to slot ${placed}`,
        explanation: `${arr[r]} differs from previous ${nums[r - 1]}, so place ${arr[r]} at index ${placed} and advance write=${w}.`,
        beginnerText: `Found a new number ${arr[placed]}! Copy it into slot ${placed} so the first ${w} slots hold only unique values.`,
        activeCodeLines: [3, 4],
        state: {
          elements: makeEls(),
          windowRange: [0, placed],
          compareArc: r !== placed ? [r, placed] : null,
          auxLabel: `Unique prefix [0..${placed}] (k = ${w})`,
        },
        highlights: [
          { id: `el-${placed}`, role: "success", label: `write=${placed}` },
          { id: `el-${r}`, role: "active", label: "read" },
        ],
        variables: { read: r, write: w, copied: arr[placed], k: w },
        metrics: { operations: r },
      });
    } else {
      steps.push({
        stepIndex: steps.length,
        title: `Skip Duplicate ${nums[r]} at index ${r}`,
        explanation: `${nums[r]} matches previous ${nums[r - 1]}, so skip without writing.`,
        beginnerText: `${nums[r]} is a repeat of ${nums[r - 1]} — leave Writer where it is and skip!`,
        activeCodeLines: [2],
        state: {
          elements: makeEls(),
          windowRange: [0, w - 1],
          auxLabel: `Skip duplicate ${nums[r]} · k stays ${w}`,
        },
        highlights: [{ id: `el-${r}`, role: "dim", label: "dup" }],
        variables: { read: r, write: w, k: w },
        metrics: { operations: r },
      });
    }
  }

  return {
    id: "remove-duplicates-sorted",
    label: "Slow/Fast Two-Pointer Overwrite O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let w = 1;",
      "for (let r = 1; r < nums.length; r++) {",
      "  if (nums[r] !== nums[r - 1]) {",
      "    nums[w++] = nums[r];",
      "  }",
      "}",
      "return w;",
    ],
    steps,
  };
}

export function generateAddTwoNumbersTrace(
  rawA: number[],
  rawB: number[]
): VisualTrace<LinkedStructureState> {
  const a = (rawA.length > 0 ? rawA : [2, 4, 3]).slice(0, 5);
  const b = (rawB.length > 0 ? rawB : [5, 6, 4]).slice(0, 5);
  const maxLen = Math.max(a.length, b.length);
  const outDigits: string[] = [];
  const steps: VisualStep<LinkedStructureState>[] = [];
  let carry = 0;

  for (let i = 0; i < maxLen || carry > 0; i++) {
    const da = i < a.length ? a[i] : 0;
    const db = i < b.length ? b[i] : 0;
    const sum = da + db + carry;
    const nextCarry = Math.floor(sum / 10);
    const digit = sum % 10;
    outDigits.push(String(digit));

    steps.push({
      stepIndex: steps.length,
      title: `Column ${i}: ${da} + ${db} + carry(${carry}) = ${sum} -> write ${digit}, carry ${nextCarry}`,
      explanation: `Digits are stored in reverse order so heads align at the ones place: ${da} + ${db} + ${carry} = ${sum} creates node '${digit}' with carry ${nextCarry}.`,
      beginnerText: `Just like grade-school addition from ones to tens: ${da} + ${db} + previous carry ${carry} = ${sum}. Write ${digit} as the next node and carry ${nextCarry} forward!`,
      activeCodeLines: [2, 3, 4],
      state: {
        kind: "linked-list",
        nodes: outDigits.map((v, idx) => ({
          id: `sum-${idx}`,
          value: v,
          subLabel: `10^${idx}`,
        })),
        pointers: [{ nodeId: `sum-${outDigits.length - 1}`, label: `carry=${nextCarry}` }],
        operationTag: `${da} + ${db} + c${carry} = ${sum}`,
      },
      highlights: [{ id: `sum-${outDigits.length - 1}`, role: "success" }],
      variables: { column: i, da, db, prevCarry: carry, sum, digit, nextCarry },
      metrics: { operations: i + 1 },
    });

    carry = nextCarry;
  }

  return {
    id: "add-two-numbers-lists",
    label: "Column-by-Column Linked List Addition O(max(m,n))",
    complexity: { time: "O(max(m,n))", space: "O(max(m,n))" },
    code: [
      "let carry = 0;",
      "while (l1 || l2 || carry) {",
      "  const sum = (l1?.val ?? 0) + (l2?.val ?? 0) + carry;",
      "  tail.next = new ListNode(sum % 10); carry = Math.floor(sum / 10);",
      "}",
    ],
    steps,
  };
}

export function generateGenerateParenthesesTrace(): VisualTrace<TreeGraphState> {
  const nodes = [
    { id: "root", label: '""', x: 250, y: 35 },
    { id: "o", label: "(", x: 160, y: 115 },
    { id: "oo", label: "((", x: 95, y: 195 },
    { id: "oc", label: "()", x: 240, y: 195 },
    { id: "oocc", label: "(())", x: 95, y: 275 },
    { id: "ococ", label: "()()", x: 240, y: 275 },
    { id: "bad", label: ") X", x: 365, y: 115 },
  ];
  const edges = [
    { id: "e1", from: "root", to: "o", directed: true },
    { id: "e2", from: "o", to: "oo", directed: true },
    { id: "e3", from: "o", to: "oc", directed: true },
    { id: "e4", from: "oo", to: "oocc", directed: true },
    { id: "e5", from: "oc", to: "ococ", directed: true },
    { id: "e6", from: "root", to: "bad", directed: true },
  ];

  return {
    id: "generate-parentheses-tree",
    label: "Backtracking Decision Tree (n = 2)",
    complexity: { time: "O(4^n / √n)", space: "O(n)" },
    code: [
      "function backtrack(cur, open, close) {",
      "  if (cur.length === 2 * n) return res.push(cur);",
      "  if (open < n) backtrack(cur + '(', open + 1, close);",
      "  if (close < open) backtrack(cur + ')', open, close + 1);",
      "}",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "Rule 1: Never Close More Than Opened",
        explanation: `Starting from empty string "", placing ")" first makes close (1) > open (0) — pruned immediately! Only "(" branches are valid.`,
        beginnerText: `Rule of valid brackets: you can never place a closing ")" unless an opening "(" is already waiting before it!`,
        activeCodeLines: [3],
        state: {
          nodes,
          edges,
          activeEdgeIds: ["e1", "e6"],
          frontierTitle: "Rules",
          frontierItems: ["open < 2", "close < open"],
          visitedOrder: ['""', "("],
        },
        highlights: [
          { id: "o", role: "success" },
          { id: "bad", role: "error" },
        ],
        variables: { n: 2, open: 1, close: 0 },
        metrics: { operations: 1 },
      },
      {
        stepIndex: 1,
        title: "Branch Two Valid Paths: (( and ()",
        explanation: `From "(", we can either open again ("((") since open=1 < 2, or close ("()") since close=0 < open=1.`,
        beginnerText: `From "(", both adding another "(" or closing with ")" keep everything balanced — generating two valid branches!`,
        activeCodeLines: [3, 4],
        state: {
          nodes,
          edges,
          activeEdgeIds: ["e2", "e3"],
          frontierTitle: "Valid Prefixes",
          frontierItems: ["((", "()"],
          visitedOrder: ['""', "(", "((", "()"],
        },
        highlights: [
          { id: "oo", role: "active" },
          { id: "oc", role: "active" },
        ],
        variables: { paths: "(( , ()" },
        metrics: { operations: 2 },
      },
      {
        stepIndex: 2,
        title: 'Complete All Balanced Strings: "(())" and "()()"',
        explanation: `Completing both branches yields the 2 valid combinations for n = 2: ["(())", "()()"].`,
        beginnerText: `Finish closing the open brackets and we collect all valid strings: "(())" and "()()"!`,
        activeCodeLines: [2],
        state: {
          nodes,
          edges,
          activeEdgeIds: ["e4", "e5"],
          frontierTitle: "Completed Output",
          frontierItems: ["(())", "()()"],
          visitedOrder: ['""', "(", "((", "(())", "()", "()()"],
        },
        highlights: [
          { id: "oocc", role: "success" },
          { id: "ococ", role: "success" },
        ],
        variables: { result: '["(())", "()()"]' },
        metrics: { operations: 4 },
      },
    ],
  };
}
