import type {
  ArrayElement,
  ArrayPointerState,
  GraphEdgeItem,
  GraphNodeItem,
  MatrixCell,
  MatrixGridState,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

/* ---------------- 1. GRADIENT DESCENT OPTIMIZER ---------------- */

export function generateGradientDescentTrace(
  learningRate: number,
  startX = 8
): VisualTrace<ArrayPointerState> {
  const lr = Math.max(0.05, Math.min(1.2, learningRate));
  // Minimize f(x) = x^2 => grad f'(x) = 2x (smooth for lr < 0.5, oscillates for 0.5..1.0, diverges for lr > 1.0!)
  let x = startX;
  const steps: VisualStep<ArrayPointerState>[] = [];
  const xs: number[] = [];

  for (let t = 0; t <= 8; t++) {
    const loss = Number((x * x).toFixed(3));
    const grad = Number((2 * x).toFixed(3));
    xs.push(Number(x.toFixed(2)));

    const elements: ArrayElement[] = xs.map((val, idx) => ({
      id: `el-${idx}`,
      value: val,
      index: idx,
    }));

    const diverging = lr > 1.0 && Math.abs(x) > Math.abs(startX);
    const converged = Math.abs(x) < 0.25;

    steps.push({
      stepIndex: t,
      title: diverging
        ? `Step ${t}: Overshoot! x=${x.toFixed(2)}, Loss=${loss}`
        : converged
        ? `Step ${t}: Converged Near Minimum (x=${x.toFixed(2)})`
        : `Step ${t}: x=${x.toFixed(2)} -> grad=${grad}`,
      explanation:
        t === 0
          ? `Minimize f(x) = x² starting at x = ${x.toFixed(2)} with learning rate η = ${lr}.`
          : diverging
          ? `η = ${lr} > 1.0 causes updates (x - η·2x) to jump PAST the minimum and explode outward!`
          : `Moved x_new = x - η·2x, reducing loss to ${loss}.`,
      activeCodeLines: t === 0 ? [1] : [2, 3, 4],
      state: {
        elements,
        barsMode: true,
        auxLabel: `η = ${lr} | x = ${x.toFixed(2)} | Loss = ${loss}`,
      },
      highlights: [
        {
          id: `el-${t}`,
          role: diverging ? "error" : converged ? "success" : "active",
          label: `L=${loss}`,
        },
      ],
      variables: { step: t, lr, x: Number(x.toFixed(3)), gradient: grad, loss },
      metrics: { operations: t + 1 },
    });

    x = x - lr * grad;
  }

  return {
    id: "ml-gradient-descent",
    label: `Gradient Descent (η = ${lr})`,
    complexity: { time: "Iterative Optimization", space: "O(1) params" },
    code: [
      `let x = ${startX}, lr = ${lr}; // Minimize f(x) = x^2`,
      "for (let step = 0; step < 8; step++) {",
      "  const grad = 2 * x; // derivative f'(x) = 2x",
      "  x = x - lr * grad;",
      "}",
    ],
    steps,
  };
}

/* ---------------- 2. K-MEANS CLUSTERING (2D EUCLIDEAN) ---------------- */

export interface Point2D {
  id: string;
  x: number;
  y: number;
}

const DEFAULT_POINTS: Point2D[] = [
  { id: "p1", x: 110, y: 90 },
  { id: "p2", x: 155, y: 135 },
  { id: "p3", x: 130, y: 215 },
  { id: "p4", x: 205, y: 170 },
  { id: "p5", x: 465, y: 95 },
  { id: "p6", x: 520, y: 145 },
  { id: "p7", x: 480, y: 235 },
  { id: "p8", x: 560, y: 200 },
];

export function generateKMeansTrace(k = 2): VisualTrace<TreeGraphState> {
  const clusterCount = Math.max(2, Math.min(3, k));
  let centroids: Point2D[] = [
    { id: "C0", x: 250, y: 60 },
    { id: "C1", x: 410, y: 260 },
    { id: "C2", x: 340, y: 150 },
  ].slice(0, clusterCount);

  const steps: VisualStep<TreeGraphState>[] = [];

  for (let iter = 0; iter < 3; iter++) {
    const assignments: number[] = DEFAULT_POINTS.map((pt) => {
      let bestC = 0;
      let bestDist = Infinity;
      centroids.forEach((c, ci) => {
        const d = Math.hypot(pt.x - c.x, pt.y - c.y);
        if (d < bestDist) {
          bestDist = d;
          bestC = ci;
        }
      });
      return bestC;
    });

    const nodes: GraphNodeItem[] = [
      ...DEFAULT_POINTS.map((p, idx) => ({
        id: p.id,
        label: `P${idx + 1}`,
        x: p.x,
        y: p.y,
        distance: `C${assignments[idx]}`,
      })),
      ...centroids.map((c, ci) => ({
        id: c.id,
        label: `C${ci}`,
        x: Math.round(c.x),
        y: Math.round(c.y),
        distance: "Centroid",
      })),
    ];

    const edges: GraphEdgeItem[] = DEFAULT_POINTS.map((p, idx) => ({
      id: `e-${p.id}-C${assignments[idx]}`,
      from: p.id,
      to: `C${assignments[idx]}`,
    }));

    steps.push({
      stepIndex: steps.length,
      title: `Iteration ${iter + 1}: Assign Points to Nearest Centroid`,
      explanation: `Computed Euclidean distance from all ${DEFAULT_POINTS.length} points to ${clusterCount} centroids and linked each point to its closest cluster.`,
      activeCodeLines: [2, 3],
      state: {
        nodes,
        edges,
        activeEdgeIds: edges.map((e) => e.id),
        frontierTitle: "Centroid Coordinates",
        frontierItems: centroids.map((c) => `${c.id}(${Math.round(c.x)},${Math.round(c.y)})`),
        visitedOrder: assignments.map((c, i) => `P${i + 1}->C${c}`),
      },
      highlights: [
        ...centroids.map((c) => ({ id: c.id, role: "mutate" as const, label: "center" })),
        ...DEFAULT_POINTS.map((p, i) => ({
          id: p.id,
          role: assignments[i] === 0 ? ("active" as const) : assignments[i] === 1 ? ("success" as const) : ("compare" as const),
        })),
      ],
      variables: { iteration: iter + 1, k: clusterCount },
      metrics: { operations: iter + 1 },
    });

    // Update centroids to cluster means
    centroids = centroids.map((c, ci) => {
      const members = DEFAULT_POINTS.filter((_, i) => assignments[i] === ci);
      if (members.length === 0) return c;
      const mx = members.reduce((a, p) => a + p.x, 0) / members.length;
      const my = members.reduce((a, p) => a + p.y, 0) / members.length;
      return { ...c, x: mx, y: my };
    });
  }

  return {
    id: "ml-kmeans",
    label: `K-Means Clustering (k=${clusterCount})`,
    complexity: { time: "O(iters · n · k)", space: "O(n + k)" },
    code: [
      `// K-Means Clustering (k = ${clusterCount})`,
      "assignEachPointToNearestCentroid(euclideanDistance);",
      "recomputeCentroidsAsClusterMean();",
      "// Repeat until centroids stabilize!",
    ],
    steps,
  };
}

/* ---------------- 3. LOGISTIC REGRESSION & CONFUSION MATRIX ---------------- */

export function generateLogisticBoundaryTrace(
  threshold = 0.5
): VisualTrace<MatrixGridState> {
  const th = Math.max(0.1, Math.min(0.9, threshold));
  // Fixed labeled validation samples with predicted probability scores
  const samples = [
    { id: "S1", actual: 1, prob: 0.92 },
    { id: "S2", actual: 1, prob: 0.74 },
    { id: "S3", actual: 1, prob: 0.44 },
    { id: "S4", actual: 0, prob: 0.61 },
    { id: "S5", actual: 0, prob: 0.28 },
    { id: "S6", actual: 0, prob: 0.11 },
  ];

  let tp = 0, fp = 0, tn = 0, fn = 0;
  samples.forEach((s) => {
    const pred = s.prob >= th ? 1 : 0;
    if (s.actual === 1 && pred === 1) tp++;
    else if (s.actual === 0 && pred === 1) fp++;
    else if (s.actual === 0 && pred === 0) tn++;
    else fn++;
  });

  const precision = tp + fp > 0 ? Number((tp / (tp + fp)).toFixed(2)) : 0;
  const recall = tp + fn > 0 ? Number((tp / (tp + fn)).toFixed(2)) : 0;
  const accuracy = Number(((tp + tn) / samples.length).toFixed(2));

  const cells: MatrixCell[] = [
    { id: "cell-0-0", row: 0, col: 0, value: `TP = ${tp}` },
    { id: "cell-0-1", row: 0, col: 1, value: `FN = ${fn}` },
    { id: "cell-1-0", row: 1, col: 0, value: `FP = ${fp}` },
    { id: "cell-1-1", row: 1, col: 1, value: `TN = ${tn}` },
  ];

  return {
    id: "ml-confusion-matrix",
    label: `Binary Classification Threshold (${th})`,
    complexity: { time: `Precision ${precision} | Recall ${recall}`, space: `Acc ${accuracy}` },
    code: [
      `const threshold = ${th};`,
      "const pred = sigmoid(w * x + b) >= threshold ? 1 : 0;",
      "precision = TP / (TP + FP); // Lower FP raises precision",
      "recall    = TP / (TP + FN); // Lower threshold raises recall",
    ],
    steps: [
      {
        stepIndex: 0,
        title: `Confusion Matrix @ Decision Threshold = ${th}`,
        explanation: `Lowering threshold classifies more positives (higher Recall ${recall}, more False Positives=${fp}). Raising threshold makes predictions stricter (higher Precision ${precision}, more False Negatives=${fn}).`,
        activeCodeLines: [1, 2, 3, 4],
        state: {
          rowLabels: ["Actual 1", "Actual 0"],
          colLabels: ["Pred 1", "Pred 0"],
          cells,
          summaryText: `Precision=${precision} | Recall=${recall} | Accuracy=${accuracy}`,
        },
        highlights: [
          { id: "cell-0-0", role: "success", label: "TP" },
          { id: "cell-1-1", role: "success", label: "TN" },
          ...(fp > 0 ? [{ id: "cell-1-0", role: "error" as const, label: "FP" }] : []),
          ...(fn > 0 ? [{ id: "cell-0-1", role: "mutate" as const, label: "FN" }] : []),
        ],
        variables: { threshold: th, TP: tp, FP: fp, TN: tn, FN: fn, precision, recall, accuracy },
        metrics: { operations: samples.length },
      },
    ],
  };
}
