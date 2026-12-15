import type {
  GraphEdgeItem,
  GraphNodeItem,
  TreeGraphState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export interface GraphPreset {
  id: string;
  name: string;
  nodes: GraphNodeItem[];
  edges: GraphEdgeItem[];
  defaultStart: string;
  defaultTarget: string;
}

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: "metro",
    name: "Layered Network (6 Nodes)",
    defaultStart: "A",
    defaultTarget: "F",
    nodes: [
      { id: "A", label: "A", x: 100, y: 180 },
      { id: "B", label: "B", x: 250, y: 90 },
      { id: "C", label: "C", x: 250, y: 270 },
      { id: "D", label: "D", x: 420, y: 90 },
      { id: "E", label: "E", x: 420, y: 270 },
      { id: "F", label: "F", x: 580, y: 180 },
    ],
    edges: [
      { id: "e-AB", from: "A", to: "B" },
      { id: "e-AC", from: "A", to: "C" },
      { id: "e-BD", from: "B", to: "D" },
      { id: "e-BE", from: "B", to: "E" },
      { id: "e-CE", from: "C", to: "E" },
      { id: "e-DF", from: "D", to: "F" },
      { id: "e-EF", from: "E", to: "F" },
    ],
  },
  {
    id: "tree",
    name: "Binary Tree Hierarchy",
    defaultStart: "1",
    defaultTarget: "6",
    nodes: [
      { id: "1", label: "1", x: 340, y: 55 },
      { id: "2", label: "2", x: 200, y: 155 },
      { id: "3", label: "3", x: 480, y: 155 },
      { id: "4", label: "4", x: 120, y: 270 },
      { id: "5", label: "5", x: 270, y: 270 },
      { id: "6", label: "6", x: 410, y: 270 },
      { id: "7", label: "7", x: 560, y: 270 },
    ],
    edges: [
      { id: "e-12", from: "1", to: "2" },
      { id: "e-13", from: "1", to: "3" },
      { id: "e-24", from: "2", to: "4" },
      { id: "e-25", from: "2", to: "5" },
      { id: "e-36", from: "3", to: "6" },
      { id: "e-37", from: "3", to: "7" },
    ],
  },
  {
    id: "cyclic",
    name: "Cyclic Mesh Graph",
    defaultStart: "S",
    defaultTarget: "T",
    nodes: [
      { id: "S", label: "S", x: 95, y: 180 },
      { id: "U", label: "U", x: 240, y: 80 },
      { id: "V", label: "V", x: 240, y: 280 },
      { id: "W", label: "W", x: 410, y: 180 },
      { id: "X", label: "X", x: 410, y: 65 },
      { id: "T", label: "T", x: 575, y: 180 },
    ],
    edges: [
      { id: "e-SU", from: "S", to: "U" },
      { id: "e-SV", from: "S", to: "V" },
      { id: "e-UV", from: "U", to: "V" },
      { id: "e-UW", from: "U", to: "W" },
      { id: "e-UX", from: "U", to: "X" },
      { id: "e-VW", from: "V", to: "W" },
      { id: "e-WT", from: "W", to: "T" },
      { id: "e-XT", from: "X", to: "T" },
    ],
  },
];

const BFS_CODE = [
  "function bfs(adj, start, target) {",
  "  const queue = [start], visited = new Set([start]);",
  "  while (queue.length > 0) {",
  "    const node = queue.shift(); // FIFO pop",
  "    if (node === target) return reconstructPath(node);",
  "    for (const neighbor of adj[node]) {",
  "      if (!visited.has(neighbor)) {",
  "        visited.add(neighbor);",
  "        queue.push(neighbor); // enqueue wave",
  "      }",
  "    }",
  "  }",
  "}",
];

const DFS_CODE = [
  "function dfs(adj, start, target) {",
  "  const stack = [start], visited = new Set();",
  "  while (stack.length > 0) {",
  "    const node = stack.pop(); // LIFO pop",
  "    if (visited.has(node)) continue;",
  "    visited.add(node);",
  "    if (node === target) return visited;",
  "    for (const neighbor of adj[node]) {",
  "      if (!visited.has(neighbor)) stack.push(neighbor);",
  "    }",
  "  }",
  "}",
];

function buildAdjacency(nodes: GraphNodeItem[], edges: GraphEdgeItem[]) {
  const adj: Record<string, { to: string; edgeId: string }[]> = {};
  for (const n of nodes) adj[n.id] = [];
  for (const e of edges) {
    if (adj[e.from]) adj[e.from].push({ to: e.to, edgeId: e.id });
    if (!e.directed && adj[e.to]) adj[e.to].push({ to: e.from, edgeId: e.id });
  }
  return adj;
}

