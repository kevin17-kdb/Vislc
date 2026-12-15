import type {
  ArrayPointerState,
  LinkedStructureState,
  MatrixGridState,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";
import type { CharWindowStepState } from "./stackAndSubstring";

export function generateJumpGameTrace(rawNums: number[]): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length >= 2 ? rawNums : [2, 3, 1, 1, 4]).slice(0, 10);
  const elements = nums.map((value, index) => ({ id: `el-${index}`, value, index }));
  const steps: VisualStep<ArrayPointerState>[] = [];

  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) {
      steps.push({
        stepIndex: steps.length,
        title: `Stranded at index ${i}! Maximum reach stopped at ${reach}`,
        explanation: `We cannot step onto index ${i} because the farthest position reachable from [0..${i - 1}] is only index ${reach}. Return false!`,
        beginnerText: `We hit a wall! Even taking the biggest possible jumps from every tile before index ${i}, the farthest we could jump is index ${reach}.`,
        activeCodeLines: [3],
        state: { elements, windowRange: [0, reach], auxLabel: `Max reach ${reach} < ${i} (FALSE)` },
        highlights: [{ id: `el-${i}`, role: "error", label: "stuck" }],
        variables: { i, maxReach: reach, canReachEnd: false },
        metrics: { operations: i + 1 },
      });
      break;
    }

    reach = Math.max(reach, i + nums[i]);
    const reachedEnd = reach >= nums.length - 1;
    steps.push({
      stepIndex: steps.length,
      title: reachedEnd
        ? `At index ${i} (jump +${nums[i]}): Can Reach Final Index ${nums.length - 1}!`
        : `At index ${i} (jump +${nums[i]}): Expand Max Reach -> ${reach}`,
      explanation: `Standing on index ${i}, jumping +${nums[i]} reaches up to index ${i + nums[i]}. Farthest known reach is now ${reach}.`,
      beginnerText: `From slot ${i}, jump length is ${nums[i]} (reaching index ${i + nums[i]}). Our reachable zone now stretches all the way to ${reach}!`,
      activeCodeLines: [4],
      state: {
        elements,
        windowRange: [0, Math.min(nums.length - 1, reach)],
        auxLabel: `Max Reach = index ${reach}`,
      },
      highlights: [
        { id: `el-${i}`, role: reachedEnd ? "success" : "active", label: `+${nums[i]}` },
      ],
      variables: { i, jump: nums[i], maxReach: reach, goal: nums.length - 1 },
      metrics: { operations: i + 1 },
    });

    if (reachedEnd) break;
  }

  return {
    id: "jump-game-greedy",
    label: "Greedy Reach Horizon O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let reach = 0;",
      "for (let i = 0; i < nums.length; i++) {",
      "  if (i > reach) return false;",
      "  reach = Math.max(reach, i + nums[i]);",
      "}",
      "return true;",
    ],
    steps,
  };
}

