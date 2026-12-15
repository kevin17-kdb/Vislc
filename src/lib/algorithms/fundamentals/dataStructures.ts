import type {
  GraphEdgeItem,
  GraphNodeItem,
  MatrixCell,
  MatrixGridState,
  TreeGraphState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

/* ---------------- 1. MIN-HEAP (PRIORITY QUEUE) ---------------- */

export type HeapOp = { type: "insert"; value: number } | { type: "pop" };

function layoutHeap(heap: number[]): { nodes: GraphNodeItem[]; edges: GraphEdgeItem[] } {
  const nodes: GraphNodeItem[] = [];
  const edges: GraphEdgeItem[] = [];
  heap.forEach((val, idx) => {
    const level = Math.floor(Math.log2(idx + 1));
    const levelStart = Math.pow(2, level) - 1;
    const posInLevel = idx - levelStart;
    const levelCount = Math.pow(2, level);
    const x = Math.round(((posInLevel + 1) / (levelCount + 1)) * 640 + 20);
    const y = 45 + level * 82;
    nodes.push({ id: `h-${idx}`, label: String(val), x, y, distance: `[${idx}]` });
    if (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      edges.push({ id: `e-${parent}-${idx}`, from: `h-${parent}`, to: `h-${idx}` });
    }
  });
  return { nodes, edges };
}

export function generateMinHeapTrace(
  initial: number[],
  ops: HeapOp[]
): VisualTrace<TreeGraphState> {
  const heap: number[] = [];
  const steps: VisualStep<TreeGraphState>[] = [];
  let totalOps = 0;

  const pushStep = (
    title: string,
    explanation: string,
    lines: number[],
    highlights: VisualHighlight[],
    vars: Record<string, string | number | boolean | null>
  ) => {
    const { nodes, edges } = layoutHeap(heap);
    steps.push({
      stepIndex: steps.length,
      title,
      explanation,
      activeCodeLines: lines,
      state: {
        nodes,
        edges,
        frontierTitle: "Backing Array (Parent=(i-1)/2)",
        frontierItems: heap.map((v, i) => `[${i}]=${v}`),
        visitedOrder: heap.length > 0 ? [`min=${heap[0]}`] : [],
      },
      highlights,
      variables: vars,
      metrics: { operations: totalOps, memoryUnits: heap.length },
    });
  };

  const insertVal = (val: number, record: boolean) => {
    heap.push(val);
    let idx = heap.length - 1;
    totalOps++;
    if (record) {
      pushStep(
        `Append ${val} at [${idx}]`,
        `Insert ${val} at the next available leaf index ${idx}, then bubble up if smaller than parent.`,
        [2, 3],
        [{ id: `h-${idx}`, role: "mutate", label: "new" }],
        { insert: val, idx }
      );
    }
    while (idx > 0) {
      const p = Math.floor((idx - 1) / 2);
      if (heap[idx] < heap[p]) {
        [heap[idx], heap[p]] = [heap[p], heap[idx]];
        totalOps++;
        if (record) {
          pushStep(
            `Bubble Up: Swap [${idx}] ↔ [${p}]`,
            `${heap[p]} < parent ${heap[idx]} -> swap up to restore Min-Heap property.`,
            [4, 5],
            [
              { id: `h-${p}`, role: "success", label: "up" },
              { id: `h-${idx}`, role: "compare", label: "down" },
            ],
            { child: heap[p], parentIdx: p }
          );
        }
        idx = p;
      } else {
        break;
      }
    }
  };

  initial.slice(0, 7).forEach((v) => insertVal(v, false));
  pushStep(
    "Min-Heap Ready",
    `Heapified ${heap.length} elements. Minimum value (${heap[0] ?? "none"}) sits at root [0].`,
    [1],
    heap.length > 0 ? [{ id: "h-0", role: "success", label: "MIN" }] : [],
    { size: heap.length, min: heap[0] ?? null }
  );

  ops.forEach((op) => {
    if (op.type === "insert" && heap.length < 15) {
      insertVal(op.value, true);
    } else if (op.type === "pop" && heap.length > 0) {
      const minVal = heap[0];
      const last = heap.pop()!;
      totalOps++;
      if (heap.length > 0) heap[0] = last;
      pushStep(
        `Pop Min (${minVal})`,
        `Removed root ${minVal} and moved last leaf ${last} to root [0]. Now sink down to restore heap invariant.`,
        [7, 8],
        heap.length > 0 ? [{ id: "h-0", role: "mutate", label: "sink" }] : [],
        { popped: minVal, newRoot: heap[0] ?? null }
      );
      let idx = 0;
      while (true) {
        const l = 2 * idx + 1;
        const r = 2 * idx + 2;
        let smallest = idx;
        if (l < heap.length && heap[l] < heap[smallest]) smallest = l;
        if (r < heap.length && heap[r] < heap[smallest]) smallest = r;
        if (smallest === idx) break;
        [heap[idx], heap[smallest]] = [heap[smallest], heap[idx]];
        totalOps++;
        pushStep(
          `Sink Down [${idx}] ↔ [${smallest}]`,
          `Swap ${heap[smallest]} down with smaller child ${heap[idx]}.`,
          [9, 10],
          [
            { id: `h-${idx}`, role: "success", label: "smaller" },
            { id: `h-${smallest}`, role: "mutate", label: "sinking" },
          ],
          { idx: smallest }
        );
        idx = smallest;
      }
    }
  });

  return {
    id: "min-heap",
    label: "Min-Heap (Priority Queue)",
    complexity: { time: "O(log n) push/pop, O(1) peek", space: "O(n)" },
    code: [
      "// Binary Min-Heap stored in contiguous array",
      "function push(val) {",
      "  heap.push(val); let i = heap.length - 1;",
      "  while (i > 0 && heap[i] < heap[(i - 1) >> 1]) {",
      "    swap(i, (i - 1) >> 1); i = (i - 1) >> 1;",
      "  }",
      "}",
      "function popMin() {",
      "  const min = heap[0]; heap[0] = heap.pop();",
      "  siftDown(0); return min;",
      "}",
    ],
    steps,
  };
}

/* ---------------- 2. BINARY SEARCH TREE (BST) ---------------- */

interface BstNode {
  val: number;
  left: BstNode | null;
  right: BstNode | null;
}

export type BstOp =
  | { type: "insert"; value: number }
  | { type: "search"; value: number }
  | { type: "inorder" };

function insertBst(root: BstNode | null, val: number): BstNode {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) root.left = insertBst(root.left, val);
  else if (val > root.val) root.right = insertBst(root.right, val);
  return root;
}

