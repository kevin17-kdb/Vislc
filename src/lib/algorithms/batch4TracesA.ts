import type {
  LinkedStructureState,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export interface PalindromeExpandStepState {
  chars: string[];
  centerLeft: number;
  centerRight: number;
  left: number;
  right: number;
  matching: boolean;
  bestRange: [number, number];
  bestText: string;
}

export interface ReverseIntegerStepState {
  original: number;
  remaining: number;
  poppedDigit: number | null;
  reversed: number;
  overflowRisk: boolean;
  formulaText: string;
}

export interface CommonPrefixStepState {
  words: string[];
  colIndex: number;
  prefix: string;
  mismatchRow: number | null;
  done: boolean;
}

export interface SpiralMatrixStepState {
  matrix: number[][];
  visited: boolean[][];
  currentCell: [number, number] | null;
  bounds: { top: number; bottom: number; left: number; right: number };
  output: number[];
  direction: "Right" | "Down" | "Left" | "Up" | "Done";
}

export interface MinStackStepState {
  values: number[];
  mins: number[];
  activeOp: string;
  currentMin: number | null;
}

export function generateLongestPalindromeTrace(
  rawStr: string
): VisualTrace<PalindromeExpandStepState> {
  const s = (rawStr.trim() || "babad").slice(0, 12);
  const chars = s.split("");
  const steps: VisualStep<PalindromeExpandStepState>[] = [];

  let bestRange: [number, number] = [0, 0];

  steps.push({
    stepIndex: 0,
    title: "Expand From Every Possible Center",
    explanation: `Every palindrome mirrors around its center (1 center character for odd length, 2 adjacent centers for even length). Expand outward while left === right.`,
    beginnerText: `Instead of checking all substrings blindly, put your fingers at a center character and step outward left and right together as long as the letters match!`,
    activeCodeLines: [1, 2],
    state: {
      chars,
      centerLeft: 0,
      centerRight: 0,
      left: 0,
      right: 0,
      matching: true,
      bestRange: [0, 0],
      bestText: chars[0] ?? "",
    },
    highlights: [],
    variables: { s, best: chars[0] ?? "" },
    metrics: { operations: 0 },
  });

  for (let c = 0; c < chars.length; c++) {
    for (const [cl, cr] of [
      [c, c],
      [c, c + 1],
    ] as [number, number][]) {
      if (cr >= chars.length) continue;
      let l = cl;
      let r = cr;
      while (l >= 0 && r < chars.length && chars[l] === chars[r]) {
        const len = r - l + 1;
        const bestLen = bestRange[1] - bestRange[0] + 1;
        const improved = len > bestLen;
        if (improved) bestRange = [l, r];

        steps.push({
          stepIndex: steps.length,
          title: improved
            ? `New Longest Palindrome "${s.slice(l, r + 1)}" (len ${len})`
            : `Symmetric Match '${chars[l]}' === '${chars[r]}' at [${l}..${r}]`,
          explanation: `'${chars[l]}' mirrors '${chars[r]}'. Keep expanding left to ${l - 1} and right to ${r + 1}.`,
          beginnerText: `Both sides match ('${chars[l]}' == '${chars[r]}')! "${s.slice(l, r + 1)}" is a valid palindrome${improved ? " — longest yet!" : "."}`,
          activeCodeLines: [4, 5],
          state: {
            chars,
            centerLeft: cl,
            centerRight: cr,
            left: l,
            right: r,
            matching: true,
            bestRange: [...bestRange],
            bestText: s.slice(bestRange[0], bestRange[1] + 1),
          },
          highlights: [
            { id: `el-${l}`, role: improved ? "success" : "active" },
            { id: `el-${r}`, role: improved ? "success" : "active" },
          ],
          variables: {
            center: cl === cr ? `${cl}` : `${cl},${cr}`,
            window: s.slice(l, r + 1),
            best: s.slice(bestRange[0], bestRange[1] + 1),
          },
          metrics: { operations: steps.length },
        });
        l--;
        r++;
      }

      if (l >= 0 && r < chars.length && chars[l] !== chars[r] && l !== cl) {
        steps.push({
          stepIndex: steps.length,
          title: `Mismatch '${chars[l]}' ≠ '${chars[r]}' -> Stop Center ${c}`,
          explanation: `Letters '${chars[l]}' and '${chars[r]}' differ, stopping outward expansion from center ${c}.`,
          beginnerText: `'${chars[l]}' doesn't match '${chars[r]}', so stop expanding from this center and try the next position.`,
          activeCodeLines: [6],
          state: {
            chars,
            centerLeft: cl,
            centerRight: cr,
            left: l,
            right: r,
            matching: false,
            bestRange: [...bestRange],
            bestText: s.slice(bestRange[0], bestRange[1] + 1),
          },
          highlights: [
            { id: `el-${l}`, role: "error" },
            { id: `el-${r}`, role: "error" },
          ],
          variables: { leftChar: chars[l], rightChar: chars[r], best: s.slice(bestRange[0], bestRange[1] + 1) },
          metrics: { operations: steps.length },
        });
      }
    }
  }

  return {
    id: "longest-palindromic-substring",
    label: "Expand Around Center O(n²)",
    complexity: { time: "O(n²)", space: "O(1)" },
    code: [
      "for (let c = 0; c < s.length; c++) {",
      "  expand(c, c);     // odd center",
      "  expand(c, c + 1); // even center",
      "}",
      "function expand(l, r) {",
      "  while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }",
      "}",
    ],
    steps,
  };
}

export function generateReverseIntegerTrace(
  rawNum: number
): VisualTrace<ReverseIntegerStepState> {
  const original = Number.isFinite(rawNum) ? Math.trunc(rawNum) : 1234;
  let x = original;
  let rev = 0;
  const INT_MAX = 2147483647;
  const INT_MIN = -2147483648;
  const steps: VisualStep<ReverseIntegerStepState>[] = [];

  steps.push({
    stepIndex: 0,
    title: `Start Digit Pop/Push for x = ${original}`,
    explanation: `Extract the rightmost digit using x % 10, shrink x with Math.trunc(x / 10), and append into rev = rev * 10 + digit (checking 32-bit bounds).`,
    beginnerText: `Pull digits off the back of ${original} one by one using modulo 10 (% 10), and glue them onto the back of our reversed number!`,
    activeCodeLines: [1, 2],
    state: {
      original,
      remaining: x,
      poppedDigit: null,
      reversed: 0,
      overflowRisk: false,
      formulaText: `x = ${x} | rev = 0`,
    },
    highlights: [],
    variables: { x, rev: 0 },
    metrics: { operations: 0 },
  });

  while (x !== 0) {
    const digit = x % 10;
    const nextX = Math.trunc(x / 10);
    const overflow =
      rev > Math.trunc(INT_MAX / 10) ||
      (rev === Math.trunc(INT_MAX / 10) && digit > 7) ||
      rev < Math.trunc(INT_MIN / 10) ||
      (rev === Math.trunc(INT_MIN / 10) && digit < -8);

    if (overflow) {
      steps.push({
        stepIndex: steps.length,
        title: "32-bit Overflow Detected -> Return 0",
        explanation: `Multiplying ${rev} by 10 and adding ${digit} exceeds signed 32-bit integer limits. Return 0 cleanly before overflowing.`,
        activeCodeLines: [5],
        state: {
          original,
          remaining: x,
          poppedDigit: digit,
          reversed: 0,
          overflowRisk: true,
          formulaText: "INT32 Overflow -> 0",
        },
        highlights: [],
        variables: { x, digit, overflow: true },
        metrics: { operations: steps.length },
      });
      break;
    }

    const nextRev = rev * 10 + digit;
    steps.push({
      stepIndex: steps.length,
      title: `Pop ${digit} -> Build ${rev} × 10 + (${digit}) = ${nextRev}`,
      explanation: `${x} % 10 gives ${digit}. Chop off ${digit} leaving ${nextX}, and compute ${rev} × 10 + ${digit} = ${nextRev}.`,
      beginnerText: `Pop off the last digit (${digit}), leaving ${nextX}. Multiply previous reversed value (${rev}) by 10 and add ${digit} -> ${nextRev}!`,
      activeCodeLines: [3, 4, 6],
      state: {
        original,
        remaining: nextX,
        poppedDigit: digit,
        reversed: nextRev,
        overflowRisk: false,
        formulaText: `${rev} × 10 + ${digit} = ${nextRev}`,
      },
      highlights: [],
      variables: { poppedDigit: digit, remainingX: nextX, reversed: nextRev },
      metrics: { operations: steps.length },
    });

    rev = nextRev;
    x = nextX;
  }

  return {
    id: "reverse-integer-math",
    label: "Modulo 10 Pop & Overflow Check O(log₁₀ n)",
    complexity: { time: "O(log₁₀ n)", space: "O(1)" },
    code: [
      "let rev = 0;",
      "while (x !== 0) {",
      "  const pop = x % 10;",
      "  x = Math.trunc(x / 10);",
      "  if (willOverflow32Bit(rev, pop)) return 0;",
      "  rev = rev * 10 + pop;",
      "}",
    ],
    steps,
  };
}

export function generateCommonPrefixTrace(
  rawWords: string
): VisualTrace<CommonPrefixStepState> {
  const words = rawWords
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);
  const safe = words.length >= 2 ? words : ["flower", "flow", "flight"];
  const minLen = Math.min(...safe.map((w) => w.length));
  const steps: VisualStep<CommonPrefixStepState>[] = [];
  let prefix = "";

  for (let c = 0; c < minLen; c++) {
    const ch = safe[0][c];
    const mismatchIdx = safe.findIndex((w) => w[c] !== ch);
    if (mismatchIdx !== -1) {
      steps.push({
        stepIndex: steps.length,
        title: `Column ${c} Mismatch ('${ch}' ≠ '${safe[mismatchIdx][c]}') -> Stop`,
        explanation: `Word "${safe[mismatchIdx]}" has '${safe[mismatchIdx][c]}' at column ${c} instead of '${ch}'. Shared prefix stops at "${prefix}".`,
        beginnerText: `Look straight down column ${c}: "${safe[mismatchIdx]}" breaks the streak with '${safe[mismatchIdx][c]}' instead of '${ch}', so our longest shared prefix is "${prefix}"!`,
        activeCodeLines: [4, 5],
        state: {
          words: safe,
          colIndex: c,
          prefix,
          mismatchRow: mismatchIdx,
          done: true,
        },
        highlights: [],
        variables: { column: c, prefix: `"${prefix}"`, mismatchWord: safe[mismatchIdx] },
        metrics: { operations: c + 1 },
      });
      break;
    }

    prefix += ch;
    steps.push({
      stepIndex: steps.length,
      title: `Column ${c}: All Words Start With '${ch}' -> "${prefix}"`,
      explanation: `Every word shares '${ch}' at position ${c}. Grow common prefix to "${prefix}".`,
      beginnerText: `Column ${c} matches across every word ('${ch}')! Grow the green shared prefix to "${prefix}".`,
      activeCodeLines: [2, 3],
      state: {
        words: safe,
        colIndex: c,
        prefix,
        mismatchRow: null,
        done: c === minLen - 1,
      },
      highlights: [],
      variables: { column: c, char: ch, prefix: `"${prefix}"` },
      metrics: { operations: c + 1 },
    });
  }

  return {
    id: "longest-common-prefix-cols",
    label: "Vertical Column Scanning O(S)",
    complexity: { time: "O(S)", space: "O(1)" },
    code: [
      "for (let c = 0; c < strs[0].length; c++) {",
      "  const ch = strs[0][c];",
      "  for (const w of strs)",
      "    if (c >= w.length || w[c] !== ch) return strs[0].slice(0, c);",
      "}",
    ],
    steps:
      steps.length > 0
        ? steps
        : [
            {
              stepIndex: 0,
              title: "Prefix Empty",
              explanation: "At least one string is empty.",
              activeCodeLines: [1],
              state: { words: safe, colIndex: 0, prefix: "", mismatchRow: 0, done: true },
              highlights: [],
              variables: { prefix: '""' },
              metrics: { operations: 0 },
            },
          ],
  };
}