export function generateMinWindowSubstringTrace(
  rawS: string,
  rawT: string
): VisualTrace<CharWindowStepState> {
  const s = (rawS.trim() || "ADOBECODEBANC").slice(0, 14);
  const t = (rawT.trim() || "ABC").slice(0, 5);
  const chars = s.split("");
  const need = new Map<string, number>();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);

  const have = new Map<string, number>();
  let formed = 0;
  const required = need.size;
  let l = 0;
  let bestLen = Infinity;
  let bestRange: [number, number] = [0, 0];
  const steps: VisualStep<CharWindowStepState>[] = [];

  for (let r = 0; r < chars.length; r++) {
    const c = chars[r];
    have.set(c, (have.get(c) ?? 0) + 1);
    if (need.has(c) && have.get(c) === need.get(c)) formed++;

    while (l <= r && formed === required) {
      if (r - l + 1 < bestLen) {
        bestLen = r - l + 1;
        bestRange = [l, r];
      }
      steps.push({
        stepIndex: steps.length,
        title: `Valid Window "${s.slice(l, r + 1)}" (len ${r - l + 1}) -> Shrink Left`,
        explanation: `Window "${s.slice(l, r + 1)}" contains all letters of "${t}". Record length and squeeze left pointer past '${chars[l]}' to find a shorter window.`,
        beginnerText: `"${s.slice(l, r + 1)}" holds every letter we need from "${t}"! Save it, then slide the left edge right to see if we can make it even tighter.`,
        activeCodeLines: [5, 6, 7],
        state: {
          variant: "longest-substring",
          chars,
          left: l,
          right: r,
          activeSet: t.split(""),
          duplicateIndex: null,
          bestRange: [...bestRange],
          bestLen,
        },
        highlights: [{ id: `ch-${l}`, role: "mutate" }],
        variables: { left: l, right: r, current: s.slice(l, r + 1), best: s.slice(bestRange[0], bestRange[1] + 1) },
        metrics: { operations: steps.length + 1 },
      });

      const leftCh = chars[l];
      have.set(leftCh, have.get(leftCh)! - 1);
      if (need.has(leftCh) && have.get(leftCh)! < need.get(leftCh)!) formed--;
      l++;
    }
  }

  if (steps.length === 0) {
    steps.push({
      stepIndex: 0,
      title: `No Valid Window Contains "${t}"`,
      explanation: `Scanned all characters without collecting every required letter of "${t}".`,
      activeCodeLines: [9],
      state: {
        variant: "longest-substring",
        chars,
        left: 0,
        right: chars.length - 1,
        activeSet: t.split(""),
        duplicateIndex: null,
        bestRange: [0, 0],
        bestLen: 0,
      },
      highlights: [],
      variables: { target: t, bestLen: 0 },
      metrics: { operations: 1 },
    });
  }

  return {
    id: "minimum-window-substring",
    label: "Expand-Until-Valid Then Shrink O(n)",
    complexity: { time: "O(|s| + |t|)", space: "O(|Σ|)" },
    code: [
      "while (r < s.length) {",
      "  addChar(s[r++]);",
      "  while (formed === required) {",
      "    updateBestWindow(l, r);",
      "    removeLeftChar(s[l++]);",
      "  }",
      "}",
    ],
    steps,
  };
}

export function generateSlidingWindowMaxDequeTrace(
  rawNums: number[],
  kParam: number
): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length >= 3 ? rawNums : [1, 3, -1, -3, 5, 3, 6, 7]).slice(0, 10);
  const k = Math.max(1, Math.min(nums.length, kParam || 3));
  const elements = nums.map((value, index) => ({ id: `el-${index}`, value, index }));
  const deque: number[] = [];
  const res: number[] = [];
  const steps: VisualStep<ArrayPointerState>[] = [];

  for (let i = 0; i < nums.length; i++) {
    if (deque.length > 0 && deque[0] <= i - k) deque.shift();
    while (deque.length > 0 && nums[deque[deque.length - 1]] <= nums[i]) deque.pop();
    deque.push(i);
    if (i >= k - 1) res.push(nums[deque[0]]);

    steps.push({
      stepIndex: steps.length,
      title:
        i >= k - 1
          ? `Window [${i - k + 1}..${i}] Max = ${nums[deque[0]]}`
          : `Warmup Window [${0}..${i}] (Deque Front = ${nums[deque[0]]})`,
      explanation: `Keep deque strictly decreasing by dropping smaller values from the back and expired indices < ${i - k + 1} from the front. Front element (${nums[deque[0]]}) is always the current max!`,
      beginnerText: `Kick out smaller trailing numbers from our candidate line since they can NEVER beat ${nums[i]} while ${nums[i]} is inside the window! The front stays our window winner (${nums[deque[0]]}).`,
      activeCodeLines: [3, 4, 5],
      state: {
        elements,
        windowRange: [Math.max(0, i - k + 1), i],
        auxLabel: `Deque Values: [${deque.map((idx) => nums[idx]).join(", ")}] | Out: [${res.join(", ")}]`,
      },
      highlights: [
        { id: `el-${deque[0]}`, role: "success", label: "WIN MAX" },
        ...(deque[0] !== i ? [{ id: `el-${i}`, role: "active" as const, label: "in" }] : []),
      ],
      variables: { i, k, dequeIndices: `[${deque.join(",")}]`, output: `[${res.join(",")}]` },
      metrics: { operations: i + 1 },
    });
  }

  return {
    id: "sliding-window-maximum",
    label: "Monotonic Decreasing Deque O(n)",
    complexity: { time: "O(n)", space: "O(k)" },
    code: [
      "const dq = [], res = [];",
      "for (let i = 0; i < nums.length; i++) {",
      "  if (dq[0] <= i - k) dq.shift();",
      "  while (dq.length && nums[dq.at(-1)] <= nums[i]) dq.pop();",
      "  dq.push(i);",
      "  if (i >= k - 1) res.push(nums[dq[0]]);",
      "}",
    ],
    steps,
  };
}