function cloneBst(root: BstNode | null): BstNode | null {
  if (!root) return null;
  return { val: root.val, left: cloneBst(root.left), right: cloneBst(root.right) };
}

function layoutBst(root: BstNode | null): { nodes: GraphNodeItem[]; edges: GraphEdgeItem[] } {
  const nodes: GraphNodeItem[] = [];
  const edges: GraphEdgeItem[] = [];
  function walk(node: BstNode | null, x: number, y: number, spread: number) {
    if (!node) return;
    nodes.push({ id: `bst-${node.val}`, label: String(node.val), x, y });
    if (node.left) {
      edges.push({ id: `e-${node.val}-${node.left.val}`, from: `bst-${node.val}`, to: `bst-${node.left.val}` });
      walk(node.left, x - spread, y + 76, Math.max(46, spread * 0.54));
    }
    if (node.right) {
      edges.push({ id: `e-${node.val}-${node.right.val}`, from: `bst-${node.val}`, to: `bst-${node.right.val}` });
      walk(node.right, x + spread, y + 76, Math.max(46, spread * 0.54));
    }
  }
  walk(root, 340, 48, 155);
  return { nodes, edges };
}

export function generateBstTrace(
  initial: number[],
  ops: BstOp[]
): VisualTrace<TreeGraphState> {
  let root: BstNode | null = null;
  for (const v of initial.slice(0, 9)) {
    root = insertBst(root, v);
  }

  const steps: VisualStep<TreeGraphState>[] = [];
  let count = 0;

  const pushStep = (
    title: string,
    explanation: string,
    lines: number[],
    highlights: VisualHighlight[],
    visited: string[],
    vars: Record<string, string | number | boolean | null>,
    activeEdgeIds: string[] = []
  ) => {
    const { nodes, edges } = layoutBst(cloneBst(root));
    steps.push({
      stepIndex: steps.length,
      title,
      explanation,
      activeCodeLines: lines,
      state: {
        nodes,
        edges,
        activeEdgeIds,
        frontierTitle: "BST Invariant",
        frontierItems: ["left < node < right"],
        visitedOrder: visited,
      },
      highlights,
      variables: vars,
      metrics: { comparisons: count, operations: count },
    });
  };

  pushStep("BST Initialized", "Every left subtree < node < right subtree.", [1], [], [], { root: root?.val ?? null });

  ops.forEach((op) => {
    if (op.type === "insert") {
      let cur = root;
      const path: string[] = [];
      while (cur) {
        count++;
        path.push(String(cur.val));
        if (op.value === cur.val) {
          pushStep(
            `Value ${op.value} Already Exists`,
            `Reached ${cur.val}, duplicate skipped.`,
            [2],
            [{ id: `bst-${cur.val}`, role: "compare", label: "dup" }],
            path,
            { target: op.value }
          );
          return;
        }
        const goLeft = op.value < cur.val;
        pushStep(
          `Compare ${op.value} ${goLeft ? "<" : ">"} ${cur.val}`,
          `${op.value} is ${goLeft ? "smaller" : "larger"} than ${cur.val}, branch ${goLeft ? "LEFT" : "RIGHT"}.`,
          [3, 4],
          [{ id: `bst-${cur.val}`, role: "active", label: goLeft ? "<-" : "->" }],
          path,
          { current: cur.val, insert: op.value }
        );
        cur = goLeft ? cur.left : cur.right;
      }
      root = insertBst(root, op.value);
      pushStep(
        `Inserted ${op.value}`,
        `Attached ${op.value} as a new leaf preserving BST ordering.`,
        [5],
        [{ id: `bst-${op.value}`, role: "success", label: "NEW" }],
        [...path, String(op.value)],
        { inserted: op.value }
      );
    } else if (op.type === "search") {
      let cur = root;
      const path: string[] = [];
      while (cur) {
        count++;
        path.push(String(cur.val));
        if (cur.val === op.value) {
          pushStep(
            `Found ${op.value}!`,
            `Matched ${op.value} in ${path.length} step(s).`,
            [7],
            [{ id: `bst-${cur.val}`, role: "success", label: "FOUND" }],
            path,
            { found: op.value }
          );
          return;
        }
        const goLeft = op.value < cur.val;
        pushStep(
          `Search ${op.value}: Check ${cur.val}`,
          `${op.value} ${goLeft ? "<" : ">"} ${cur.val} -> follow ${goLeft ? "left" : "right"} child.`,
          [8, 9],
          [{ id: `bst-${cur.val}`, role: "compare", label: "visit" }],
          path,
          { current: cur.val, target: op.value }
        );
        cur = goLeft ? cur.left : cur.right;
      }
      pushStep(
        `${op.value} Not Found`,
        `Reached NULL pointer without finding ${op.value}.`,
        [10],
        [],
        path,
        { found: false, target: op.value }
      );
    } else if (op.type === "inorder") {
      const order: string[] = [];
      const walk = (n: BstNode | null) => {
        if (!n) return;
        walk(n.left);
        count++;
        order.push(String(n.val));
        pushStep(
          `Inorder Visit ${n.val}`,
          `Left subtree finished; visit ${n.val}, then traverse right subtree. Notice Inorder yields sorted order!`,
          [12],
          [{ id: `bst-${n.val}`, role: "success", label: `#${order.length}` }],
          [...order],
          { visited: order.join(", ") }
        );
        walk(n.right);
      };
      walk(root);
    }
  });

  return {
    id: "bst-lab",
    label: "Binary Search Tree (BST)",
    complexity: { time: "O(h) avg O(log n)", space: "O(n)" },
    code: [
      "// BST Insert, Search & Inorder",
      "function insert(node, val) {",
      "  if (!node) return new Node(val);",
      "  if (val < node.val) node.left = insert(node.left, val);",
      "  else if (val > node.val) node.right = insert(node.right, val);",
      "  return node;",
      "}",
      "function search(node, val) {",
      "  if (!node || node.val === val) return node;",
      "  return val < node.val ? search(node.left, val) : search(node.right, val);",
      "}",
      "// Inorder(left -> root -> right) produces sorted values!",
    ],
    steps,
  };
}

