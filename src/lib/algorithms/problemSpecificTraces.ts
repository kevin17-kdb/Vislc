import type {
  ArrayPointerState,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export function generateThreeSumTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const nums = [...(rawNums.length >= 3 ? rawNums : [-1, 0, 1, 2, -1, -4])]
    .slice(0, 9)
    .sort((a, b) => a - b);
  const elements = nums.map((value, index) => ({
    id: `el-${index}`,
    value,
    index,
  }));
  const steps: VisualStep<ArrayPointerState>[] = [];
  const triplets: string[] = [];

  steps.push({
    stepIndex: 0,
    title: "Step 1: Sort Array First",
    explanation: `Sorted [${nums.join(", ")}] from smallest to largest. Sorting lets us squeeze L and R inward toward target sum 0 and skip duplicate numbers easily.`,
    beginnerText: `First we put the numbers in order from smallest to largest. That way, if our sum is too small we step Left right to grow it; if it's too big we step Right left to shrink it.`,
    intermediateText: `Sort in O(n log n); fix anchor i and reduce 3Sum to sorted Two Sum on [i+1 .. n-1].`,
    advancedText: `Ordered array monotonicity guarantees O(n²) two-pointer scan without hash sets, deduplicating adjacent equal values cleanly.`,
    activeCodeLines: [1],
    state: { elements, auxLabel: "Sorted ascending · triplets: []" },
    highlights: [],
    variables: { sorted: `[${nums.join(", ")}]`, triplets: "[]" },
    metrics: { operations: 1 },
  });

  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      steps.push({
        stepIndex: steps.length,
        title: `Skip Duplicate Anchor i=${i} (${nums[i]})`,
        explanation: `${nums[i]} is identical to the previous anchor ${nums[i - 1]}, so skipping avoids duplicate triplets.`,
        beginnerText: `We already tested ${nums[i]} as our starting anchor, so skip straight over it to prevent repeating an answer.`,
        activeCodeLines: [3],
        state: {
          elements,
          auxLabel: `Triplets found: ${triplets.join(", ") || "none yet"}`,
        },
        highlights: [{ id: `el-${i}`, role: "dim", label: "skip" }],
        variables: { i, skipped: nums[i], triplets: triplets.join(" ") || "[]" },
        metrics: { operations: steps.length + 1 },
      });
      continue;
    }

    let l = i + 1;
    let r = nums.length - 1;
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      const match = sum === 0;
      if (match) {
        triplets.push(`[${nums[i]}, ${nums[l]}, ${nums[r]}]`);
      }

      steps.push({
        stepIndex: steps.length,
        title: match
          ? `Match! ${nums[i]} + ${nums[l]} + ${nums[r]} = 0`
          : `Sum ${nums[i]} + ${nums[l]} + ${nums[r]} = ${sum} (${sum < 0 ? "< 0" : "> 0"})`,
        explanation: match
          ? `Found unique triplet [${nums[i]}, ${nums[l]}, ${nums[r]}]! Save it and move both L and R inward past duplicates.`
          : sum < 0
            ? `${sum} is smaller than 0, so move L right to pick a larger number.`
            : `${sum} is bigger than 0, so move R left to pick a smaller number.`,
        beginnerText: match
          ? `${nums[i]} + ${nums[l]} + ${nums[r]} equals 0! Add [${nums[i]}, ${nums[l]}, ${nums[r]}] to our results.`
          : sum < 0
            ? `${nums[i]} + ${nums[l]} + ${nums[r]} = ${sum} is too small, so push L to the right to increase the total.`
            : `${nums[i]} + ${nums[l]} + ${nums[r]} = ${sum} is too large, so pull R to the left to lower the total.`,
        activeCodeLines: match ? [6, 7] : sum < 0 ? [8] : [9],
        state: {
          elements,
          compareArc: [l, r],
          auxLabel: `${nums[i]} + ${nums[l]} + ${nums[r]} = ${sum} · Triplets: ${triplets.join(" ") || "none"}`,
        },
        highlights: [
          { id: `el-${i}`, role: "mutate", label: "anchor i" },
          { id: `el-${l}`, role: match ? "success" : "active", label: "L" },
          { id: `el-${r}`, role: match ? "success" : "compare", label: "R" },
        ],
        variables: {
          i,
          l,
          r,
          sum,
          triplets: triplets.join(" ") || "[]",
        },
        metrics: { operations: steps.length + 1 },
      });

      if (match) {
        l++;
        r--;
        while (l < r && nums[l] === nums[l - 1]) l++;
        while (l < r && nums[r] === nums[r + 1]) r--;
      } else if (sum < 0) {
        l++;
      } else {
        r--;
      }
    }
  }

  return {
    id: "three-sum-pointers",
    label: "Sort + Fixed Anchor Two Pointers O(n²)",
    complexity: { time: "O(n²)", space: "O(1)" },
    code: [
      "nums.sort((a, b) => a - b);",
      "for (let i = 0; i < nums.length - 2; i++) {",
      "  if (i > 0 && nums[i] === nums[i - 1]) continue;",
      "  let l = i + 1, r = nums.length - 1;",
      "  while (l < r) {",
      "    const sum = nums[i] + nums[l] + nums[r];",
      "    if (sum === 0) { res.push([nums[i], nums[l++], nums[r--]]); }",
      "    else if (sum < 0) l++;",
      "    else r--;",
      "  }",
      "}",
    ],
    steps,
  };
}