export function generateLisTailsTrace(rawNums: number[]): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length >= 2 ? rawNums : [10, 9, 2, 5, 3, 7, 101, 18]).slice(0, 10);
  const tails: number[] = [];
  const steps: VisualStep<ArrayPointerState>[] = [];

  for (let i = 0; i < nums.length; i++) {
    const x = nums[i];
    let l = 0;
    let r = tails.length;
    while (l < r) {
      const m = (l + r) >> 1;
      if (tails[m] < x) l = m + 1;
      else r = m;
    }
    const appended = l === tails.length;
    tails[l] = x;

    steps.push({
      stepIndex: steps.length,
      title: appended
        ? `Extend Patience Pile: Append ${x} (LIS Length = ${tails.length})`
        : `Replace tails[${l}] -> ${x} (Smaller Tail Improves Future Growth)`,
      explanation: appended
        ? `${x} is larger than all existing tails, increasing longest subsequence length to ${tails.length}!`
        : `Binary search finds first tail ≥ ${x} at slot ${l} and lowers it to ${x}, keeping room for smaller future extensions.`,
      beginnerText: appended
        ? `${x} beats every sequence end we have so far — add a new pile for length ${tails.length}!`
        : `Lower end slot ${l} down to ${x} so it's easier for upcoming numbers to beat it!`,
      activeCodeLines: [4, 5, 6],
      state: {
        elements: tails.map((val, idx) => ({ id: `el-${idx}`, value: val, index: idx })),
        auxLabel: `tails[] = [${tails.join(", ")}] -> LIS Len = ${tails.length}`,
      },
      highlights: [{ id: `el-${l}`, role: appended ? "success" : "mutate", label: `pos ${l}` }],
      variables: { incoming: x, slot: l, tails: `[${tails.join(", ")}]`, lisLength: tails.length },
      metrics: { operations: i + 1 },
    });
  }

  return {
    id: "longest-increasing-subsequence",
    label: "Patience Sorting Binary Search O(n log n)",
    complexity: { time: "O(n log n)", space: "O(n)" },
    code: [
      "const tails = [];",
      "for (const x of nums) {",
      "  const pos = lowerBound(tails, x);",
      "  tails[pos] = x;",
      "}",
      "return tails.length;",
    ],
    steps,
  };
}

export function generateTopKFrequentTrace(
  rawNums: number[],
  kParam: number
): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length >= 2 ? rawNums : [1, 1, 1, 2, 2, 3]).slice(0, 12);
  const k = Math.max(1, Math.min(nums.length, kParam || 2));
  const freq = new Map<number, number>();
  for (const x of nums) freq.set(x, (freq.get(x) ?? 0) + 1);
  const sorted = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]);

  return {
    id: "top-k-frequent-buckets",
    label: "Frequency Count + Bucket Selection O(n)",
    complexity: { time: "O(n)", space: "O(n)" },
    code: [
      "const freq = countFrequencies(nums);",
      "const buckets = groupIntoFrequencyBuckets(freq);",
      "return pickTopKFromHighestBuckets(buckets, k);",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "Count Frequency of Every Distinct Value",
        explanation: `Counts: ${sorted.map(([v, c]) => `${v} occurs ${c}×`).join(", ")}.`,
        beginnerText: `First tally how many times each number appears: ${sorted.map(([v, c]) => `${v} (${c}×)`).join(", ")}.`,
        activeCodeLines: [1],
        state: {
          elements: nums.map((v, i) => ({ id: `el-${i}`, value: v, index: i })),
          auxLabel: `Frequency Map: ${sorted.map(([v, c]) => `${v}→${c}`).join("  ")}`,
        },
        highlights: [],
        variables: { distinctCount: sorted.length, k },
        metrics: { operations: nums.length },
      },
      {
        stepIndex: 1,
        title: `Pick Top k = ${k} Most Frequent Elements`,
        explanation: `Walk frequency buckets from highest count downward picking top ${k}: [${sorted.slice(0, k).map(([v]) => v).join(", ")}].`,
        beginnerText: `Grab the ${k} tallest frequency counts directly -> [${sorted.slice(0, k).map(([v]) => v).join(", ")}]!`,
        activeCodeLines: [2, 3],
        state: {
          elements: sorted.map(([val, cnt], idx) => ({
            id: `el-${idx}`,
            value: `${val} (${cnt}×)`,
            index: idx,
          })),
          windowRange: [0, Math.min(k - 1, sorted.length - 1)],
          auxLabel: `Top ${k}: [${sorted.slice(0, k).map(([v]) => v).join(", ")}]`,
        },
        highlights: sorted.slice(0, k).map((_, idx) => ({
          id: `el-${idx}`,
          role: "success" as const,
          label: `#${idx + 1}`,
        })),
        variables: { topK: `[${sorted.slice(0, k).map(([v]) => v).join(", ")}]` },
        metrics: { operations: nums.length + k },
      },
    ],
  };
}

