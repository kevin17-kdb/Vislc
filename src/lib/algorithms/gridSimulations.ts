import type { VisualStep, VisualTrace } from "@/lib/viz/types";

export interface GridSimulationStepState {
  variant: "islands" | "oranges";
  grid: number[][];
  islandIds?: number[][];
  activeCell: [number, number] | null;
  frontier: [number, number][];
  primaryCounter: number;
  secondaryCounter?: number;
  labelMetric: string;
}

export function generateIslandsGridTrace(
  customGrid?: number[][]
): VisualTrace<GridSimulationStepState> {
  const baseGrid =
    customGrid && customGrid.length > 0
      ? customGrid.map((r) => [...r])
      : [
          [1, 1, 0, 0, 0],
          [1, 1, 0, 1, 0],
          [0, 0, 0, 1, 1],
          [0, 1, 0, 0, 0],
        ];

  const rows = baseGrid.length;
  const cols = baseGrid[0].length;
  const islandIds = Array.from({ length: rows }, () => Array(cols).fill(0));
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const steps: VisualStep<GridSimulationStepState>[] = [];
  let islands = 0;

  const cloneGrid = () => baseGrid.map((r) => [...r]);
  const cloneIds = () => islandIds.map((r) => [...r]);

  steps.push({
    stepIndex: 0,
    title: "Scan Map for Unvisited Land ('1')",
    explanation: `Every green tile (1) is land, and every blue tile (0) is water. Connected land tiles form one single island.`,
    beginnerText: `Look at this ocean map. Tap any cell to toggle land or water! Whenever we discover an unvisited green land tile, we count +1 Island and flood-fill its connected neighbors.`,
    intermediateText: `Iterate (r, c): on unvisited grid[r][c] === 1, increment count and BFS/DFS all 4-directional connected land cells.`,
    advancedText: `Connected components over implicit 4-neighbor planar grid graph in O(R·C) time and space.`,
    activeCodeLines: [1, 2],
    state: {
      variant: "islands",
      grid: cloneGrid(),
      islandIds: cloneIds(),
      activeCell: null,
      frontier: [],
      primaryCounter: 0,
      labelMetric: "Islands Found",
    },
    highlights: [],
    variables: { rows, cols, islands: 0 },
    metrics: { operations: 0 },
  });

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (baseGrid[r][c] === 1 && !visited[r][c]) {
        islands++;
        const q: [number, number][] = [[r, c]];
        visited[r][c] = true;
        islandIds[r][c] = islands;

        while (q.length > 0) {
          const [cr, cc] = q.shift()!;
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (
              nr >= 0 &&
              nr < rows &&
              nc >= 0 &&
              nc < cols &&
              baseGrid[nr][nc] === 1 &&
              !visited[nr][nc]
            ) {
              visited[nr][nc] = true;
              islandIds[nr][nc] = islands;
              q.push([nr, nc]);
            }
          }

          steps.push({
            stepIndex: steps.length,
            title: `Flood-Fill Island #${islands} at (${cr}, ${cc})`,
            explanation: `Mark connected land at row ${cr}, col ${cc} as part of Island #${islands} so we never count it again.`,
            beginnerText: `Exploring from (${cr}, ${cc}) and tagging all connected green tiles as Island #${islands}!`,
            intermediateText: `BFS visits (${cr}, ${cc}), marking 4-directional land neighbors visited under component ${islands}.`,
            advancedText: `Expand BFS frontier for component #${islands} with queue size ${q.length}.`,
            activeCodeLines: [4, 5, 6],
            state: {
              variant: "islands",
              grid: cloneGrid(),
              islandIds: cloneIds(),
              activeCell: [cr, cc],
              frontier: [...q],
              primaryCounter: islands,
              labelMetric: "Islands Found",
            },
            highlights: [{ id: `cell-${cr}-${cc}`, role: "success" }],
            variables: { islands, current: `(${cr},${cc})`, queueSize: q.length },
            metrics: { operations: steps.length },
          });
        }
      }
    }
  }

  return {
    id: "number-of-islands",
    label: "Grid BFS Flood Fill O(R·C)",
    complexity: { time: "O(R · C)", space: "O(R · C)" },
    code: [
      "let islands = 0;",
      "for (let r = 0; r < rows; r++)",
      "  for (let c = 0; c < cols; c++)",
      "    if (grid[r][c] === 1) {",
      "      islands++;",
      "      bfsFloodFill(grid, r, c);",
      "    }",
    ],
    steps,
  };
}