export function generateClimbStairsTrace(
  rawN: number
): VisualTrace<ArrayPointerState> {
  const n = Math.max(2, Math.min(10, Math.round(rawN) || 5));
  const dp = Array(n + 1).fill(0);
  dp[0] = 1;
  dp[1] = 1;

  const makeEls = () =>
    dp.map((val, idx) => ({
      id: `el-${idx}`,
      value: val,
      index: idx,
    }));

  const steps: VisualStep<ArrayPointerState>[] = [
    {
      stepIndex: 0,
      title: "Base Cases: Step 0 = 1 way, Step 1 = 1 way",
      explanation: `To reach step 0 or step 1 using hops of +1 or +2, there is exactly 1 way each. Every higher step sums the previous two steps!`,
      beginnerText: `You can reach any stair ONLY from 1 stair below (+1 step) or 2 stairs below (+2 steps). So ways(i) = ways(i-1) + ways(i-2)!`,
      activeCodeLines: [1, 2],
      state: {
        elements: makeEls(),
        barsMode: true,
        auxLabel: `Target: Step ${n} | ways(0)=1, ways(1)=1`,
      },
      highlights: [
        { id: "el-0", role: "success", label: "base" },
        { id: "el-1", role: "success", label: "base" },
      ],
      variables: { n, "dp[0]": 1, "dp[1]": 1 },
      metrics: { operations: 1 },
    },
  ];

  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
    steps.push({
      stepIndex: steps.length,
      title: `Step ${i}: ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]} ways`,
      explanation: `We can land on Step ${i} from Step ${i - 1} (${dp[i - 1]} ways) or jump over from Step ${i - 2} (${dp[i - 2]} ways), giving ${dp[i]} total paths.`,
      beginnerText: `From Step ${i - 1} (${dp[i - 1]} paths) + Step ${i - 2} (${dp[i - 2]} paths) = ${dp[i]} ways to reach Step ${i}!`,
      activeCodeLines: [4],
      state: {
        elements: makeEls(),
        barsMode: true,
        compareArc: [i - 2, i],
        auxLabel: `dp[${i}] = dp[${i - 1}] (${dp[i - 1]}) + dp[${i - 2}] (${dp[i - 2]}) = ${dp[i]}`,
      },
      highlights: [
        { id: `el-${i - 2}`, role: "compare", label: "i-2" },
        { id: `el-${i - 1}`, role: "active", label: "i-1" },
        { id: `el-${i}`, role: "success", label: `=${dp[i]}` },
      ],
      variables: { step: i, fromMinus1: dp[i - 1], fromMinus2: dp[i - 2], totalWays: dp[i] },
      metrics: { operations: i },
    });
  }

  return {
    id: "climbing-stairs-dp",
    label: "1D Bottom-Up DP Recurrence O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "const dp = [1, 1];",
      "for (let i = 2; i <= n; i++) {",
      "  dp[i] = dp[i - 1] + dp[i - 2];",
      "}",
      "return dp[n];",
    ],
    steps,
  };
}