export function generateLinkedCycleFloydTrace(): VisualTrace<LinkedStructureState> {
  const nodes = ["3", "2", "0", "-4"].map((v, i) => ({
    id: `n-${i}`,
    value: v,
    subLabel: i === 3 ? "-> idx 1" : `idx ${i}`,
  }));

  return {
    id: "linked-list-cycle-floyd",
    label: "Floyd Tortoise & Hare O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let slow = head, fast = head;",
      "while (fast && fast.next) {",
      "  slow = slow.next;",
      "  fast = fast.next.next;",
      "  if (slow === fast) return true;",
      "}",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "Start Tortoise (+1) and Hare (+2) at Head (3)",
        explanation: "Because -4 loops back to index 1 (node 2), a fast (+2) runner will eventually lap a slow (+1) runner inside the cycle.",
        beginnerText: "If there's a circular track, a faster runner ALWAYS catches up to the slower runner!",
        activeCodeLines: [1],
        state: {
          kind: "linked-list",
          nodes,
          pointers: [
            { nodeId: "n-0", label: "slow" },
            { nodeId: "n-0", label: "fast" },
          ],
          operationTag: "Cycle: -4 points back -> 2",
        },
        highlights: [{ id: "n-0", role: "active" }],
        variables: { slow: "3", fast: "3" },
        metrics: { operations: 0 },
      },
      {
        stepIndex: 1,
        title: "Step 1: slow -> 2 (+1), fast -> 0 (+2)",
        explanation: "Fast jumped twice forward to 0; Slow stepped once to 2.",
        activeCodeLines: [3, 4],
        state: {
          kind: "linked-list",
          nodes,
          pointers: [
            { nodeId: "n-1", label: "slow" },
            { nodeId: "n-2", label: "fast" },
          ],
          operationTag: "Gap closing inside cycle",
        },
        highlights: [
          { id: "n-1", role: "active" },
          { id: "n-2", role: "compare" },
        ],
        variables: { slow: "2", fast: "0" },
        metrics: { operations: 1 },
      },
      {
        stepIndex: 2,
        title: "Step 3: Collision! Both Land on Node (-4) -> Cycle Confirmed",
        explanation: "Fast lapped inside the loop and collided with Slow at -4! Return true.",
        beginnerText: "Both runners met on the exact same node (-4)! That proves a loop exists!",
        activeCodeLines: [5],
        state: {
          kind: "linked-list",
          nodes,
          pointers: [{ nodeId: "n-3", label: "MEET (CYCLE)" }],
          operationTag: "slow === fast -> TRUE",
        },
        highlights: [{ id: "n-3", role: "success" }],
        variables: { slow: "-4", fast: "-4", hasCycle: true },
        metrics: { operations: 3 },
      },
    ],
  };
}

