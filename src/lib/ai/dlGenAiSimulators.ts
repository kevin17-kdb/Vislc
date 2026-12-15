import type {
  ArrayElement,
  ArrayPointerState,
  GraphEdgeItem,
  GraphNodeItem,
  MatrixCell,
  MatrixGridState,
  SystemFlowState,
  TreeGraphState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export type ActivationKind = "sigmoid" | "relu" | "tanh";

function activate(z: number, kind: ActivationKind): number {
  if (kind === "relu") return Math.max(0, z);
  if (kind === "tanh") return Math.tanh(z);
  return 1 / (1 + Math.exp(-z));
}

function activateDeriv(a: number, z: number, kind: ActivationKind): number {
  if (kind === "relu") return z > 0 ? 1 : 0;
  if (kind === "tanh") return 1 - a * a;
  return a * (1 - a);
}

/* ---------------- 1. DEEP LEARNING FORWARD & BACKPROP ---------------- */

export function generateNeuralNetBackpropTrace(
  x1: number,
  x2: number,
  targetY: number,
  activation: ActivationKind,
  lr: number
): VisualTrace<TreeGraphState> {
  // 2-2-1 MLP with deterministic initial weights
  const w11 = 0.6, w12 = -0.4;
  const w21 = 0.3, w22 = 0.8;
  const v1 = 0.7;
  const v2 = -0.5;

  const z1 = x1 * w11 + x2 * w21;
  const z2 = x1 * w12 + x2 * w22;
  const h1 = Number(activate(z1, activation).toFixed(3));
  const h2 = Number(activate(z2, activation).toFixed(3));
  const zOut = h1 * v1 + h2 * v2;
  const yHat = Number(activate(zOut, "sigmoid").toFixed(3));
  const loss = Number((0.5 * Math.pow(targetY - yHat, 2)).toFixed(4));

  // Backpropagation gradients
  const dOut = (yHat - targetY) * yHat * (1 - yHat);
  const gradV1 = Number((dOut * h1).toFixed(4));
  const gradV2 = Number((dOut * h2).toFixed(4));
  const dH1 = Number((dOut * v1 * activateDeriv(h1, z1, activation)).toFixed(4));
  const dH2 = Number((dOut * v2 * activateDeriv(h2, z2, activation)).toFixed(4));

  const newV1 = Number((v1 - lr * gradV1).toFixed(3));
  const newV2 = Number((v2 - lr * gradV2).toFixed(3));

  const makeMlp = (
    curH1: string | number,
    curH2: string | number,
    curOut: string | number,
    curV1: number,
    curV2: number
  ): { nodes: GraphNodeItem[]; edges: GraphEdgeItem[] } => ({
    nodes: [
      { id: "x1", label: `x1=${x1}`, x: 110, y: 85, distance: "Input" },
      { id: "x2", label: `x2=${x2}`, x: 110, y: 245, distance: "Input" },
      { id: "h1", label: `h1=${curH1}`, x: 335, y: 85, distance: activation },
      { id: "h2", label: `h2=${curH2}`, x: 335, y: 245, distance: activation },
      { id: "out", label: `ŷ=${curOut}`, x: 560, y: 165, distance: `y=${targetY}` },
    ],
    edges: [
      { id: "e-11", from: "x1", to: "h1", weight: w11 },
      { id: "e-21", from: "x2", to: "h1", weight: w21 },
      { id: "e-12", from: "x1", to: "h2", weight: w12 },
      { id: "e-22", from: "x2", to: "h2", weight: w22 },
      { id: "e-h1o", from: "h1", to: "out", weight: curV1 },
      { id: "e-h2o", from: "h2", to: "out", weight: curV2 },
    ],
  });

  const g1 = makeMlp("?", "?", "?", v1, v2);
  const g2 = makeMlp(h1, h2, yHat, v1, v2);
  const g3 = makeMlp(h1, h2, yHat, newV1, newV2);

  const steps: VisualStep<TreeGraphState>[] = [
    {
      stepIndex: 0,
      title: "1. Forward Pass -> Hidden Layer Activations",
      explanation: `Compute z = w·x and apply ${activation.toUpperCase()} activation: h1 = ${h1}, h2 = ${h2}.`,
      activeCodeLines: [1, 2],
      state: {
        ...g1,
        nodes: makeMlp(h1, h2, "?", v1, v2).nodes,
        activeEdgeIds: ["e-11", "e-21", "e-12", "e-22"],
        frontierTitle: "Layer Outputs",
        frontierItems: [`h1=${h1}`, `h2=${h2}`],
        visitedOrder: ["Input -> Hidden"],
      },
      highlights: [
        { id: "h1", role: "active", label: activation },
        { id: "h2", role: "active", label: activation },
      ],
      variables: { x1, x2, h1, h2, activation, lr },
      metrics: { operations: 2 },
    },
    {
      stepIndex: 1,
      title: `2. Output Prediction ŷ = ${yHat} (MSE Loss = ${loss})`,
      explanation: `Combine hidden outputs with v1=${v1}, v2=${v2} -> ŷ=${yHat} vs target y=${targetY}. Squared error loss = ${loss}.`,
      activeCodeLines: [3, 4],
      state: {
        ...g2,
        activeEdgeIds: ["e-h1o", "e-h2o"],
        frontierTitle: "Loss Computation",
        frontierItems: [`ŷ=${yHat}`, `target=${targetY}`, `L=${loss}`],
        visitedOrder: ["Hidden -> Output"],
      },
      highlights: [{ id: "out", role: "compare", label: `L=${loss}` }],
      variables: { yHat, targetY, loss },
      metrics: { operations: 3 },
    },
    {
      stepIndex: 2,
      title: `3. Backprop Gradients & Weight Update (η=${lr})`,
      explanation: `Chain rule flows error backward: ∂L/∂v1=${gradV1}, ∂L/∂v2=${gradV2}, δh1=${dH1}, δh2=${dH2}. Updated weights: v1: ${v1} -> ${newV1}, v2: ${v2} -> ${newV2}!`,
      activeCodeLines: [5, 6, 7],
      state: {
        ...g3,
        activeEdgeIds: ["e-h1o", "e-h2o"],
        frontierTitle: "Updated Weights",
        frontierItems: [`v1: ${v1}->${newV1}`, `v2: ${v2}->${newV2}`],
        visitedOrder: ["Output -> Hidden (Backprop)"],
      },
      highlights: [
        { id: "out", role: "mutate", label: `δ=${dOut.toFixed(3)}` },
        { id: "h1", role: "success", label: `δ=${dH1}` },
        { id: "h2", role: "success", label: `δ=${dH2}` },
      ],
      variables: { gradV1, gradV2, newV1, newV2, loss },
      metrics: { operations: 5 },
    },
  ];

  return {
    id: "dl-backprop",
    label: `2-2-1 Neural Net Backprop (${activation})`,
    complexity: { time: "Real Forward + Chain Rule", space: "6 Weights" },
    code: [
      `h1 = ${activation}(x1*${w11} + x2*${w21}); h2 = ${activation}(x1*${w12} + x2*${w22});`,
      `yHat = sigmoid(h1*v1 + h2*v2);`,
      `loss = 0.5 * (targetY - yHat) ** 2;`,
      `dOut = (yHat - targetY) * yHat * (1 - yHat);`,
      `v1 -= lr * (dOut * h1);  v2 -= lr * (dOut * h2);`,
      `// Propagate dH1, dH2 backward to input weights!`,
    ],
    steps,
  };
}

/* ---------------- 2. TRANSFORMER SELF-ATTENTION (Q, K, V) ---------------- */

function deterministicTokenVec(word: string): number[] {
  const lower = word.toLowerCase();
  const v = [0.2, 0.2, 0.2, 0.2];
  for (let i = 0; i < lower.length; i++) {
    v[i % 4] += ((lower.charCodeAt(i) % 17) - 8) * 0.12;
  }
  return v.map((x) => Number(x.toFixed(3)));
}

function softmax(scores: number[]): number[] {
  const maxS = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - maxS));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => Number((e / sum).toFixed(2)));
}