export function generateRemoveNthNodeTrace(
  rawVals: string[],
  nParam: number
): VisualTrace<LinkedStructureState> {
  const vals = (rawVals.length >= 2 ? rawVals : ["1", "2", "3", "4", "5"]).slice(0, 7);
  const n = Math.max(1, Math.min(vals.length, nParam || 2));
  const nodes = vals.map((v, i) => ({ id: `n-${i}`, value: v, subLabel: `idx ${i}` }));
  const targetIdx = vals.length - n;
  const steps: VisualStep<LinkedStructureState>[] = [];

  steps.push({
    stepIndex: 0,
    title: `Create Fixed Gap of n = ${n} Between Fast & Slow`,
    explanation: `Advance Fast ${n} steps ahead first while Slow stays at the start. Keeping this exact ${n}-node ruler means when Fast hits the tail, Slow stops right before the node to delete!`,
    beginnerText: `How do you remove the ${n}th node from the END when you can't walk backward? Give Fast a ${n}-step head start! When Fast reaches the end, Slow sits right behind the target!`,
    activeCodeLines: [1, 2, 3],
    state: {
      kind: "linked-list",
      nodes,
      pointers: [
        { nodeId: nodes[0].id, label: "slow" },
        { nodeId: nodes[Math.min(nodes.length - 1, n - 1)].id, label: `fast (+${n})` },
      ],
      operationTag: `gap = ${n}`,
    },
    highlights: [{ id: nodes[0].id, role: "active" }],
    variables: { n, fastAhead: n },
    metrics: { operations: 1 },
  });

  if (targetIdx === 0) {
    steps.push({
      stepIndex: 1,
      title: `Delete Head Node '${vals[0]}'`,
      explanation: `Because n = ${n} equals list length, skip head directly and return node '${vals[1] ?? "null"}'.`,
      activeCodeLines: [4],
      state: {
        kind: "linked-list",
        nodes: nodes.slice(1),
        pointers: nodes.length > 1 ? [{ nodeId: nodes[1].id, label: "new head" }] : [],
        operationTag: `removed head '${vals[0]}'`,
      },
      highlights: [],
      variables: { removed: vals[0] },
      metrics: { operations: 2 },
    });
  } else {
    steps.push({
      stepIndex: 1,
      title: `Slide Both Until Fast Hits End -> Target '${vals[targetIdx]}'`,
      explanation: `Slide both pointers together until Fast hits the final node (${vals[vals.length - 1]}). Slow is now at '${vals[targetIdx - 1]}', directly before target '${vals[targetIdx]}'.`,
      beginnerText: `Walk both pointers together step by step. Fast hit the end, leaving Slow on node '${vals[targetIdx - 1]}' right in front of node '${vals[targetIdx]}'!`,
      activeCodeLines: [5, 6],
      state: {
        kind: "linked-list",
        nodes,
        pointers: [
          { nodeId: nodes[targetIdx - 1].id, label: "slow (prev)" },
          { nodeId: nodes[targetIdx].id, label: "DELETE" },
          { nodeId: nodes[nodes.length - 1].id, label: "fast" },
        ],
        operationTag: `bypass ${vals[targetIdx]}`,
      },
      highlights: [
        { id: nodes[targetIdx - 1].id, role: "active" },
        { id: nodes[targetIdx].id, role: "error" },
      ],
      variables: { slowPrev: vals[targetIdx - 1], deleting: vals[targetIdx] },
      metrics: { operations: 2 },
    });

    const after = nodes.filter((_, idx) => idx !== targetIdx);
    steps.push({
      stepIndex: 2,
      title: `Rewire ${vals[targetIdx - 1]}.next Past '${vals[targetIdx]}'`,
      explanation: `Set slow.next = slow.next.next, cleanly cutting out '${vals[targetIdx]}' in one pass!`,
      beginnerText: `Rewire '${vals[targetIdx - 1]}' straight over to '${vals[targetIdx + 1] ?? "NULL"}', bypassing '${vals[targetIdx]}' completely.`,
      activeCodeLines: [7],
      state: {
        kind: "linked-list",
        nodes: after,
        pointers: [{ nodeId: nodes[targetIdx - 1].id, label: "relinked" }],
        operationTag: `Result: [${after.map((x) => x.value).join(" -> ")}]`,
      },
      highlights: [{ id: nodes[targetIdx - 1].id, role: "success" }],
      variables: { result: after.map((x) => x.value).join("->") },
      metrics: { operations: 3 },
    });
  }

  return {
    id: "remove-nth-from-end",
    label: "Fixed-Gap Two Pointers O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "const dummy = new ListNode(0, head);",
      "let slow = dummy, fast = dummy;",
      "for (let i = 0; i <= n; i++) fast = fast.next;",
      "while (fast) {",
      "  slow = slow.next; fast = fast.next;",
      "}",
      "slow.next = slow.next.next;",
      "return dummy.next;",
    ],
    steps,
  };
}