export function generateBacktrackingComboOrPermuteTrace(
  kind: "combo" | "permute" | "phone" | "sudoku"
): VisualTrace<TreeGraphState> {
  if (kind === "phone") {
    return {
      id: "letter-combinations-phone",
      label: "Digit-to-Letter Backtracking O(4^n)",
      complexity: { time: "O(4^n)", space: "O(n)" },
      code: [
        "const map = { '2': 'abc', '3': 'def' };",
        "function dfs(i, cur) {",
        "  if (i === digits.length) return res.push(cur);",
        "  for (const ch of map[digits[i]]) dfs(i + 1, cur + ch);",
        "}",
      ],
      steps: [
        {
          stepIndex: 0,
          title: 'Branch Digit "2" -> a, b, c',
          explanation: 'First phone key "2" branches into "a", "b", "c".',
          activeCodeLines: [4],
          state: {
            nodes: [
              { id: "r", label: '""', x: 240, y: 40 },
              { id: "a", label: '"a"', x: 110, y: 130 },
              { id: "b", label: '"b"', x: 240, y: 130 },
              { id: "c", label: '"c"', x: 370, y: 130 },
            ],
            edges: [
              { id: "ra", from: "r", to: "a", directed: true },
              { id: "rb", from: "r", to: "b", directed: true },
              { id: "rc", from: "r", to: "c", directed: true },
            ],
            frontierTitle: 'Digits "23"',
            frontierItems: ["a", "b", "c"],
            visitedOrder: ["a", "b", "c"],
          },
          highlights: [{ id: "a", role: "active" }],
          variables: { digit: 2, choices: "abc" },
          metrics: { operations: 1 },
        },
        {
          stepIndex: 1,
          title: 'Append Key "3" (d, e, f) -> Complete 9 Combinations',
          explanation: 'Extending "a", "b", "c" with d/e/f generates ["ad","ae","af","bd","be","bf","cd","ce","cf"].',
          activeCodeLines: [3, 4],
          state: {
            nodes: [
              { id: "r", label: '""', x: 240, y: 35 },
              { id: "a", label: '"a"', x: 120, y: 110 },
              { id: "ad", label: '"ad"', x: 60, y: 200 },
              { id: "ae", label: '"ae"', x: 125, y: 200 },
              { id: "af", label: '"af"', x: 190, y: 200 },
              { id: "b", label: '"b..."', x: 290, y: 110 },
              { id: "c", label: '"c..."', x: 390, y: 110 },
            ],
            edges: [
              { id: "ra", from: "r", to: "a", directed: true },
              { id: "ad", from: "a", to: "ad", directed: true },
              { id: "ae", from: "a", to: "ae", directed: true },
              { id: "af", from: "a", to: "af", directed: true },
              { id: "rb", from: "r", to: "b", directed: true },
              { id: "rc", from: "r", to: "c", directed: true },
            ],
            activeEdgeIds: ["ad", "ae", "af"],
            frontierTitle: "Generated",
            frontierItems: ["ad", "ae", "af", "bd..cf"],
            visitedOrder: ["ad", "ae", "af"],
          },
          highlights: [
            { id: "ad", role: "success" },
            { id: "ae", role: "success" },
            { id: "af", role: "success" },
          ],
          variables: { totalCount: 9 },
          metrics: { operations: 9 },
        },
      ],
    };
  }

  return {
    id: `${kind}-tree`,
    label:
      kind === "combo"
        ? "Combination Sum Decision Tree"
        : "Backtracking Choice Tree",
    complexity: { time: "Exponential Pruning", space: "O(depth)" },
    code: [
      "function dfs(idx, cur, rem) {",
      "  if (rem === 0) return res.push([...cur]);",
      "  if (rem < 0 || idx >= n) return;",
      "  cur.push(nums[idx]); dfs(idx, cur, rem - nums[idx]);",
      "  cur.pop(); dfs(idx + 1, cur, rem);",
      "}",
    ],
    steps: [
      {
        stepIndex: 0,
        title: kind === "combo" ? "Target Remainder Tree (7 -> [2,2,3], [7])" : "Pick Unused Candidate & Recurse",
        explanation:
          kind === "combo"
            ? "Each branch either takes candidates[idx] subtracting from remainder, or skips to idx+1. Pruning negative remainders avoids wasted subtrees."
            : "Pick an unused element, recurse deeper, then pop (undo) on return so sibling permutations stay independent.",
        activeCodeLines: [1, 4],
        state: {
          nodes: [
            { id: "root", label: kind === "combo" ? "rem=7" : "[]", x: 240, y: 36 },
            { id: "n1", label: kind === "combo" ? "[2] rem=5" : "[1]", x: 130, y: 120 },
            { id: "n2", label: kind === "combo" ? "[2,2] rem=3" : "[1,2]", x: 130, y: 205 },
            { id: "n3", label: kind === "combo" ? "[2,2,3] ✓" : "[1,2,3] ✓", x: 130, y: 285 },
            { id: "n4", label: kind === "combo" ? "[7] ✓" : "[2,1,3] ✓", x: 350, y: 120 },
          ],
          edges: [
            { id: "e1", from: "root", to: "n1", directed: true },
            { id: "e2", from: "n1", to: "n2", directed: true },
            { id: "e3", from: "n2", to: "n3", directed: true },
            { id: "e4", from: "root", to: "n4", directed: true },
          ],
          activeEdgeIds: ["e1", "e2", "e3", "e4"],
          frontierTitle: "Valid Results",
          frontierItems: kind === "combo" ? ["[2,2,3]", "[7]"] : ["[1,2,3]", "..."],
          visitedOrder: ["n1", "n2", "n3", "n4"],
        },
        highlights: [
          { id: "n3", role: "success" },
          { id: "n4", role: "success" },
        ],
        variables: { status: "Pruned & Validated" },
        metrics: { operations: 4 },
      },
    ],
  };
}

