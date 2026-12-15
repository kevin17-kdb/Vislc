import type {
  ArrayPointerState,
  GraphEdgeItem,
  GraphNodeItem,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

function makeEls(vals: (number | string)[]) {
  return vals.map((value, index) => ({ id: `el-${index}`, value, index }));
}

/* ---------------- TOPOLOGICAL SORT (KAHN'S ALGORITHM) ---------------- */

export function generateTopoSortTrace(): VisualTrace<TreeGraphState> {
  const nodes: GraphNodeItem[] = [
    { id: "A", label: "A", x: 110, y: 165 },
    { id: "B", label: "B", x: 270, y: 80 },
    { id: "C", label: "C", x: 270, y: 250 },
    { id: "D", label: "D", x: 440, y: 165 },
    { id: "E", label: "E", x: 590, y: 165 },
  ];
  const edges: GraphEdgeItem[] = [
    { id: "e-AB", from: "A", to: "B", directed: true },
    { id: "e-AC", from: "A", to: "C", directed: true },
    { id: "e-BD", from: "B", to: "D", directed: true },
    { id: "e-CD", from: "C", to: "D", directed: true },
    { id: "e-DE", from: "D", to: "E", directed: true },
  ];

  const indeg: Record<string, number> = { A: 0, B: 1, C: 1, D: 2, E: 1 };
  const adj: Record<string, string[]> = { A: ["B", "C"], B: ["D"], C: ["D"], D: ["E"], E: [] };
  const queue = Object.keys(indeg).filter((k) => indeg[k] === 0);
  const order: string[] = [];
  const steps: VisualStep<TreeGraphState>[] = [];

  const snapNodes = () =>
    nodes.map((n) => ({
      ...n,
      distance: `in=${indeg[n.id]}`,
      orderBadge: order.includes(n.id) ? order.indexOf(n.id) + 1 : undefined,
    }));

  steps.push({
    stepIndex: 0,
    title: "Compute In-Degrees & Seed Queue",
    explanation: `Count prerequisites (in-degree) for each node. Only A has in-degree 0, so enqueue A first.`,
    activeCodeLines: [1, 2],
    state: {
      nodes: snapNodes(),
      edges,
      frontierTitle: "In-Degree 0 Queue",
      frontierItems: [...queue],
      visitedOrder: [],
    },
    highlights: [{ id: "A", role: "active", label: "in=0" }],
    variables: { ...indeg, queue: `[${queue.join(", ")}]` },
    metrics: { operations: 1 },
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    order.push(u);
    const unlocked: string[] = [];
    const activeEdges: string[] = [];

    for (const v of adj[u]) {
      indeg[v]--;
      activeEdges.push(`e-${u}${v}`);
      if (indeg[v] === 0) {
        queue.push(v);
        unlocked.push(v);
      }
    }

    steps.push({
      stepIndex: steps.length,
      title: `Schedule ${u} & Relax Outgoing Edges`,
      explanation: `Pop ${u} into output order. Decrement neighbors [${adj[u].join(", ") || "none"}]. ${
        unlocked.length > 0
          ? `Newly unlocked (in-degree 0): ${unlocked.join(", ")}.`
          : "No new nodes reached 0 yet."
      }`,
      activeCodeLines: [4, 5, 6, 7],
      state: {
        nodes: snapNodes(),
        edges,
        activeEdgeIds: activeEdges,
        frontierTitle: "In-Degree 0 Queue",
        frontierItems: [...queue],
        visitedOrder: [...order],
      },
      highlights: [
        ...order.map((id) => ({ id, role: "success" as const })),
        ...unlocked.map((id) => ({ id, role: "mutate" as const, label: "in=0" })),
      ],
      variables: { popped: u, order: order.join(" -> "), queue: `[${queue.join(", ")}]` },
      metrics: { operations: steps.length + 1 },
    });
  }

  return {
    id: "topological-sort",
    label: "Kahn's Topological Sort O(V + E)",
    complexity: { time: "O(V + E)", space: "O(V + E)" },
    code: [
      "const queue = nodes.filter(n => indeg[n] === 0);",
      "const order = [];",
      "while (queue.length > 0) {",
      "  const u = queue.shift(); order.push(u);",
      "  for (const v of adj[u]) {",
      "    if (--indeg[v] === 0) queue.push(v);",
      "  }",
      "}",
    ],
    steps,
  };
}

/* ---------------- DIJKSTRA SHORTEST PATH ---------------- */

export function generateDijkstraTrace(sourceId = "A"): VisualTrace<TreeGraphState> {
  const nodes: GraphNodeItem[] = [
    { id: "A", label: "A", x: 95, y: 170 },
    { id: "B", label: "B", x: 250, y: 75 },
    { id: "C", label: "C", x: 250, y: 265 },
    { id: "D", label: "D", x: 430, y: 75 },
    { id: "E", label: "E", x: 430, y: 265 },
    { id: "F", label: "F", x: 585, y: 170 },
  ];
  const edges: GraphEdgeItem[] = [
    { id: "e-AB", from: "A", to: "B", weight: 4 },
    { id: "e-AC", from: "A", to: "C", weight: 2 },
    { id: "e-CB", from: "C", to: "B", weight: 1 },
    { id: "e-BD", from: "B", to: "D", weight: 5 },
    { id: "e-CE", from: "C", to: "E", weight: 8 },
    { id: "e-DE", from: "D", to: "E", weight: 2 },
    { id: "e-DF", from: "D", to: "F", weight: 3 },
    { id: "e-EF", from: "E", to: "F", weight: 1 },
  ];

  const src = nodes.some((n) => n.id === sourceId) ? sourceId : "A";
  const dist: Record<string, number> = {};
  nodes.forEach((n) => (dist[n.id] = n.id === src ? 0 : Infinity));
  const settled: string[] = [];
  const pq: { id: string; d: number }[] = [{ id: src, d: 0 }];
  const adj: Record<string, { to: string; w: number; edgeId: string }[]> = {};
  nodes.forEach((n) => (adj[n.id] = []));
  edges.forEach((e) => {
    adj[e.from].push({ to: e.to, w: e.weight ?? 1, edgeId: e.id });
    adj[e.to].push({ to: e.from, w: e.weight ?? 1, edgeId: e.id });
  });

  const steps: VisualStep<TreeGraphState>[] = [];
  const snapNodes = () =>
    nodes.map((n) => ({
      ...n,
      distance: dist[n.id] === Infinity ? "∞" : dist[n.id],
      orderBadge: settled.includes(n.id) ? settled.indexOf(n.id) + 1 : undefined,
    }));

  steps.push({
    stepIndex: 0,
    title: `Initialize Distances from ${src}`,
    explanation: `Set dist[${src}] = 0 and all others = ∞. Push (${src}, 0) into Min-Priority Queue.`,
    activeCodeLines: [1, 2],
    state: {
      nodes: snapNodes(),
      edges,
      frontierTitle: "Min-Heap PQ",
      frontierItems: [`${src}:0`],
      visitedOrder: [],
    },
    highlights: [{ id: src, role: "active", label: "d=0" }],
    variables: Object.fromEntries(Object.entries(dist).map(([k, v]) => [k, v === Infinity ? "∞" : v])),
    metrics: { operations: 1 },
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a.d - b.d);
    const { id: u, d } = pq.shift()!;
    if (d > dist[u] || settled.includes(u)) continue;
    settled.push(u);

    const relaxedEdges: string[] = [];
    const relaxedNodes: string[] = [];

    for (const { to, w, edgeId } of adj[u]) {
      if (dist[u] + w < dist[to]) {
        dist[to] = dist[u] + w;
        pq.push({ id: to, d: dist[to] });
        relaxedEdges.push(edgeId);
        relaxedNodes.push(to);
      }
    }

    steps.push({
      stepIndex: steps.length,
      title: `Settle ${u} (dist=${d}) & Relax Neighbors`,
      explanation: `Pop minimum node ${u} with finalized distance ${d}. ${
        relaxedNodes.length > 0
          ? `Improved neighbors: ${relaxedNodes.map((v) => `${v}->${dist[v]}`).join(", ")}.`
          : "No neighbor distances improved."
      }`,
      activeCodeLines: [4, 5, 6, 7],
      state: {
        nodes: snapNodes(),
        edges,
        activeEdgeIds: relaxedEdges,
        frontierTitle: "Min-Heap PQ",
        frontierItems: pq.map((p) => `${p.id}:${p.d}`),
        visitedOrder: settled.map((id) => `${id}(${dist[id]})`),
      },
      highlights: [
        ...settled.map((id) => ({ id, role: "success" as const })),
        { id: u, role: "active", label: `final=${d}` },
        ...relaxedNodes.map((id) => ({ id, role: "mutate" as const, label: `d=${dist[id]}` })),
      ],
      variables: Object.fromEntries(Object.entries(dist).map(([k, v]) => [k, v === Infinity ? "∞" : v])),
      metrics: { operations: steps.length + 1 },
    });
  }

  return {
    id: "shortest-path-mst",
    label: "Dijkstra's Shortest Path O((V+E) log V)",
    complexity: { time: "O((V+E) log V)", space: "O(V)" },
    code: [
      "dist[src] = 0; pq.push([0, src]);",
      "while (!pq.empty()) {",
      "  const [d, u] = pq.popMin();",
      "  if (d > dist[u]) continue;",
      "  for (const [v, w] of adj[u]) {",
      "    if (d + w < dist[v]) { dist[v] = d + w; pq.push([dist[v], v]); }",
      "  }",
      "}",
    ],
    steps,
  };
}

/* ---------------- BACKTRACKING (SUBSETS TREE) ---------------- */

export function generateBacktrackingSubsetsTrace(
  rawItems: string[]
): VisualTrace<TreeGraphState> {
  const items = (rawItems.length > 0 ? rawItems : ["1", "2", "3"]).slice(0, 3);
  const nodes: GraphNodeItem[] = [];
  const edges: GraphEdgeItem[] = [];
  const steps: VisualStep<TreeGraphState>[] = [];
  const results: string[] = [];

  // Build full binary decision tree first so coordinates remain clean
  interface BtNode {
    id: string;
    label: string;
    idx: number;
    path: string[];
    x: number;
    y: number;
  }

  const btNodes: BtNode[] = [];
  function buildTree(idx: number, path: string[], x: number, y: number, spread: number, parentId?: string) {
    const id = `bt-${btNodes.length}`;
    const label = `[${path.join(",")}]`;
    btNodes.push({ id, label, idx, path: [...path], x, y });
    nodes.push({ id, label, x, y });
    if (parentId) edges.push({ id: `e-${parentId}-${id}`, from: parentId, to: id });
    if (idx < items.length) {
      buildTree(idx + 1, [...path, items[idx]], x - spread, y + 72, spread * 0.52, id);
      buildTree(idx + 1, path, x + spread, y + 72, spread * 0.52, id);
    }
  }
  buildTree(0, [], 340, 42, 165);

  const visitedIds: string[] = [];
  function dfsTrace(nodeIdx: number) {
    const node = btNodes[nodeIdx];
    visitedIds.push(node.id);
    const isLeaf = node.idx === items.length;
    if (isLeaf) results.push(node.label);

    steps.push({
      stepIndex: steps.length,
      title: isLeaf
        ? `Leaf Reached -> Emit ${node.label}`
        : `Depth ${node.idx}: Path ${node.label} (Include/Skip ${items[node.idx]})`,
      explanation: isLeaf
        ? `Reached end of items. Record subset copy ${node.label} and backtrack up!`
        : `At item ${items[node.idx]}, branch left to INCLUDE it or branch right to SKIP it.`,
      activeCodeLines: isLeaf ? [2] : [4, 5, 6],
      state: {
        nodes,
        edges,
        frontierTitle: "Current Recursion Stack",
        frontierItems: node.path.length > 0 ? node.path : ["∅"],
        visitedOrder: [...results],
      },
      highlights: [
        ...visitedIds.map((id) => ({ id, role: "compare" as const })),
        { id: node.id, role: isLeaf ? "success" : "active", label: isLeaf ? "emit" : "curr" },
      ],
      variables: { index: node.idx, currentPath: node.label, subsetsFound: results.length },
      metrics: { operations: steps.length + 1 },
    });
  }

  // Pre-order DFS traversal matching build order
  for (let i = 0; i < btNodes.length; i++) dfsTrace(i);

  return {
    id: "backtracking",
    label: "Backtracking Decision Tree O(2^n)",
    complexity: { time: "O(n · 2^n)", space: "O(n)" },
    code: [
      "function backtrack(i, path) {",
      "  if (i === nums.length) { res.push([...path]); return; }",
      "  path.push(nums[i]);     // 1. Choose",
      "  backtrack(i + 1, path); // 2. Explore",
      "  path.pop();             // 3. Undo (Backtrack)",
      "  backtrack(i + 1, path); // 4. Explore without",
      "}",
    ],
    steps,
  };
}

/* ---------------- GREEDY VS DP COUNTEREXAMPLE (COIN CHANGE) ---------------- */

export function generateGreedyVsDpCoinTrace(
  rawCoins: number[],
  rawAmount: number
): {
  optimal: VisualTrace<ArrayPointerState>;
  greedy: VisualTrace<ArrayPointerState>;
} {
  const coins = (rawCoins.length > 0 ? rawCoins : [1, 3, 4]).filter((c) => c > 0).slice(0, 5);
  const amount = Math.max(1, Math.min(rawAmount, 12));

  // DP Trace
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  const dpSteps: VisualStep<ArrayPointerState>[] = [
    {
      stepIndex: 0,
      title: `Initialize DP Table [0..${amount}]`,
      explanation: `Coins = [${coins.join(", ")}], target = ${amount}. dp[x] stores exact minimum coins for amount x.`,
      activeCodeLines: [1, 2],
      state: { elements: makeEls(dp.map((v) => (v === Infinity ? "∞" : v))), auxLabel: `Coins [${coins.join(",")}]` },
      highlights: [{ id: "el-0", role: "success", label: "0" }],
      variables: { amount, coins: coins.join(", ") },
      metrics: { operations: 0 },
    },
  ];

  for (let x = 1; x <= amount; x++) {
    for (const c of coins) {
      if (x - c >= 0 && dp[x - c] + 1 < dp[x]) {
        dp[x] = dp[x - c] + 1;
      }
    }
    dpSteps.push({
      stepIndex: dpSteps.length,
      title: `dp[${x}] = ${dp[x] === Infinity ? "∞" : dp[x]}`,
      explanation: `Checked every coin [${coins.join(", ")}] -> best for ${x} is ${dp[x]} coin(s).`,
      activeCodeLines: [4, 5],
      state: { elements: makeEls(dp.map((v) => (v === Infinity ? "∞" : v))), auxLabel: `dp[${x}] = ${dp[x]}` },
      highlights: [{ id: `el-${x}`, role: x === amount ? "success" : "active", label: `dp[${x}]` }],
      variables: { x, bestCoins: dp[x] === Infinity ? "∞" : dp[x] },
      metrics: { operations: dpSteps.length },
    });
  }

  // Greedy Trace
  const sortedCoins = [...coins].sort((a, b) => b - a);
  let rem = amount;
  const picked: number[] = [];
  const greedySteps: VisualStep<ArrayPointerState>[] = [
    {
      stepIndex: 0,
      title: `Greedy Picks Largest Coin First`,
      explanation: `Try largest coin ≤ remaining amount. Warning: Greedy can miss better combinations (e.g. [1,3,4] for 6 picks 4+1+1=3 instead of 3+3=2)!`,
      activeCodeLines: [1],
      state: { elements: makeEls(sortedCoins), auxLabel: `rem = ${rem}` },
      highlights: [],
      variables: { remaining: rem, picked: "[]" },
      metrics: { operations: 0 },
    },
  ];

  for (let i = 0; i < sortedCoins.length && rem > 0; i++) {
    while (sortedCoins[i] <= rem) {
      rem -= sortedCoins[i];
      picked.push(sortedCoins[i]);
      greedySteps.push({
        stepIndex: greedySteps.length,
        title: `Greedy Takes ${sortedCoins[i]} (rem=${rem})`,
        explanation: `Picked ${sortedCoins[i]} -> chosen = [${picked.join(" + ")}] (${picked.length} coins).`,
        activeCodeLines: [2, 3],
        state: { elements: makeEls(sortedCoins), auxLabel: `picked ${picked.length}: [${picked.join("+")}]` },
        highlights: [{ id: `el-${i}`, role: "mutate", label: "take" }],
        variables: { remaining: rem, coinsUsed: picked.length, picked: picked.join(" + ") },
        metrics: { operations: greedySteps.length },
      });
    }
  }

  return {
    optimal: {
      id: "coin-dp",
      label: `Optimal DP (${dp[amount]} coins)`,
      complexity: { time: "O(amount · coins)", space: "O(amount)" },
      code: [
        "const dp = Array(amount + 1).fill(Infinity); dp[0] = 0;",
        "for (let x = 1; x <= amount; x++)",
        "  for (const c of coins)",
        "    if (x - c >= 0) dp[x] = Math.min(dp[x], 1 + dp[x - c]);",
        "return dp[amount];",
      ],
      steps: dpSteps,
    },
    greedy: {
      id: "coin-greedy",
      label: `Greedy Largest-First (${rem === 0 ? `${picked.length} coins` : "Failed"})`,
      complexity: { time: "O(coins log coins)", space: "O(1)" },
      code: [
        "coins.sort((a, b) => b - a); // largest first",
        "for (const c of coins) while (c <= rem) { rem -= c; count++; }",
        "// Fails on non-canonical systems like [1, 3, 4] for 6!",
      ],
      steps: greedySteps,
    },
  };
}

/* ---------------- 1D DP (HOUSE ROBBER) ---------------- */

export function generateHouseRobberTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length > 0 ? rawNums : [2, 7, 9, 3, 1, 5]).slice(0, 10);
  const dp = Array(nums.length).fill(0);
  const steps: VisualStep<ArrayPointerState>[] = [];

  for (let i = 0; i < nums.length; i++) {
    const skip = i > 0 ? dp[i - 1] : 0;
    const rob = nums[i] + (i > 1 ? dp[i - 2] : 0);
    const take = rob >= skip;
    dp[i] = Math.max(skip, rob);

    steps.push({
      stepIndex: steps.length,
      title: `House ${i} ($${nums[i]}): ${take ? "ROB" : "SKIP"} -> dp[${i}] = ${dp[i]}`,
      explanation: `Skip gives dp[${i - 1}]=${skip}. Robbing gives ${nums[i]} + dp[${i - 2}]=${rob}. Best = ${dp[i]}.`,
      activeCodeLines: [3, 4],
      state: {
        elements: makeEls(dp),
        barsMode: true,
        auxLabel: `Houses: [${nums.join(", ")}] | Max = ${dp[i]}`,
      },
      highlights: [
        { id: `el-${i}`, role: take ? "success" : "active", label: take ? `rob(${dp[i]})` : `skip(${dp[i]})` },
        ...(i > 0 ? [{ id: `el-${i - 1}`, role: "compare" as const, label: "skip" }] : []),
      ],
      variables: { i, houseVal: nums[i], skip, rob, "dp[i]": dp[i] },
      metrics: { operations: i + 1 },
    });
  }

  return {
    id: "dp-1d-2d",
    label: "1D DP (House Robber) O(n)",
    complexity: { time: "O(n)", space: "O(n) -> O(1)" },
    code: [
      "const dp = Array(nums.length).fill(0);",
      "for (let i = 0; i < nums.length; i++) {",
      "  const skip = i > 0 ? dp[i - 1] : 0;",
      "  const rob = nums[i] + (i > 1 ? dp[i - 2] : 0);",
      "  dp[i] = Math.max(skip, rob);",
      "}",
    ],
    steps,
  };
}