export function generateSelfAttentionTrace(
  sentence: string
): VisualTrace<MatrixGridState> {
  const tokens = sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);
  const safeTokens = tokens.length >= 2 ? tokens : ["The", "cat", "sat", "quietly"];
  const vecs = safeTokens.map(deterministicTokenVec);

  // Real scaled dot-product Q*K^T / sqrt(4)
  const attnMatrix: number[][] = vecs.map((q) => {
    const raw = vecs.map((k) => {
      const dot = q.reduce((acc, val, i) => acc + val * k[i], 0);
      return dot / 2; // sqrt(d_k = 4) = 2
    });
    return softmax(raw);
  });

  const makeMatrix = (uptoRow: number): { state: MatrixGridState; highlights: VisualHighlight[] } => {
    const cells: MatrixCell[] = [];
    const highlights: VisualHighlight[] = [];
    attnMatrix.forEach((row, r) => {
      let maxCol = 0;
      row.forEach((v, c) => {
        if (v > row[maxCol]) maxCol = c;
      });
      row.forEach((val, c) => {
        const visible = r <= uptoRow;
        cells.push({
          id: `cell-${r}-${c}`,
          row: r,
          col: c,
          value: visible ? val.toFixed(2) : "·",
        });
        if (visible && c === maxCol) {
          highlights.push({
            id: `cell-${r}-${c}`,
            role: r === uptoRow ? "success" : "active",
            label: "peak",
          });
        }
      });
    });

    return {
      state: {
        rowLabels: safeTokens.map((t) => `Q:${t}`),
        colLabels: safeTokens.map((t) => `K:${t}`),
        cells,
        summaryText: "Attention(Q, K, V) = softmax(Q·Kᵀ / √d_k)",
      },
      highlights,
    };
  };

  const steps: VisualStep<MatrixGridState>[] = safeTokens.map((tok, r) => {
    const snap = makeMatrix(r);
    const maxVal = Math.max(...attnMatrix[r]);
    const attendedToken = safeTokens[attnMatrix[r].indexOf(maxVal)];
    return {
      stepIndex: r,
      title: `Query Token "${tok}" Attends Strongly to "${attendedToken}" (${maxVal.toFixed(2)})`,
      explanation: `Computed dot product of Q("${tok}") against all Key vectors, scaled by √4 = 2, and normalized via softmax so row weights sum to 1.00.`,
      activeCodeLines: [1, 2, 3],
      state: snap.state,
      highlights: snap.highlights,
      variables: {
        queryToken: tok,
        strongestKey: attendedToken,
        weight: maxVal.toFixed(2),
        tokenCount: safeTokens.length,
      },
      metrics: { operations: r + 1 },
    };
  });

  return {
    id: "genai-attention",
    label: "Transformer Self-Attention Weights (Toy 4D Vectors)",
    complexity: { time: "O(T² · d)", space: `${safeTokens.length}×${safeTokens.length} Matrix` },
    code: [
      "const rawScores = dot(Q[i], K[j]) / Math.sqrt(d_k);",
      "const weights = softmax(rawScores); // sums to 1.0 per row",
      "const output[i] = weightedSum(weights, V);",
    ],
    steps,
  };
}