export function generateInvertTreeTrace(): VisualTrace<TreeGraphState> {
  const nodesOriginal = [
    { id: "4", label: "4", x: 240, y: 40 },
    { id: "2", label: "2", x: 130, y: 120 },
    { id: "7", label: "7", x: 350, y: 120 },
    { id: "1", label: "1", x: 75, y: 205 },
    { id: "3", label: "3", x: 185, y: 205 },
    { id: "6", label: "6", x: 295, y: 205 },
    { id: "9", label: "9", x: 405, y: 205 },
  ];

  const baseEdges = [
    { id: "4-2", from: "4", to: "2" },
    { id: "4-7", from: "4", to: "7" },
    { id: "2-1", from: "2", to: "1" },
    { id: "2-3", from: "2", to: "3" },
    { id: "7-6", from: "7", to: "6" },
    { id: "7-9", from: "7", to: "9" },
  ];

  const swapSubtreesAtRoot = [
    { id: "4", label: "4", x: 240, y: 40 },
    { id: "7", label: "7", x: 130, y: 120 },
    { id: "2", label: "2", x: 350, y: 120 },
    { id: "6", label: "6", x: 75, y: 205 },
    { id: "9", label: "9", x: 185, y: 205 },
    { id: "1", label: "1", x: 295, y: 205 },
    { id: "3", label: "3", x: 405, y: 205 },
  ];

  const swapChildrenFinal = [
    { id: "4", label: "4", x: 240, y: 40 },
    { id: "7", label: "7", x: 130, y: 120 },
    { id: "2", label: "2", x: 350, y: 120 },
    { id: "9", label: "9", x: 75, y: 205 },
    { id: "6", label: "6", x: 185, y: 205 },
    { id: "3", label: "3", x: 295, y: 205 },
    { id: "1", label: "1", x: 405, y: 205 },
  ];

  const steps: VisualStep<TreeGraphState>[] = [
    {
      stepIndex: 0,
      title: "Inspect Original Binary Tree",
      explanation: `At every node we visit, swap its left child with its right child so the whole tree mirrors horizontally.`,
      beginnerText: `Imagine holding a mirror next to the tree: every left branch swaps sides with its right branch cleanly from top to bottom!`,
      activeCodeLines: [1, 2],
      state: {
        nodes: nodesOriginal,
        edges: baseEdges,
        frontierTitle: "Call Stack",
        frontierItems: ["invert(4)"],
        visitedOrder: [],
      },
      highlights: [{ id: "4", role: "active" }],
      variables: { currentNode: 4, action: "start at root" },
      metrics: { operations: 0 },
    },
    {
      stepIndex: 1,
      title: "Swap Root (4)'s Children: 2 <-> 7",
      explanation: `Swap node 4's left subtree (rooted at 2) and right subtree (rooted at 7), then recurse on both subtrees.`,
      beginnerText: `First swap 4's two branches: subtree 7 moves to the left, and subtree 2 moves to the right!`,
      activeCodeLines: [3, 4],
      state: {
        nodes: swapSubtreesAtRoot,
        edges: baseEdges,
        activeEdgeIds: ["4-2", "4-7"],
        frontierTitle: "Call Stack",
        frontierItems: ["invert(7)", "invert(2)"],
        visitedOrder: ["4"],
      },
      highlights: [
        { id: "4", role: "success" },
        { id: "7", role: "mutate" },
        { id: "2", role: "mutate" },
      ],
      variables: { currentNode: 4, swapped: "2 <-> 7" },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 2,
      title: "Mirror Both Child Subtrees (6<->9 and 1<->3)",
      explanation: `Inside subtree 7 swap 6 and 9; inside subtree 2 swap 1 and 3. The entire tree is now completely mirrored!`,
      beginnerText: `Now swap the leaf pairs: 9 swaps left of 6, and 3 swaps left of 1. The whole tree is mirrored!`,
      activeCodeLines: [4, 5],
      state: {
        nodes: swapChildrenFinal,
        edges: baseEdges,
        activeEdgeIds: ["2-1", "2-3", "7-6", "7-9"],
        frontierTitle: "Call Stack",
        frontierItems: [],
        visitedOrder: ["4", "7", "2"],
      },
      highlights: swapChildrenFinal.map((n) => ({ id: n.id, role: "success" })),
      variables: { swappedLeft: "9 <-> 6", swappedRight: "3 <-> 1", status: "Mirrored" },
      metrics: { operations: 3 },
    },
  ];

  return {
    id: "invert-binary-tree",
    label: "Recursive Left-Right Subtree Swap O(n)",
    complexity: { time: "O(n)", space: "O(h)" },
    code: [
      "function invertTree(root) {",
      "  if (!root) return null;",
      "  [root.left, root.right] = [root.right, root.left];",
      "  invertTree(root.left);",
      "  invertTree(root.right);",
      "  return root;",
      "}",
    ],
    steps,
  };
}