/* ---------------- 3. HASH MAP WITH COLLISION CHAINING ---------------- */

export type HashOp = { type: "put"; key: number; value: string } | { type: "get"; key: number };

export function generateHashMapTrace(
  bucketCount: number,
  ops: HashOp[]
): VisualTrace<MatrixGridState> {
  const m = Math.max(3, Math.min(bucketCount, 7));
  const buckets: { key: number; value: string }[][] = Array.from({ length: m }, () => []);
  const steps: VisualStep<MatrixGridState>[] = [];
  let totalOps = 0;

  const toMatrix = (highlightBucket?: number, highlightSlot?: number, role: VisualHighlight["role"] = "active") => {
    const maxChain = Math.max(3, ...buckets.map((b) => b.length));
    const rowLabels = Array.from({ length: m }, (_, r) => `Bucket [${r}]`);
    const colLabels = Array.from({ length: maxChain }, (_, c) => `Slot ${c}`);
    const cells: MatrixCell[] = [];
    for (let r = 0; r < m; r++) {
      for (let c = 0; c < maxChain; c++) {
        const entry = buckets[r][c];
        cells.push({
          id: `cell-${r}-${c}`,
          row: r,
          col: c,
          value: entry ? `${entry.key}:${entry.value}` : "·",
        });
      }
    }
    const highlights: VisualHighlight[] = [];
    if (highlightBucket !== undefined) {
      if (highlightSlot !== undefined) {
        highlights.push({ id: `cell-${highlightBucket}-${highlightSlot}`, role, label: "hit" });
      } else {
        for (let c = 0; c < maxChain; c++) {
          highlights.push({ id: `cell-${highlightBucket}-${c}`, role: "compare" });
        }
      }
    }
    return { state: { rowLabels, colLabels, cells, summaryText: `hash(k) = k mod ${m}` }, highlights };
  };

  const init = toMatrix();
  steps.push({
    stepIndex: 0,
    title: `Initialize Hash Table (${m} Buckets)`,
    explanation: `Keys map to bucket index via hash(key) = key % ${m}. Collisions chain horizontally in the same bucket.`,
    activeCodeLines: [1, 2],
    state: init.state,
    highlights: init.highlights,
    variables: { buckets: m, entries: 0 },
    metrics: { operations: 0 },
  });

  ops.forEach((op) => {
    const h = ((op.key % m) + m) % m;
    totalOps++;
    if (op.type === "put") {
      const chain = buckets[h];
      const existingIdx = chain.findIndex((e) => e.key === op.key);
      const hadCollision = chain.length > 0 && existingIdx === -1;
      if (existingIdx >= 0) chain[existingIdx].value = op.value;
      else chain.push({ key: op.key, value: op.value });
      const slotIdx = existingIdx >= 0 ? existingIdx : chain.length - 1;
      const snap = toMatrix(h, slotIdx, hadCollision ? "mutate" : "success");
      steps.push({
        stepIndex: steps.length,
        title: hadCollision
          ? `Collision at Bucket ${h}! Chained ${op.key}:${op.value}`
          : `Put ${op.key}:${op.value} -> Bucket ${h}`,
        explanation: `hash(${op.key}) = ${op.key} % ${m} = ${h}. ${
          hadCollision
            ? `Bucket ${h} already holds ${chain.length - 1} item(s), so append to collision chain at slot ${slotIdx}.`
            : `Stored directly at Bucket [${h}][${slotIdx}] in O(1).`
        }`,
        activeCodeLines: [4, 5],
        state: snap.state,
        highlights: snap.highlights,
        variables: { key: op.key, hashIndex: h, chainLength: chain.length },
        metrics: { operations: totalOps },
      });
    } else {
      const chain = buckets[h];
      const foundIdx = chain.findIndex((e) => e.key === op.key);
      const snap = toMatrix(h, foundIdx >= 0 ? foundIdx : 0, foundIdx >= 0 ? "success" : "error");
      steps.push({
        stepIndex: steps.length,
        title: foundIdx >= 0 ? `Get(${op.key}) -> "${chain[foundIdx].value}"` : `Get(${op.key}) -> Miss`,
        explanation:
          foundIdx >= 0
            ? `Hashed ${op.key} -> Bucket ${h}, scanned ${foundIdx + 1} node(s) in chain to find "${chain[foundIdx].value}".`
            : `Hashed ${op.key} -> Bucket ${h}, key not present.`,
        activeCodeLines: [7, 8],
        state: snap.state,
        highlights: snap.highlights,
        variables: { key: op.key, hashIndex: h, found: foundIdx >= 0 ? chain[foundIdx].value : null },
        metrics: { operations: totalOps },
      });
    }
  });

  return {
    id: "hashmap-chaining",
    label: "Hash Map (Separate Chaining)",
    complexity: { time: "O(1) avg, O(n) worst", space: "O(n + m)" },
    code: [
      "class HashMap {",
      "  hash(key) { return ((key % M) + M) % M; }",
      "  put(key, val) {",
      "    const idx = this.hash(key);",
      "    // update existing key in bucket[idx] or append to chain",
      "  }",
      "  get(key) {",
      "    return this.buckets[this.hash(key)].find(e => e.key === key);",
      "  }",
      "}",
    ],
    steps,
  };
}