/* ---------------- 3. NEXT-TOKEN SAMPLING (TEMP, TOP-K, TOP-P) ---------------- */

export function generateSamplingTrace(
  temperature: number,
  topK: number,
  topP: number
): VisualTrace<ArrayPointerState> {
  const temp = Math.max(0.2, Math.min(2.0, temperature));
  const k = Math.max(1, Math.min(6, topK));
  const p = Math.max(0.2, Math.min(1.0, topP));

  const candidates = [
    { token: "cache", logit: 4.2 },
    { token: "database", logit: 3.8 },
    { token: "queue", logit: 2.9 },
    { token: "thread", logit: 2.1 },
    { token: "proxy", logit: 1.2 },
    { token: "banana", logit: 0.2 },
  ];

  // 1. Temperature scaling
  const scaled = candidates.map((c) => c.logit / temp);
  const probs = softmax(scaled);

  // 2. Top-K & Top-P filtering
  let cum = 0;
  const filteredProbs = probs.map((prob, idx) => {
    if (idx >= k) return 0;
    if (cum >= p && idx > 0) return 0;
    cum += prob;
    return prob;
  });

  const sumFiltered = filteredProbs.reduce((a, b) => a + b, 0) || 1;
  const finalProbs = filteredProbs.map((fp) => Math.round((fp / sumFiltered) * 100));

  const elements: ArrayElement[] = candidates.map((c, idx) => ({
    id: `el-${idx}`,
    value: `${c.token} ${finalProbs[idx]}%`,
    index: idx,
  }));

  const keptCount = finalProbs.filter((v) => v > 0).length;

  return {
    id: "genai-sampling",
    label: `Next-Token Sampling (T=${temp}, K=${k}, P=${p})`,
    complexity: { time: "Real Softmax + Nucleus", space: `${keptCount}/6 Active Tokens` },
    code: [
      `const scaled = logits.map(z => z / ${temp}); // Temperature`,
      "let probs = softmax(scaled);",
      `probs = applyTopK(probs, ${k}); // Keep top ${k}`,
      `probs = applyTopP(probs, ${p}); // Keep smallest prefix ≥ ${p}`,
      "return sampleFrom(renormalize(probs));",
    ],
    steps: [
      {
        stepIndex: 0,
        title: `Sampling Distribution (T=${temp}, Top-K=${k}, Top-P=${p})`,
        explanation:
          temp < 0.6
            ? `Low Temperature (${temp}) sharpens logits so top candidate "${candidates[0].token}" dominates (${finalProbs[0]}%).`
            : temp > 1.3
            ? `High Temperature (${temp}) flattens probabilities, increasing randomness/creativity across tail tokens.`
            : `Balanced Temperature (${temp}) with Top-K=${k} and Top-P=${p} keeps ${keptCount} plausible token(s) active and masks low-probability noise to 0%.`,
        activeCodeLines: [1, 2, 3, 4, 5],
        state: {
          elements,
          barsMode: true,
          auxLabel: `Active Candidates: ${keptCount}/6 | Top Token: "${candidates[0].token}" (${finalProbs[0]}%)`,
        },
        highlights: finalProbs.map((pct, idx) => ({
          id: `el-${idx}`,
          role: pct === 0 ? "dim" : idx === 0 ? "success" : "active",
          label: pct === 0 ? "masked" : `${pct}%`,
        })),
        variables: {
          temperature: temp,
          topK: k,
          topP: p,
          keptTokens: keptCount,
          topProbPct: finalProbs[0],
        },
        metrics: { operations: 1 },
      },
    ],
  };
}