function reconstructPath(parent: Record<string, string | null>, target: string): string[] {
  const path: string[] = [];
  let cur: string | null = target;
  while (cur) {
    path.unshift(cur);
    cur = parent[cur] ?? null;
  }
  return path;
}

export function generateBfsTrace(
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  startId: string,
  targetId?: string
): VisualTrace<TreeGraphState> {
  const safeStart = nodes.some((n) => n.id === startId) ? startId : nodes[0]?.id ?? "";
  const adj = buildAdjacency(nodes, edges);
  const steps: VisualStep<TreeGraphState>[] = [];

  const queue: string[] = safeStart ? [safeStart] : [];
  const visited = new Set<string>(safeStart ? [safeStart] : []);
  const visitedOrder: string[] = [];
  const dist: Record<string, number> = safeStart ? { [safeStart]: 0 } : {};
  const parent: Record<string, string | null> = safeStart ? { [safeStart]: null } : {};
  let ops = 0;

  const snapshotNodes = (): GraphNodeItem[] =>
    nodes.map((n) => ({
      ...n,
      distance: dist[n.id],
      orderBadge: visitedOrder.includes(n.id)
        ? visitedOrder.indexOf(n.id) + 1
        : undefined,
    }));

  const makeHighlights = (
    activeId?: string,
    compareIds: string[] = [],
    pathNodes: string[] = []
  ): VisualHighlight[] =>
    nodes.map((n) => {
      if (n.id === activeId) return { id: n.id, role: "active", label: "curr" };
      if (pathNodes.includes(n.id)) return { id: n.id, role: "success", label: "path" };
      if (compareIds.includes(n.id)) return { id: n.id, role: "compare", label: "next" };
      if (visitedOrder.includes(n.id)) return { id: n.id, role: "success" };
      if (queue.includes(n.id)) return { id: n.id, role: "mutate", label: "queued" };
      return { id: n.id, role: "dim" };
    });

  steps.push({
    stepIndex: 0,
    title: `Initialize BFS Queue at ${safeStart}`,
    explanation: `Enqueue start node ${safeStart} at distance 0. BFS uses a FIFO Queue so closer nodes always finish before farther ones.`,
    intuitionNote: "First-In-First-Out guarantees level-by-level expansion (shortest unweighted path).",
    activeCodeLines: [1, 2],
    state: {
      nodes: snapshotNodes(),
      edges,
      activeEdgeIds: [],
      frontierTitle: "FIFO Queue (front -> back)",
      frontierItems: [...queue],
      visitedOrder: [],
    },
    highlights: makeHighlights(undefined, [], []),
    variables: { start: safeStart, target: targetId ?? "All", queue: `[${queue.join(", ")}]`, visited: 1 },
    metrics: { operations: 1, comparisons: 0, memoryUnits: queue.length },
  });

  while (queue.length > 0) {
    const curr = queue.shift()!;
    visitedOrder.push(curr);
    ops++;

    steps.push({
      stepIndex: steps.length,
      title: `Dequeue ${curr} (dist ${dist[curr]})`,
      explanation: `Pop ${curr} from the front of the queue. Distance from ${safeStart} is ${dist[curr]} hop${dist[curr] === 1 ? "" : "s"}.`,
      activeCodeLines: [3, 4],
      state: {
        nodes: snapshotNodes(),
        edges,
        activeEdgeIds: [],
        frontierTitle: "FIFO Queue (front -> back)",
        frontierItems: [...queue],
        visitedOrder: [...visitedOrder],
      },
      highlights: makeHighlights(curr),
      variables: {
        curr,
        dist: dist[curr],
        queue: `[${queue.join(", ")}]`,
        visited: visitedOrder.join(" -> "),
      },
      metrics: { operations: ops, comparisons: 0, memoryUnits: queue.length + visited.size },
    });

    if (targetId && curr === targetId) {
      const shortestPath = reconstructPath(parent, curr);
      const pathEdgeIds = edges
        .filter((e) => {
          for (let i = 0; i < shortestPath.length - 1; i++) {
            const a = shortestPath[i];
            const b = shortestPath[i + 1];
            if ((e.from === a && e.to === b) || (e.from === b && e.to === a)) return true;
          }
          return false;
        })
        .map((e) => e.id);

      steps.push({
        stepIndex: steps.length,
        title: `Reached Target ${targetId} in ${dist[curr]} Hops!`,
        explanation: `BFS guarantees ${shortestPath.join(" -> ")} is a shortest path (${dist[curr]} edges).`,
        activeCodeLines: [5],
        state: {
          nodes: snapshotNodes(),
          edges,
          activeEdgeIds: pathEdgeIds,
          frontierTitle: "FIFO Queue (front -> back)",
          frontierItems: [...queue],
          visitedOrder: [...visitedOrder],
          pathNodes: shortestPath,
        },
        highlights: makeHighlights(undefined, [], shortestPath),
        variables: { shortestPath: shortestPath.join(" -> "), hops: dist[curr] },
        metrics: { operations: ops, comparisons: 0, memoryUnits: visited.size },
      });
      return {
        id: "bfs-traversal",
        label: "Breadth-First Search (Queue)",
        complexity: { time: "O(V + E)", space: "O(V)" },
        code: BFS_CODE,
        steps,
      };
    }

    for (const { to, edgeId } of adj[curr] ?? []) {
      ops++;
      if (!visited.has(to)) {
        visited.add(to);
        dist[to] = dist[curr] + 1;
        parent[to] = curr;
        queue.push(to);

        steps.push({
          stepIndex: steps.length,
          title: `Discover Neighbor ${to} from ${curr}`,
          explanation: `${to} is unvisited. Mark visited, set distance = ${dist[to]}, and push ${to} to the back of the queue.`,
          activeCodeLines: [6, 7, 8, 9],
          state: {
            nodes: snapshotNodes(),
            edges,
            activeEdgeIds: [edgeId],
            frontierTitle: "FIFO Queue (front -> back)",
            frontierItems: [...queue],
            visitedOrder: [...visitedOrder],
          },
          highlights: makeHighlights(curr, [to]),
          variables: {
            curr,
            neighbor: to,
            newDist: dist[to],
            queue: `[${queue.join(", ")}]`,
          },
          metrics: { operations: ops, comparisons: 0, memoryUnits: queue.length + visited.size },
        });
      }
    }
  }

  steps.push({
    stepIndex: steps.length,
    title: "BFS Complete",
    explanation: `Visited ${visitedOrder.length} reachable node(s) in level order: ${visitedOrder.join(" -> ")}.`,
    activeCodeLines: [12],
    state: {
      nodes: snapshotNodes(),
      edges,
      activeEdgeIds: [],
      frontierTitle: "FIFO Queue (empty)",
      frontierItems: [],
      visitedOrder: [...visitedOrder],
    },
    highlights: makeHighlights(),
    variables: { order: visitedOrder.join(" -> "), totalVisited: visitedOrder.length },
    metrics: { operations: ops, comparisons: 0, memoryUnits: visited.size },
  });

  return {
    id: "bfs-traversal",
    label: "Breadth-First Search (Queue)",
    complexity: { time: "O(V + E)", space: "O(V)" },
    code: BFS_CODE,
    steps,
  };
}