/* ---------------- 4. TRIE (PREFIX TREE) ---------------- */

interface TrieNode {
  id: string;
  char: string;
  isEnd: boolean;
  children: Record<string, TrieNode>;
}

export function generateTrieTrace(
  words: string[],
  query: string
): VisualTrace<TreeGraphState> {
  const cleanWords = words.map((w) => w.trim().toLowerCase()).filter(Boolean).slice(0, 5);
  const q = (query.trim().toLowerCase() || cleanWords[0] || "cat").slice(0, 8);

  const root: TrieNode = { id: "root", char: "∅", isEnd: false, children: {} };
  let idCounter = 0;

  cleanWords.forEach((word) => {
    let cur = root;
    for (const ch of word) {
      if (!cur.children[ch]) {
        idCounter++;
        cur.children[ch] = { id: `t-${idCounter}`, char: ch, isEnd: false, children: {} };
      }
      cur = cur.children[ch];
    }
    cur.isEnd = true;
  });

  const layoutTrie = (): { nodes: GraphNodeItem[]; edges: GraphEdgeItem[] } => {
    const nodes: GraphNodeItem[] = [];
    const edges: GraphEdgeItem[] = [];
    const levels: TrieNode[][] = [];
    const queue: { node: TrieNode; depth: number }[] = [{ node: root, depth: 0 }];
    while (queue.length > 0) {
      const { node, depth } = queue.shift()!;
      if (!levels[depth]) levels[depth] = [];
      levels[depth].push(node);
      Object.values(node.children).forEach((child) => queue.push({ node: child, depth: depth + 1 }));
    }
    const posMap = new Map<string, { x: number; y: number }>();
    levels.forEach((row, d) => {
      row.forEach((node, idx) => {
        const x = Math.round(((idx + 1) / (row.length + 1)) * 620 + 30);
        const y = 42 + d * 68;
        posMap.set(node.id, { x, y });
        nodes.push({
          id: node.id,
          label: node.isEnd ? `${node.char}*` : node.char,
          x,
          y,
        });
      });
    });
    const walkEdges = (node: TrieNode) => {
      Object.values(node.children).forEach((child) => {
        edges.push({ id: `e-${node.id}-${child.id}`, from: node.id, to: child.id });
        walkEdges(child);
      });
    };
    walkEdges(root);
    return { nodes, edges };
  };

  const { nodes, edges } = layoutTrie();
  const steps: VisualStep<TreeGraphState>[] = [];

  steps.push({
    stepIndex: 0,
    title: `Trie Built for [${cleanWords.join(", ")}]`,
    explanation: `Shared prefixes reuse the same nodes! Starred nodes (*) mark complete stored words. Now search prefix/word "${q}".`,
    activeCodeLines: [1, 2],
    state: {
      nodes,
      edges,
      frontierTitle: "Stored Dictionary",
      frontierItems: cleanWords,
      visitedOrder: [],
    },
    highlights: [{ id: "root", role: "active", label: "root" }],
    variables: { dictionary: cleanWords.join(", "), query: q },
    metrics: { operations: 0, memoryUnits: nodes.length },
  });

  let cur: TrieNode | undefined = root;
  const matchedChars: string[] = [];
  const activeEdges: string[] = [];

  for (let i = 0; i < q.length; i++) {
    const ch = q[i];
    const nextNode: TrieNode | undefined = cur?.children[ch];
    if (!nextNode || !cur) {
      steps.push({
        stepIndex: steps.length,
        title: `Miss on '${ch}' at index ${i}`,
        explanation: `No outgoing edge '${ch}' from "${matchedChars.join("") || "root"}". Prefix "${q}" is NOT in the Trie.`,
        activeCodeLines: [5],
        state: {
          nodes,
          edges,
          activeEdgeIds: [...activeEdges],
          frontierTitle: "Matched Prefix",
          frontierItems: matchedChars,
          visitedOrder: matchedChars,
        },
        highlights: cur ? [{ id: cur.id, role: "error", label: `no '${ch}'` }] : [],
        variables: { char: ch, matched: matchedChars.join(""), found: false },
        metrics: { operations: i + 1 },
      });
      return {
        id: "trie-search",
        label: "Trie (Prefix Tree)",
        complexity: { time: "O(L) per word", space: "O(total chars)" },
        code: [
          "function searchTrie(root, query) {",
          "  let node = root;",
          "  for (const ch of query) {",
          "    if (!node.children[ch]) return 'MISS';",
          "    node = node.children[ch];",
          "  }",
          "  return node.isEnd ? 'EXACT WORD' : 'PREFIX ONLY';",
          "}",
        ],
        steps,
      };
    }

    activeEdges.push(`e-${cur.id}-${nextNode.id}`);
    matchedChars.push(ch);
    cur = nextNode;

    steps.push({
      stepIndex: steps.length,
      title: `Follow Edge '${ch}'`,
      explanation: `Matched '${ch}' -> prefix so far: "${matchedChars.join("")}". ${
        cur.isEnd ? "This node is marked end-of-word (*)." : "Continue down."
      }`,
      activeCodeLines: [3, 4, 6],
      state: {
        nodes,
        edges,
        activeEdgeIds: [...activeEdges],
        frontierTitle: "Matched Prefix",
        frontierItems: [...matchedChars],
        visitedOrder: [...matchedChars],
      },
      highlights: [{ id: cur.id, role: cur.isEnd ? "success" : "active", label: ch }],
      variables: { char: ch, prefix: matchedChars.join(""), isEnd: cur.isEnd },
      metrics: { operations: i + 1 },
    });
  }

  steps.push({
    stepIndex: steps.length,
    title: cur.isEnd ? `Exact Word Match: "${q}"` : `Valid Prefix Only: "${q}"`,
    explanation: cur.isEnd
      ? `"${q}" reached an end-of-word (*) node in ${q.length} steps!`
      : `"${q}" exists as a prefix, though isEnd = false (it's part of a longer word).`,
    activeCodeLines: [7],
    state: {
      nodes,
      edges,
      activeEdgeIds: [...activeEdges],
      frontierTitle: "Result",
      frontierItems: [cur.isEnd ? "EXACT WORD" : "PREFIX ONLY"],
      visitedOrder: matchedChars,
    },
    highlights: [{ id: cur.id, role: cur.isEnd ? "success" : "compare", label: cur.isEnd ? "WORD" : "PREFIX" }],
    variables: { query: q, exactMatch: cur.isEnd, prefixMatch: true },
    metrics: { operations: q.length },
  });

  return {
    id: "trie-search",
    label: "Trie (Prefix Tree)",
    complexity: { time: "O(L) per word", space: "O(total chars)" },
    code: [
      "function searchTrie(root, query) {",
      "  let node = root;",
      "  for (const ch of query) {",
      "    if (!node.children[ch]) return 'MISS';",
      "    node = node.children[ch];",
      "  }",
      "  return node.isEnd ? 'EXACT WORD' : 'PREFIX ONLY';",
      "}",
    ],
    steps,
  };
}