/* ---------------- BIT MANIPULATION (XOR SINGLE NUMBER) ---------------- */

export function generateBitXorTrace(rawNums: number[]): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length > 0 ? rawNums : [4, 1, 2, 1, 2]).slice(0, 12);
  let xor = 0;
  const steps: VisualStep<ArrayPointerState>[] = [
    {
      stepIndex: 0,
      title: "Initialize xor = 0",
      explanation: `Because a ^ a = 0 and a ^ 0 = a, every duplicate pair cancels itself out!`,
      activeCodeLines: [1],
      state: { elements: makeEls(nums), auxLabel: "xor = 0 (0000)" },
      highlights: [],
      variables: { xor: 0, binary: "0000" },
      metrics: { operations: 0 },
    },
  ];

  nums.forEach((n, i) => {
    const prev = xor;
    xor ^= n;
    steps.push({
      stepIndex: steps.length,
      title: `xor ^= ${n} -> ${xor}`,
      explanation: `${prev} (${prev.toString(2).padStart(4, "0")}) XOR ${n} (${n.toString(2).padStart(4, "0")}) = ${xor} (${xor.toString(2).padStart(4, "0")}).`,
      activeCodeLines: [2],
      state: { elements: makeEls(nums), auxLabel: `xor = ${xor} (${xor.toString(2).padStart(4, "0")})` },
      highlights: [{ id: `el-${i}`, role: "active", label: `^${n}` }],
      variables: { i, num: n, xor, binary: xor.toString(2).padStart(4, "0") },
      metrics: { operations: i + 1 },
    });
  });

  return {
    id: "bit-manipulation",
    label: "Bitwise XOR Cancellation O(n), O(1)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let xor = 0;",
      "for (const n of nums) xor ^= n;",
      "return xor;",
    ],
    steps,
  };
}