export function generateSpiralMatrixTrace(
  customMatrix?: number[][]
): VisualTrace<SpiralMatrixStepState> {
  const mat =
    customMatrix && customMatrix.length >= 2
      ? customMatrix.map((r) => [...r])
      : [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
        ];
  const rows = mat.length;
  const cols = mat[0].length;
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const cloneVisited = () => visited.map((r) => [...r]);

  let top = 0;
  let bottom = rows - 1;
  let left = 0;
  let right = cols - 1;
  const output: number[] = [];
  const steps: VisualStep<SpiralMatrixStepState>[] = [];

  const pushMove = (r: number, c: number, dir: "Right" | "Down" | "Left" | "Up") => {
    visited[r][c] = true;
    output.push(mat[r][c]);
    steps.push({
      stepIndex: steps.length,
      title: `Walk ${dir} -> Collect ${mat[r][c]} (${r},${c})`,
      explanation: `Collect ${mat[r][c]} along current ${dir} wall while four shrinking boundaries keep us from ever revisiting a cell.`,
      beginnerText: `Follow the outer perimeter (${dir}): grab ${mat[r][c]} at (${r},${c}). Once an edge finishes, shrink that wall inward!`,
      activeCodeLines: [3, 4, 5],
      state: {
        matrix: mat,
        visited: cloneVisited(),
        currentCell: [r, c],
        bounds: { top, bottom, left, right },
        output: [...output],
        direction: dir,
      },
      highlights: [],
      variables: { value: mat[r][c], dir, collected: output.length },
      metrics: { operations: output.length },
    });
  };

  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) pushMove(top, c, "Right");
    top++;
    for (let r = top; r <= bottom; r++) pushMove(r, right, "Down");
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) pushMove(bottom, c, "Left");
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) pushMove(r, left, "Up");
      left++;
    }
  }

  return {
    id: "spiral-matrix-walls",
    label: "Shrinking Boundary Walk O(R·C)",
    complexity: { time: "O(R · C)", space: "O(1)" },
    code: [
      "let top = 0, bottom = rows - 1, left = 0, right = cols - 1;",
      "while (top <= bottom && left <= right) {",
      "  walkTopRowLeftToRight(); top++;",
      "  walkRightColTopToBottom(); right--;",
      "  if (top <= bottom) { walkBottomRow(); bottom--; }",
      "  if (left <= right) { walkLeftCol(); left++; }",
      "}",
    ],
    steps,
  };
}