/* ---------------- 5. UNION-FIND (DISJOINT SET) ---------------- */

export function generateUnionFindTrace(
  n: number,
  unions: [number, number][]
): VisualTrace<TreeGraphState> {
  const count = Math.max(3, Math.min(n, 8));
  const parent = Array.from({ length: count }, (_, i) => i);
  const rank = Array(count).fill(0);
  const steps: VisualStep<TreeGraphState>[] = [];
  const drawnEdges: GraphEdgeItem[] = [];

  const nodeCoords = (idx: number) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
    return {
      x: Math.round(340 + Math.cos(angle) * 210),
      y: Math.round(170 + Math.sin(angle) * 115),
    };
  };

  const makeNodes = () =>
    Array.from({ length: count }, (_, i) => {
      const { x, y } = nodeCoords(i);
      return { id: `u-${i}`, label: String(i), x, y, distance: `p=${parent[i]}` };
    });

  const find = (x: number): number => {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  };

  steps.push({
    stepIndex: 0,
    title: `Initialize ${count} Disjoint Components`,
    explanation: `Every node starts as its own root: parent[i] = i.`,
    activeCodeLines: [1, 2],
    state: {
      nodes: makeNodes(),
      edges: [],
      frontierTitle: "parent[] Array",
      frontierItems: parent.map((p, i) => `${i}->${p}`),
      visitedOrder: [],
    },
    highlights: [],
    variables: { components: count },
    metrics: { operations: 0 },
  });

  let components = count;
  unions.forEach(([a, b], idx) => {
    if (a < 0 || a >= count || b < 0 || b >= count) return;
    const ra = find(a);
    const rb = find(b);
    const edgeId = `e-${a}-${b}-${idx}`;
    const alreadySame = ra === rb;

    if (!alreadySame) {
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[ra] > rank[rb]) parent[rb] = ra;
      else {
        parent[rb] = ra;
        rank[ra]++;
      }
      components--;
      drawnEdges.push({ id: edgeId, from: `u-${a}`, to: `u-${b}` });
    }

    steps.push({
      stepIndex: steps.length,
      title: alreadySame
        ? `Union(${a}, ${b}) -> Cycle Detected!`
        : `Union(${a}, ${b}) -> Merged Roots (${ra}, ${rb})`,
      explanation: alreadySame
        ? `${a} and ${b} already share root ${ra}. Adding edge (${a}, ${b}) creates a cycle!`
        : `Merged component ${ra} and ${rb} by rank. Remaining connected components = ${components}.`,
      activeCodeLines: alreadySame ? [5] : [6, 7],
      state: {
        nodes: makeNodes(),
        edges: [...drawnEdges],
        activeEdgeIds: alreadySame ? [] : [edgeId],
        frontierTitle: "parent[] Array (after path compression)",
        frontierItems: parent.map((p, i) => `${i}->${p}`),
        visitedOrder: [`components=${components}`],
      },
      highlights: [
        { id: `u-${a}`, role: alreadySame ? "error" : "success", label: `r=${ra}` },
        { id: `u-${b}`, role: alreadySame ? "error" : "success", label: `r=${rb}` },
      ],
      variables: { edge: `${a}-${b}`, rootA: ra, rootB: rb, components, cycle: alreadySame },
      metrics: { operations: idx + 1 },
    });
  });

  return {
    id: "union-find",
    label: "Disjoint Set (Union-Find)",
    complexity: { time: "O(α(n)) amortized", space: "O(n)" },
    code: [
      "const parent = Array.from({length: n}, (_, i) => i);",
      "function find(x) {",
      "  return parent[x] === x ? x : (parent[x] = find(parent[x]));",
      "}",
      "function union(a, b) {",
      "  const ra = find(a), rb = find(b);",
      "  if (ra === rb) return false; // cycle!",
      "  parent[rb] = ra; return true;",
      "}",
    ],
    steps,
  };
}