export function generateSudokuGridTrace(): VisualTrace<MatrixGridState> {
  return {
    id: "valid-sudoku-check",
    label: "Row / Column / 3×3 Box Conflict Scan O(1)",
    complexity: { time: "O(81) = O(1)", space: "O(81) = O(1)" },
    code: [
      "const boxIdx = Math.floor(r / 3) * 3 + Math.floor(c / 3);",
      "if (rows[r].has(val) || cols[c].has(val) || boxes[boxIdx].has(val)) return false;",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "Verify Unique Digits per Row, Column, and 3×3 Sub-box",
        explanation: `Each filled cell registers its digit inside 3 sets: row r, col c, and sub-box floor(r/3)*3 + floor(c/3).`,
        beginnerText: `Every number 1–9 can appear at most ONCE in its row, ONCE in its column, and ONCE in its 3×3 block!`,
        activeCodeLines: [1, 2],
        state: {
          rowLabels: ["R0", "R1", "R2"],
          colLabels: ["C0", "C1", "C2"],
          cells: [
            { id: "s00", row: 0, col: 0, value: "5" },
            { id: "s01", row: 0, col: 1, value: "3" },
            { id: "s02", row: 0, col: 2, value: "." },
            { id: "s10", row: 1, col: 0, value: "6" },
            { id: "s11", row: 1, col: 1, value: "." },
            { id: "s12", row: 1, col: 2, value: "." },
            { id: "s20", row: 2, col: 0, value: "." },
            { id: "s21", row: 2, col: 1, value: "9" },
            { id: "s22", row: 2, col: 2, value: "8" },
          ],
          summaryText: "Box 0 valid: {5, 3, 6, 9, 8} all unique",
        },
        highlights: [
          { id: "s00", role: "success" },
          { id: "s01", role: "success" },
          { id: "s10", role: "success" },
          { id: "s21", role: "success" },
          { id: "s22", role: "success" },
        ],
        variables: { boxId: 0, conflicts: 0 },
        metrics: { operations: 5 },
      },
    ],
  };
}