/* ---------------- 4. RAG CHUNKING, RETRIEVAL & AGENT LOOP ---------------- */

export function generateRagAgentTrace(
  docText: string,
  query: string
): VisualTrace<SystemFlowState> {
  const words = (
    docText.trim() ||
    "PostgreSQL uses MVCC with xmin and xmax tuple versions so readers never block writers. Kafka partitions store append-only logs and scale consumer groups. Kubernetes reconciles desired pod state in etcd."
  ).split(/\s+/);

  const chunkSize = 10;
  const overlap = 2;
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
    if (i + chunkSize >= words.length) break;
  }

  const queryTerms = new Set(
    (query.trim() || "How does PostgreSQL MVCC work?")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );

  const scored = chunks.map((chunk, idx) => {
    const cWords = chunk.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
    let hits = 0;
    cWords.forEach((w) => {
      if (queryTerms.has(w)) hits++;
    });
    return { idx, chunk, score: hits };
  });

  scored.sort((a, b) => b.score - a.score);
  const topChunk = scored[0] ?? { idx: 0, chunk: chunks[0] ?? "", score: 0 };

  return {
    id: "genai-rag-agent",
    label: "RAG Pipeline & Agent Tool-Calling Loop",
    complexity: { time: `${chunks.length} Chunks Indexed`, space: `Top Chunk #${topChunk.idx + 1}` },
    code: [
      "const chunks = chunkWithOverlap(doc, size=10, overlap=2);",
      "const scored = chunks.map(c => similarity(embed(query), embed(c)));",
      "const context = topK(scored, 1); // Retrieved grounding evidence",
      "agent.callTool('vector_search', { query }).then(synthesizeAnswer);",
    ],
    steps: [
      {
        stepIndex: 0,
        title: `1. Ingest & Split Document into ${chunks.length} Overlapping Chunks`,
        explanation: `Chunked ${words.length} words with 2-word overlap so sentences spanning chunk boundaries aren't severed.`,
        activeCodeLines: [1],
        state: {
          nodes: [
            { id: "doc", label: "Source Document", subtitle: `${words.length} words`, kind: "database", x: 30, y: 120, status: "healthy", metricLabel: `${chunks.length} chunks` },
            { id: "vdb", label: "Vector Index", subtitle: "Chunk Embeddings", kind: "cache", x: 270, y: 120, status: "busy", metricLabel: "Indexed" },
            { id: "agent", label: "AI Agent (ReAct)", subtitle: "Plan -> Tool -> Answer", kind: "gateway", x: 520, y: 120, status: "healthy", metricLabel: "Ready" },
          ],
          edges: [
            { id: "e1", source: "doc", target: "vdb", label: "Chunk + Embed", animated: true },
            { id: "e2", source: "vdb", target: "agent", label: "Await Query" },
          ],
          avgLatencyMs: 12,
        },
        highlights: [{ id: "doc", role: "active", label: `${chunks.length} chunks` }],
        variables: { totalWords: words.length, chunks: chunks.length, overlapWords: overlap },
        metrics: { operations: 1 },
      },
      {
        stepIndex: 1,
        title: `2. Retrieved Best Chunk #${topChunk.idx + 1} (Score=${topChunk.score})`,
        explanation: `Matched query "${query}" -> Retrieved Chunk #${topChunk.idx + 1}: "${topChunk.chunk}". Grounding the LLM prompt with retrieved evidence prevents hallucinations!`,
        activeCodeLines: [2, 3, 4],
        state: {
          nodes: [
            { id: "doc", label: "Source Document", subtitle: `${chunks.length} chunks`, kind: "database", x: 30, y: 120, status: "healthy" },
            { id: "vdb", label: "Vector Retrieval", subtitle: `Best: Chunk #${topChunk.idx + 1}`, kind: "cache", x: 270, y: 120, status: "healthy", metricLabel: `Score ${topChunk.score}` },
            { id: "agent", label: "LLM Grounded Answer", subtitle: "Context Assembled", kind: "gateway", x: 520, y: 120, status: "healthy", metricLabel: "Grounded!" },
          ],
          edges: [
            { id: "e1", source: "doc", target: "vdb", label: "Stored" },
            { id: "e2", source: "vdb", target: "agent", label: `Top Chunk #${topChunk.idx + 1}`, animated: true },
          ],
          avgLatencyMs: 28,
        },
        highlights: [
          { id: "vdb", role: "success", label: `Chunk #${topChunk.idx + 1}` },
          { id: "agent", role: "success", label: "GROUNDED" },
        ],
        variables: {
          topChunkIndex: topChunk.idx + 1,
          overlapScore: topChunk.score,
          preview: topChunk.chunk.slice(0, 48),
        },
        metrics: { operations: 2 },
      },
    ],
  };
}