/* ---------------- 6. SEGMENT TREE (RANGE SUM QUERY) ---------------- */

export function generateSegmentTreeTrace(
  rawNums: number[],
  queryRange: [number, number]
): VisualTrace<TreeGraphState> {
  const nums = (rawNums.length > 0 ? rawNums : [2, 5, 1, 4]).slice(0, 6);
  const n = nums.length;
  const qL = Math.max(0, Math.min(queryRange[0], n - 1));
  const qR = Math.max(qL, Math.min(queryRange[1], n - 1));

  interface SegNode {
    id: string;
    l: number;
    r: number;
    sum: number;
    left: SegNode | null;
    right: SegNode | null;
  }

  function build(l: number, r: number): SegNode {
    if (l === r) {
      return { id: `seg-${l}-${r}`, l, r, sum: nums[l], left: null, right: null };
    }
    const mid = Math.floor((l + r) / 2);
    const left = build(l, mid);
    const right = build(mid + 1, r);
    return { id: `seg-${l}-${r}`, l, r, sum: left.sum + right.sum, left, right };
  }

  const root = build(0, n - 1);
  const nodes: GraphNodeItem[] = [];
  const edges: GraphEdgeItem[] = [];

  function layout(node: SegNode | null, x: number, y: number, spread: number) {
    if (!node) return;
    nodes.push({
      id: node.id,
      label: String(node.sum),
      x,
      y,
      distance: `[${node.l}..${node.r}]`,
    });
    if (node.left) {
      edges.push({ id: `e-${node.id}-${node.left.id}`, from: node.id, to: node.left.id });
      layout(node.left, x - spread, y + 76, Math.max(44, spread * 0.52));
    }
    if (node.right) {
      edges.push({ id: `e-${node.id}-${node.right.id}`, from: node.id, to: node.right.id });
      layout(node.right, x + spread, y + 76, Math.max(44, spread * 0.52));
    }
  }
  layout(root, 340, 46, 155);

  const steps: VisualStep<TreeGraphState>[] = [];
  const matchedIds: string[] = [];
  let runningSum = 0;

  steps.push({
    stepIndex: 0,
    title: `Segment Tree Built for [${nums.join(", ")}]`,
    explanation: `Each node caches the sum of its index range [l..r]. Now query range sum [${qL}..${qR}].`,
    activeCodeLines: [1],
    state: {
      nodes,
      edges,
      frontierTitle: "Query Range",
      frontierItems: [`[${qL}..${qR}]`],
      visitedOrder: [],
    },
    highlights: [{ id: root.id, role: "active", label: "root" }],
    variables: { query: `[${qL}..${qR}]`, runningSum: 0 },
    metrics: { operations: 0 },
  });

  function query(node: SegNode | null): number {
    if (!node) return 0;
    if (qR < node.l || qL > node.r) {
      steps.push({
        stepIndex: steps.length,
        title: `Skip Disjoint [${node.l}..${node.r}]`,
        explanation: `Node range [${node.l}..${node.r}] has zero overlap with [${qL}..${qR}] -> return 0 immediately.`,
        activeCodeLines: [3],
        state: {
          nodes,
          edges,
          frontierTitle: "Accumulated Sum",
          frontierItems: [`sum=${runningSum}`],
          visitedOrder: [...matchedIds],
        },
        highlights: [
          ...matchedIds.map((id) => ({ id, role: "success" as const })),
          { id: node.id, role: "dim", label: "skip" },
        ],
        variables: { node: `[${node.l}..${node.r}]`, runningSum },
        metrics: { operations: steps.length },
      });
      return 0;
    }

    if (qL <= node.l && node.r <= qR) {
      runningSum += node.sum;
      matchedIds.push(node.id);
      steps.push({
        stepIndex: steps.length,
        title: `Full Overlap [${node.l}..${node.r}] = ${node.sum}`,
        explanation: `[${node.l}..${node.r}] lies completely inside [${qL}..${qR}]! Reuse cached sum ${node.sum} without going deeper -> runningSum = ${runningSum}.`,
        activeCodeLines: [4],
        state: {
          nodes,
          edges,
          frontierTitle: "Accumulated Sum",
          frontierItems: [`sum=${runningSum}`],
          visitedOrder: [...matchedIds],
        },
        highlights: matchedIds.map((id) => ({ id, role: "success", label: "take" })),
        variables: { node: `[${node.l}..${node.r}]`, added: node.sum, runningSum },
        metrics: { operations: steps.length },
      });
      return node.sum;
    }

    steps.push({
      stepIndex: steps.length,
      title: `Partial Overlap [${node.l}..${node.r}]`,
      explanation: `[${node.l}..${node.r}] partially overlaps [${qL}..${qR}] -> split and query left & right children.`,
      activeCodeLines: [5],
      state: {
        nodes,
        edges,
        frontierTitle: "Accumulated Sum",
        frontierItems: [`sum=${runningSum}`],
        visitedOrder: [...matchedIds],
      },
      highlights: [
        ...matchedIds.map((id) => ({ id, role: "success" as const })),
        { id: node.id, role: "compare", label: "split" },
      ],
      variables: { node: `[${node.l}..${node.r}]`, runningSum },
      metrics: { operations: steps.length },
    });

    return query(node.left) + query(node.right);
  }

  const total = query(root);
  steps.push({
    stepIndex: steps.length,
    title: `Query [${qL}..${qR}] = ${total}`,
    explanation: `Answered range sum [${qL}..${qR}] = ${total} in O(log n) node visits.`,
    activeCodeLines: [6],
    state: {
      nodes,
      edges,
      frontierTitle: "Final Answer",
      frontierItems: [`sum(${qL}..${qR}) = ${total}`],
      visitedOrder: matchedIds,
    },
    highlights: matchedIds.map((id) => ({ id, role: "success" })),
    variables: { answer: total },
    metrics: { operations: steps.length },
  });

  return {
    id: "segment-tree",
    label: "Segment Tree (Range Sum Query)",
    complexity: { time: "O(n) build, O(log n) query", space: "O(n)" },
    code: [
      "function query(node, qL, qR) {",
      "  // 1. Disjoint: return 0",
      "  if (qR < node.l || qL > node.r) return 0;",
      "  // 2. Full overlap: return cached node.sum",
      "  if (qL <= node.l && node.r <= qR) return node.sum;",
      "  // 3. Partial overlap: sum left + right children",
      "  return query(node.left, qL, qR) + query(node.right, qL, qR);",
      "}",
    ],
    steps,
  };
}