export function generateDfsTrace(
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  startId: string,
  targetId?: string
): VisualTrace<TreeGraphState> {
  const safeStart = nodes.some((n) => n.id === startId) ? startId : nodes[0]?.id ?? "";
  const adj = buildAdjacency(nodes, edges);
  const steps: VisualStep<TreeGraphState>[] = [];

  const stack: string[] = safeStart ? [safeStart] : [];
  const visited = new Set<string>();
  const visitedOrder: string[] = [];
  const parent: Record<string, string | null> = safeStart ? { [safeStart]: null } : {};
  let ops = 0;

  const snapshotNodes = (): GraphNodeItem[] =>
    nodes.map((n) => ({
      ...n,
      orderBadge: visitedOrder.includes(n.id)
        ? visitedOrder.indexOf(n.id) + 1
        : undefined,
    }));

  const makeHighlights = (
    activeId?: string,
    compareIds: string[] = [],
    pathNodes: string[] = []
  ): VisualHighlight[] =>
    nodes.map((n) => {
      if (n.id === activeId) return { id: n.id, role: "active", label: "curr" };
      if (pathNodes.includes(n.id)) return { id: n.id, role: "success", label: "found" };
      if (compareIds.includes(n.id)) return { id: n.id, role: "compare", label: "push" };
      if (visited.has(n.id)) return { id: n.id, role: "success" };
      if (stack.includes(n.id)) return { id: n.id, role: "mutate", label: "stacked" };
      return { id: n.id, role: "dim" };
    });

  steps.push({
    stepIndex: 0,
    title: `Initialize DFS Stack at ${safeStart}`,
    explanation: `Push start node ${safeStart} onto the LIFO Stack. DFS always pops the most recently discovered node to go deep first.`,
    intuitionNote: "Last-In-First-Out explores one branch to its dead-end before backtracking.",
    activeCodeLines: [1, 2],
    state: {
      nodes: snapshotNodes(),
      edges,
      activeEdgeIds: [],
      frontierTitle: "LIFO Stack (bottom -> top)",
      frontierItems: [...stack],
      visitedOrder: [],
    },
    highlights: makeHighlights(),
    variables: { start: safeStart, target: targetId ?? "All", stack: `[${stack.join(", ")}]` },
    metrics: { operations: 1, comparisons: 0, memoryUnits: stack.length },
  });

  while (stack.length > 0) {
    const curr = stack.pop()!;
    ops++;
    if (visited.has(curr)) continue;

    visited.add(curr);
    visitedOrder.push(curr);

    steps.push({
      stepIndex: steps.length,
      title: `Pop & Visit ${curr}`,
      explanation: `Pop ${curr} from top of stack and mark it visited (#${visitedOrder.length}).`,
      activeCodeLines: [3, 4, 6],
      state: {
        nodes: snapshotNodes(),
        edges,
        activeEdgeIds: [],
        frontierTitle: "LIFO Stack (bottom -> top)",
        frontierItems: [...stack],
        visitedOrder: [...visitedOrder],
      },
      highlights: makeHighlights(curr),
      variables: {
        curr,
        stack: `[${stack.join(", ")}]`,
        visited: visitedOrder.join(" -> "),
      },
      metrics: { operations: ops, comparisons: 0, memoryUnits: stack.length + visited.size },
    });

    if (targetId && curr === targetId) {
      const path = reconstructPath(parent, curr);
      steps.push({
        stepIndex: steps.length,
        title: `Reached Target ${targetId}!`,
        explanation: `DFS reached ${targetId} along path ${path.join(" -> ")} (note: DFS paths are not guaranteed shortest).`,
        activeCodeLines: [7],
        state: {
          nodes: snapshotNodes(),
          edges,
          activeEdgeIds: [],
          frontierTitle: "LIFO Stack (bottom -> top)",
          frontierItems: [...stack],
          visitedOrder: [...visitedOrder],
          pathNodes: path,
        },
        highlights: makeHighlights(undefined, [], path),
        variables: { path: path.join(" -> "), visitedCount: visitedOrder.length },
        metrics: { operations: ops, comparisons: 0, memoryUnits: visited.size },
      });
      return {
        id: "dfs-traversal",
        label: "Depth-First Search (Stack)",
        complexity: { time: "O(V + E)", space: "O(V)" },
        code: DFS_CODE,
        steps,
      };
    }

    const neighbors = [...(adj[curr] ?? [])].reverse();
    for (const { to, edgeId } of neighbors) {
      ops++;
      if (!visited.has(to)) {
        if (!(to in parent)) parent[to] = curr;
        stack.push(to);
        steps.push({
          stepIndex: steps.length,
          title: `Push Neighbor ${to} onto Stack`,
          explanation: `${to} is unvisited. Push ${to} onto the top of the stack so DFS explores it next.`,
          activeCodeLines: [8, 9],
          state: {
            nodes: snapshotNodes(),
            edges,
            activeEdgeIds: [edgeId],
            frontierTitle: "LIFO Stack (bottom -> top)",
            frontierItems: [...stack],
            visitedOrder: [...visitedOrder],
          },
          highlights: makeHighlights(curr, [to]),
          variables: { curr, pushed: to, stack: `[${stack.join(", ")}]` },
          metrics: { operations: ops, comparisons: 0, memoryUnits: stack.length + visited.size },
        });
      }
    }
  }

  steps.push({
    stepIndex: steps.length,
    title: "DFS Complete",
    explanation: `Explored ${visitedOrder.length} node(s) in depth-first order: ${visitedOrder.join(" -> ")}.`,
    activeCodeLines: [11],
    state: {
      nodes: snapshotNodes(),
      edges,
      activeEdgeIds: [],
      frontierTitle: "LIFO Stack (empty)",
      frontierItems: [],
      visitedOrder: [...visitedOrder],
    },
    highlights: makeHighlights(),
    variables: { order: visitedOrder.join(" -> "), totalVisited: visitedOrder.length },
    metrics: { operations: ops, comparisons: 0, memoryUnits: visited.size },
  });

  return {
    id: "dfs-traversal",
    label: "Depth-First Search (Stack)",
    complexity: { time: "O(V + E)", space: "O(V)" },
    code: DFS_CODE,
    steps,
  };
}