export function generateMinStackTrace(
  rawNums: number[]
): VisualTrace<MinStackStepState> {
  const nums = (rawNums.length >= 2 ? rawNums : [-2, 0, -3, 4]).slice(0, 8);
  const values: number[] = [];
  const mins: number[] = [];
  const steps: VisualStep<MinStackStepState>[] = [];

  for (let i = 0; i < nums.length; i++) {
    const val = nums[i];
    const nextMin = mins.length === 0 ? val : Math.min(mins[mins.length - 1], val);
    values.push(val);
    mins.push(nextMin);
    steps.push({
      stepIndex: steps.length,
      title: `push(${val}) -> Shadow Min Stack Saves ${nextMin}`,
      explanation: `Push ${val} onto main stack, and push min(${val}, prevMin) = ${nextMin} onto the shadow Min Stack so getMin() stays O(1)!`,
      beginnerText: `Keep a twin "Min History" stack alongside the real stack! Every time ${val} arrives, record the smallest value seen up to that height (${nextMin}).`,
      activeCodeLines: [2, 3],
      state: {
        values: [...values],
        mins: [...mins],
        activeOp: `push(${val}) -> getMin() = ${nextMin}`,
        currentMin: nextMin,
      },
      highlights: [],
      variables: { pushed: val, top: val, currentMin: nextMin },
      metrics: { operations: i + 1 },
    });
  }

  // Demonstrate a pop restoring previous minimum cleanly in O(1)!
  if (values.length > 1) {
    const popped = values.pop()!;
    mins.pop();
    const restoredMin = mins[mins.length - 1];
    steps.push({
      stepIndex: steps.length,
      title: `pop(${popped}) -> getMin() Instantly Reads ${restoredMin}`,
      explanation: `Popping both stacks simultaneously immediately reveals the previous minimum (${restoredMin}) with zero scanning!`,
      beginnerText: `When ${popped} is popped, we also pop the top of Min History — immediately revealing ${restoredMin} without ever scanning!`,
      activeCodeLines: [5, 6],
      state: {
        values: [...values],
        mins: [...mins],
        activeOp: `pop(${popped}) -> restored getMin() = ${restoredMin}`,
        currentMin: restoredMin,
      },
      highlights: [],
      variables: { popped, currentMin: restoredMin },
      metrics: { operations: steps.length + 1 },
    });
  }

  return {
    id: "min-stack-shadow",
    label: "Synchronized Prefix-Min Stack O(1)",
    complexity: { time: "O(1) per op", space: "O(n)" },
    code: [
      "push(val) {",
      "  stack.push(val);",
      "  minStack.push(minStack.length ? Math.min(val, minStack.at(-1)) : val);",
      "}",
      "pop() { stack.pop(); minStack.pop(); }",
      "getMin() { return minStack.at(-1); }",
    ],
    steps,
  };
}