export function generateDedicatedSqlTrace(
  slug: string,
  sqlText: string
): VisualTrace<MatrixGridState> {
  if (slug === "second-highest-salary") {
    return {
      id: "sql-second-highest",
      label: "SQL Distinct Salary + Offset NULL Edge Case",
      complexity: { time: "O(n log n)", space: "O(1)" },
      code: sqlText.split("\n"),
      steps: [
        {
          stepIndex: 0,
          title: "Deduplicate Salaries & Pick 2nd Highest (Or NULL)",
          explanation: `Using DISTINCT handles tied top salaries cleanly; wrapping in a scalar subquery ensures PostgreSQL returns NULL instead of 0 rows when fewer than 2 distinct salaries exist.`,
          activeCodeLines: [1, 2],
          state: {
            rowLabels: ["Emp 1", "Emp 2", "Emp 3"],
            colLabels: ["id", "salary", "Status"],
            cells: [
              { id: "a00", row: 0, col: 0, value: 1 },
              { id: "a01", row: 0, col: 1, value: 300 },
              { id: "a02", row: 0, col: 2, value: "Skipped (#1)" },
              { id: "a10", row: 1, col: 0, value: 2 },
              { id: "a11", row: 1, col: 1, value: 200 },
              { id: "a12", row: 1, col: 2, value: "SELECTED (#2)" },
              { id: "a20", row: 2, col: 0, value: 3 },
              { id: "a21", row: 2, col: 1, value: 100 },
              { id: "a22", row: 2, col: 2, value: "#3" },
            ],
            summaryText: "SecondHighestSalary = 200",
          },
          highlights: [{ id: "a11", role: "success", label: "OFFSET 1" }],
          variables: { SecondHighestSalary: 200 },
          metrics: { operations: 1 },
        },
      ],
    };
  }

  if (slug === "rising-temperature") {
    return {
      id: "sql-rising-temp",
      label: "SQL Self-Join Consecutive Date Comparison",
      complexity: { time: "O(n log n)", space: "O(n)" },
      code: sqlText.split("\n"),
      steps: [
        {
          stepIndex: 0,
          title: "Join Today's Row Against Yesterday (date - 1 day)",
          explanation: `Align each Weather record w1 with w2 where w1.recordDate = w2.recordDate + INTERVAL '1 day', then keep rows where w1.temperature > w2.temperature.`,
          activeCodeLines: [1, 2, 3],
          state: {
            rowLabels: ["Day 1->2", "Day 2->3", "Day 3->4"],
            colLabels: ["Date", "Temp", "Yesterday", "Warmer?"],
            cells: [
              { id: "w00", row: 0, col: 0, value: "Jan 02" },
              { id: "w01", row: 0, col: 1, value: 25 },
              { id: "w02", row: 0, col: 2, value: 10 },
              { id: "w03", row: 0, col: 3, value: "YES (id=2)" },
              { id: "w10", row: 1, col: 0, value: "Jan 03" },
              { id: "w11", row: 1, col: 1, value: 20 },
              { id: "w12", row: 1, col: 2, value: 25 },
              { id: "w13", row: 1, col: 3, value: "NO" },
              { id: "w20", row: 2, col: 0, value: "Jan 04" },
              { id: "w21", row: 2, col: 1, value: 30 },
              { id: "w22", row: 2, col: 2, value: 20 },
              { id: "w23", row: 2, col: 3, value: "YES (id=4)" },
            ],
            summaryText: "Returned IDs: [2, 4]",
          },
          highlights: [
            { id: "w03", role: "success" },
            { id: "w23", role: "success" },
          ],
          variables: { matchingIds: "[2, 4]" },
          metrics: { operations: 3 },
        },
      ],
    };
  }

  return {
    id: "sql-rank-scores",
    label: "SQL DENSE_RANK() Ties Without Gaps",
    complexity: { time: "O(n log n)", space: "O(n)" },
    code: sqlText.split("\n"),
    steps: [
      {
        stepIndex: 0,
        title: "Assign Continuous Dense Ranks on Tied Values",
        explanation: `DENSE_RANK() OVER (ORDER BY score DESC) assigns identical ranks to tied scores without skipping the next integer rank.`,
        activeCodeLines: [1, 2],
        state: {
          rowLabels: ["R1", "R2", "R3", "R4"],
          colLabels: ["score", "DENSE_RANK()"],
          cells: [
            { id: "d00", row: 0, col: 0, value: "4.00" },
            { id: "d01", row: 0, col: 1, value: 1 },
            { id: "d10", row: 1, col: 0, value: "4.00" },
            { id: "d11", row: 1, col: 1, value: 1 },
            { id: "d20", row: 2, col: 0, value: "3.85" },
            { id: "d21", row: 2, col: 1, value: 2 },
            { id: "d30", row: 3, col: 0, value: "3.65" },
            { id: "d31", row: 3, col: 1, value: 3 },
          ],
          summaryText: "Ties share rank 1; next score gets rank 2 (no gap)",
        },
        highlights: [
          { id: "d01", role: "success" },
          { id: "d11", role: "success" },
          { id: "d21", role: "active" },
        ],
        variables: { function: "DENSE_RANK()" },
        metrics: { operations: 4 },
      },
    ],
  };
}