export function generateRottingOrangesTrace(
  customGrid?: number[][]
): VisualTrace<GridSimulationStepState> {
  const g =
    customGrid && customGrid.length > 0
      ? customGrid.map((r) => [...r])
      : [
          [2, 1, 1],
          [1, 1, 0],
          [0, 1, 1],
        ];
  const rows = g.length;
  const cols = g[0].length;
  const steps: VisualStep<GridSimulationStepState>[] = [];

  let queue: [number, number][] = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) queue.push([r, c]);
      if (g[r][c] === 1) fresh++;
    }
  }

  let minutes = 0;
  steps.push({
    stepIndex: 0,
    title: `Minute 0 · ${queue.length} Rotten, ${fresh} Fresh`,
    explanation: `All initially rotten oranges enter the Multi-Source BFS queue at Minute 0 and spread outward together each minute.`,
    beginnerText: `Notice how rotten oranges infect their 4 adjacent fresh neighbors every 1 minute, spreading like ripples from all rotten oranges at once!`,
    intermediateText: `Seed queue with all initially rotten cells (value 2) and track remaining fresh count = ${fresh}.`,
    advancedText: `Multi-source unweighted shortest path: distance layer k represents infection timestamp Minute k.`,
    activeCodeLines: [1, 2],
    state: {
      variant: "oranges",
      grid: g.map((r) => [...r]),
      activeCell: queue[0] ?? null,
      frontier: [...queue],
      primaryCounter: minutes,
      secondaryCounter: fresh,
      labelMetric: "Minutes Elapsed",
    },
    highlights: [],
    variables: { minutes: 0, freshRemaining: fresh, frontier: queue.length },
    metrics: { operations: 0 },
  });

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (queue.length > 0 && fresh > 0) {
    const nextQueue: [number, number][] = [];
    for (const [r, c] of queue) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          nextQueue.push([nr, nc]);
        }
      }
    }
    if (nextQueue.length === 0) break;
    minutes++;
    queue = nextQueue;

    steps.push({
      stepIndex: steps.length,
      title: `Minute ${minutes} · ${nextQueue.length} Newly Rotted (${fresh} Fresh Left)`,
      explanation: `Minute ${minutes} spread rot to ${nextQueue.length} neighboring orange(s). Remaining fresh oranges: ${fresh}.`,
      beginnerText: `Minute ${minutes}: rot jumped 1 step outward to ${nextQueue.length} fresh orange(s)! ${fresh === 0 ? "All oranges are now rotten!" : `${fresh} fresh left.`}`,
      intermediateText: `BFS level ${minutes} completes cleanly; next frontier has ${nextQueue.length} cells, fresh = ${fresh}.`,
      advancedText: `Level-synchronous BFS transition at t=${minutes}; queue size=${nextQueue.length}, residual=${fresh}.`,
      activeCodeLines: [4, 5, 6],
      state: {
        variant: "oranges",
        grid: g.map((r) => [...r]),
        activeCell: nextQueue[0],
        frontier: [...nextQueue],
        primaryCounter: minutes,
        secondaryCounter: fresh,
        labelMetric: "Minutes Elapsed",
      },
      highlights: [],
      variables: { minutes, newlyInfected: nextQueue.length, freshRemaining: fresh },
      metrics: { operations: steps.length },
    });
  }

  return {
    id: "rotting-oranges-bfs",
    label: "Multi-Source BFS Wave O(R·C)",
    complexity: { time: "O(R · C)", space: "O(R · C)" },
    code: [
      "const q = allRottenCoords(); let mins = 0;",
      "while (q.length && fresh > 0) {",
      "  for (const [r, c] of levelBatch(q)) {",
      "    rotNeighbors(r, c, nextQ);",
      "  }",
      "  mins++; q = nextQ;",
      "}",
      "return fresh === 0 ? mins : -1;",
    ],
    steps,
  };
}