export function generateTrieBuildTrace(rawWords: string): VisualTrace<TreeGraphState> {
  const words = rawWords
    .split(/[,\s]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 3);
  const safe = words.length > 0 ? words : ["app", "apple", "bat"];

  const nodes = [
    { id: "root", label: "ROOT", x: 240, y: 36 },
    { id: "a", label: "a", x: 145, y: 112 },
    { id: "ap", label: "p", x: 145, y: 184 },
    { id: "app", label: "p ★", x: 145, y: 256 },
    { id: "appl", label: "l", x: 100, y: 325 },
    { id: "apple", label: "e ★", x: 175, y: 325 },
    { id: "b", label: "b", x: 345, y: 112 },
    { id: "ba", label: "a", x: 345, y: 184 },
    { id: "bat", label: "t ★", x: 345, y: 256 },
  ];

  const edges = [
    { id: "e-a", from: "root", to: "a", directed: true },
    { id: "e-ap", from: "a", to: "ap", directed: true },
    { id: "e-app", from: "ap", to: "app", directed: true },
    { id: "e-appl", from: "app", to: "appl", directed: true },
    { id: "e-apple", from: "appl", to: "apple", directed: true },
    { id: "e-b", from: "root", to: "b", directed: true },
    { id: "e-ba", from: "b", to: "ba", directed: true },
    { id: "e-bat", from: "ba", to: "bat", directed: true },
  ];

  return {
    id: "implement-trie-prefix",
    label: "Shared Prefix Trie O(L)",
    complexity: { time: "O(L) per word", space: "O(Σ·N)" },
    code: [
      "insert(word) {",
      "  let node = this.root;",
      "  for (const ch of word) node = node.children[ch] ??= new TrieNode();",
      "  node.isEnd = true;",
      "}",
    ],
    steps: [
      {
        stepIndex: 0,
        title: `Insert "${safe[0] ?? "app"}" Letter-by-Letter`,
        explanation: `Walk down from ROOT creating one edge per character and mark End-of-Word (★) at the final letter.`,
        beginnerText: `Follow each letter down from ROOT like a branching dictionary index, dropping a star (★) where a complete word ends.`,
        activeCodeLines: [1, 2, 3, 4],
        state: {
          nodes: nodes.slice(0, 4),
          edges: edges.slice(0, 3),
          activeEdgeIds: ["e-a", "e-ap", "e-app"],
          frontierTitle: "Words Stored",
          frontierItems: ["app ★"],
          visitedOrder: ["a", "p", "p ★"],
        },
        highlights: [{ id: "app", role: "success" }],
        variables: { inserted: "app", prefixNodes: 3 },
        metrics: { operations: 3 },
      },
      {
        stepIndex: 1,
        title: `Insert "apple" -> Reuse Shared Prefix "a -> p -> p"`,
        explanation: `"apple" shares existing nodes a -> p -> p without creating duplicate prefix nodes, extending only l -> e ★!`,
        beginnerText: `Notice "apple" reuses the exact same "a → p → p" path already built for "app" and only adds "l → e"!`,
        activeCodeLines: [3, 4],
        state: {
          nodes: nodes.slice(0, 6),
          edges: edges.slice(0, 5),
          activeEdgeIds: ["e-appl", "e-apple"],
          frontierTitle: "Words Stored",
          frontierItems: ["app ★", "apple ★"],
          visitedOrder: ["a", "p", "p ★", "l", "e ★"],
        },
        highlights: [
          { id: "app", role: "active" },
          { id: "apple", role: "success" },
        ],
        variables: { inserted: "apple", reusedNodes: 3 },
        metrics: { operations: 5 },
      },
      {
        stepIndex: 2,
        title: `Insert "${safe[2] ?? "bat"}" -> New Branch From ROOT`,
        explanation: `"bat" starts with 'b' ≠ 'a', branching separately under ROOT -> b -> a -> t ★.`,
        activeCodeLines: [3, 4],
        state: {
          nodes,
          edges,
          activeEdgeIds: ["e-b", "e-ba", "e-bat"],
          frontierTitle: "Words Stored",
          frontierItems: ["app ★", "apple ★", "bat ★"],
          visitedOrder: ["b", "a", "t ★"],
        },
        highlights: [{ id: "bat", role: "success" }],
        variables: { inserted: "bat", totalWords: 3 },
        metrics: { operations: 8 },
      },
    ],
  };
}