/* ---------------- KMP STRING MATCHING ---------------- */

export function generateKmpTrace(
  rawText: string,
  rawPattern: string
): VisualTrace<ArrayPointerState> {
  const text = (rawText.trim() || "ABABDABACDABABCABAB").slice(0, 16).toUpperCase();
  const pat = (rawPattern.trim() || "ABABCABAB").slice(0, 10).toUpperCase();

  // Compute LPS
  const lps = Array(pat.length).fill(0);
  let len = 0;
  for (let i = 1; i < pat.length; ) {
    if (pat[i] === pat[len]) {
      lps[i++] = ++len;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i++] = 0;
    }
  }

  const elements = makeEls(text.split(""));
  const steps: VisualStep<ArrayPointerState>[] = [
    {
      stepIndex: 0,
      title: `Built LPS Table: [${lps.join(", ")}]`,
      explanation: `Precomputed Longest Prefix-Suffix table for "${pat}": [${lps.join(", ")}]. Text pointer i NEVER moves backward!`,
      activeCodeLines: [1, 2],
      state: { elements, auxLabel: `pat="${pat}" | lps=[${lps.join(",")}]` },
      highlights: [],
      variables: { pattern: pat, lps: `[${lps.join(", ")}]`, i: 0, j: 0 },
      metrics: { operations: 0 },
    },
  ];

  let i = 0;
  let j = 0;
  while (i < text.length && steps.length < 36) {
    if (text[i] === pat[j]) {
      i++;
      j++;
      steps.push({
        stepIndex: steps.length,
        title: `Match text[${i - 1}]=='${text[i - 1]}' (j=${j}/${pat.length})`,
        explanation: `Matched '${text[i - 1]}'! Advance both i->${i} and j->${j}.`,
        activeCodeLines: [4],
        state: {
          elements,
          windowRange: [i - j, i - 1],
          auxLabel: j === pat.length ? `FOUND AT INDEX ${i - j}!` : `Matched ${j}/${pat.length}`,
        },
        highlights: [{ id: `el-${i - 1}`, role: j === pat.length ? "success" : "active", label: `j=${j}` }],
        variables: { i, j, matchStart: i - j },
        metrics: { operations: steps.length },
      });
      if (j === pat.length) break;
    } else if (j > 0) {
      const nextJ = lps[j - 1];
      steps.push({
        stepIndex: steps.length,
        title: `Mismatch at i=${i}, j=${j} -> LPS Jump j=${nextJ}`,
        explanation: `text[${i}] ('${text[i]}') ≠ pat[${j}] ('${pat[j]}'). Jump j from ${j} to lps[${j - 1}] = ${nextJ} without moving i backward!`,
        activeCodeLines: [6],
        state: { elements, auxLabel: `LPS Fallback: j = lps[${j - 1}] = ${nextJ}` },
        highlights: [{ id: `el-${i}`, role: "mutate", label: `j->${nextJ}` }],
        variables: { i, prevJ: j, nextJ },
        metrics: { operations: steps.length },
      });
      j = nextJ;
    } else {
      steps.push({
        stepIndex: steps.length,
        title: `Mismatch at j=0 -> Advance i=${i + 1}`,
        explanation: `text[${i}] ('${text[i]}') ≠ pat[0] ('${pat[0]}'). Advance text pointer i to ${i + 1}.`,
        activeCodeLines: [7],
        state: { elements, auxLabel: `Advance i -> ${i + 1}` },
        highlights: [{ id: `el-${i}`, role: "dim", label: "i" }],
        variables: { i: i + 1, j: 0 },
        metrics: { operations: steps.length },
      });
      i++;
    }
  }

  return {
    id: "kmp-string-matching",
    label: "KMP String Matching O(n + m)",
    complexity: { time: "O(n + m)", space: "O(m)" },
    code: [
      "const lps = buildLPS(pat);",
      "let i = 0, j = 0;",
      "while (i < text.length) {",
      "  if (text[i] === pat[j]) { i++; j++; if (j === pat.length) return i - j; }",
      "  else if (j > 0) j = lps[j - 1]; // reuse prefix!",
      "  else i++;",
      "}",
    ],
    steps,
  };
}
