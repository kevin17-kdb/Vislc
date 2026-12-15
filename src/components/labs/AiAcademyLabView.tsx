"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  generateGradientDescentTrace,
  generateKMeansTrace,
  generateLogisticBoundaryTrace,
} from "@/lib/ai/mlSimulators";
import {
  generateNeuralNetBackpropTrace,
  generateRagAgentTrace,
  generateSamplingTrace,
  generateSelfAttentionTrace,
  type ActivationKind,
} from "@/lib/ai/dlGenAiSimulators";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { MatrixGridRenderer } from "@/components/renderers/MatrixGridRenderer";
import { SystemFlowRenderer } from "@/components/renderers/SystemFlowRenderer";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

type AiTab =
  | "gd"
  | "kmeans"
  | "confusion"
  | "backprop"
  | "attention"
  | "sampling"
  | "rag";

const TABS: { id: AiTab; label: string }[] = [
  { id: "gd", label: "ML: Gradient Descent" },
  { id: "kmeans", label: "ML: K-Means" },
  { id: "confusion", label: "ML: Confusion Matrix" },
  { id: "backprop", label: "DL: Neural Net Backprop" },
  { id: "attention", label: "GenAI: Self-Attention" },
  { id: "sampling", label: "GenAI: Temp / Top-K / Top-P" },
  { id: "rag", label: "GenAI: RAG & Agent Loop" },
];

export function AiAcademyLabView() {
  const [tab, setTab] = useState<AiTab>("attention");

  // ML controls
  const [gdLr, setGdLr] = useState(0.35);
  const [gdStart, setGdStart] = useState(8);
  const [kmeansK, setKmeansK] = useState(2);
  const [threshold, setThreshold] = useState(0.5);

  // DL Backprop controls
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(0.5);
  const [targetY, setTargetY] = useState(1);
  const [activation, setActivation] = useState<ActivationKind>("sigmoid");
  const [nnLr, setNnLr] = useState(0.8);

  // GenAI controls
  const [sentence, setSentence] = useState("The cat sat quietly");
  const [temp, setTemp] = useState(0.8);
  const [topK, setTopK] = useState(4);
  const [topP, setTopP] = useState(0.9);
  const [ragDoc, setRagDoc] = useState(
    "PostgreSQL uses MVCC with xmin and xmax tuple versions so readers never block writers. Kafka partitions store append-only logs and scale consumer groups. Kubernetes reconciles desired pod state in etcd."
  );
  const [ragQuery, setRagQuery] = useState("How does PostgreSQL MVCC work?");

  const gdTrace = useMemo(() => generateGradientDescentTrace(gdLr, gdStart), [gdLr, gdStart]);
  const kmeansTrace = useMemo(() => generateKMeansTrace(kmeansK), [kmeansK]);
  const confTrace = useMemo(() => generateLogisticBoundaryTrace(threshold), [threshold]);
  const nnTrace = useMemo(
    () => generateNeuralNetBackpropTrace(x1, x2, targetY, activation, nnLr),
    [x1, x2, targetY, activation, nnLr]
  );
  const attnTrace = useMemo(() => generateSelfAttentionTrace(sentence), [sentence]);
  const sampTrace = useMemo(() => generateSamplingTrace(temp, topK, topP), [temp, topK, topP]);
  const ragTrace = useMemo(() => generateRagAgentTrace(ragDoc, ragQuery), [ragDoc, ragQuery]);

  const tabBar = (
    <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[var(--glass-border)]">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setTab(t.id)}
          className={cn(
            "px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors",
            tab === t.id
              ? "bg-cyan-400/20 border-cyan-400/45 text-[var(--accent-cyan)]"
              : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  if (tab === "gd") {
    return (
      <VizWorkspace
        title="AI Academy · Gradient Descent Optimizer"
        subtitle="Adjust learning rate η and watch convergence vs oscillation/overshoot on f(x) = 0.5·x²."
        keyTakeaway="Too small η converges slowly; optimal η descends smoothly; η > 1.0 overshoots past the valley!"
        primaryTrace={gdTrace}
        renderCanvas={(step, zoom) => (
          <ArrayPointerRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Learning Rate η={gdLr}:
                <input
                  type="range"
                  min={0.1}
                  max={1.15}
                  step={0.05}
                  value={gdLr}
                  onChange={(e) => setGdLr(Number(e.target.value))}
                  className="w-32 accent-cyan-400"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Start x:
                <input
                  type="number"
                  value={gdStart}
                  onChange={(e) => setGdStart(Number(e.target.value) || 8)}
                  className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-16 text-xs"
                />
              </label>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "kmeans") {
    return (
      <VizWorkspace
        title="AI Academy · K-Means Unsupervised Clustering"
        subtitle="Watch Euclidean nearest-centroid assignment and mean centroid recomputation converge step-by-step."
        keyTakeaway="K-Means alternates Assign (nearest centroid) and Update (cluster mean) until assignments stop changing."
        primaryTrace={kmeansTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[var(--text-secondary)]">Clusters k:</span>
              {[2, 3].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKmeansK(k)}
                  className={cn(
                    "px-3 py-1 rounded-xl text-xs font-mono border",
                    kmeansK === k
                      ? "bg-violet-400/25 border-violet-400/50 text-[var(--accent-violet)]"
                      : "glass-chip text-[var(--text-secondary)]"
                  )}
                >
                  k = {k}
                </button>
              ))}
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "confusion") {
    return (
      <VizWorkspace
        title="AI Academy · Precision, Recall & Confusion Matrix"
        subtitle="Slide the classification threshold to observe the exact Precision vs Recall trade-off on real validation scores."
        keyTakeaway="Raising threshold cuts False Positives (higher Precision) but increases False Negatives (lower Recall)."
        primaryTrace={confTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              Decision Threshold = {threshold}:
              <input
                type="range"
                min={0.2}
                max={0.85}
                step={0.05}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-36 accent-cyan-400"
              />
            </label>
          </div>
        }
      />
    );
  }

  if (tab === "backprop") {
    return (
      <VizWorkspace
        title="Deep Learning · Interactive 2-2-1 Neural Network & Backpropagation"
        subtitle="Real forward activations, MSE loss, chain-rule gradients, and weight updates computed live."
        keyTakeaway="Backpropagation applies the chain rule from output loss backward so every weight shifts opposite its gradient."
        primaryTrace={nnTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <div className="flex items-center p-0.5 rounded-xl glass-chip">
                {(["sigmoid", "relu", "tanh"] as ActivationKind[]).map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => setActivation(act)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg uppercase",
                      activation === act
                        ? "bg-violet-400/25 text-[var(--accent-violet)]"
                        : "text-[var(--text-muted)]"
                    )}
                  >
                    {act}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-1 text-[var(--text-secondary)]">
                x1:<input type="number" step={0.5} value={x1} onChange={(e) => setX1(Number(e.target.value) || 0)} className="w-14 px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)]" />
              </label>
              <label className="flex items-center gap-1 text-[var(--text-secondary)]">
                x2:<input type="number" step={0.5} value={x2} onChange={(e) => setX2(Number(e.target.value) || 0)} className="w-14 px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)]" />
              </label>
              <label className="flex items-center gap-1 text-[var(--text-secondary)]">
                target y:<input type="number" min={0} max={1} step={1} value={targetY} onChange={(e) => setTargetY(Number(e.target.value) ? 1 : 0)} className="w-12 px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)]" />
              </label>
              <label className="flex items-center gap-1 text-[var(--text-secondary)]">
                η:<input type="number" min={0.1} max={2} step={0.1} value={nnLr} onChange={(e) => setNnLr(Number(e.target.value) || 0.5)} className="w-14 px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)]" />
              </label>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "attention") {
    return (
      <VizWorkspace
        title="Generative AI · Transformer Self-Attention (Q · Kᵀ / √d_k)"
        subtitle="Enter a short phrase to compute real scaled dot-product softmax attention weights across tokens (toy 4D educational embeddings)."
        keyTakeaway="Self-attention lets every token dynamically weigh relevance to every other token in a single parallel matrix multiply."
        primaryTrace={attnTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              Prompt Tokens (max 6 words):
              <input
                type="text"
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-64"
              />
            </label>
          </div>
        }
      />
    );
  }

  if (tab === "sampling") {
    return (
      <VizWorkspace
        title="Generative AI · Temperature, Top-K & Top-P Nucleus Sampling"
        subtitle="Adjust sampling hyperparameters and watch real softmax token probabilities sharpen, flatten, or mask out."
        keyTakeaway="Low temperature makes output deterministic; Top-K caps candidate count; Top-P adapts candidate count dynamically to confidence."
        primaryTrace={sampTrace}
        renderCanvas={(step, zoom) => (
          <ArrayPointerRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--text-secondary)]">
              <label className="flex items-center gap-2">
                Temp ({temp}):
                <input
                  type="range"
                  min={0.2}
                  max={2.0}
                  step={0.1}
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                  className="w-24 accent-cyan-400"
                />
              </label>
              <label className="flex items-center gap-2">
                Top-K ({topK}):
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  className="w-20 accent-violet-400"
                />
              </label>
              <label className="flex items-center gap-2">
                Top-P ({topP}):
                <input
                  type="range"
                  min={0.2}
                  max={1.0}
                  step={0.05}
                  value={topP}
                  onChange={(e) => setTopP(Number(e.target.value))}
                  className="w-24 accent-emerald-400"
                />
              </label>
            </div>
          </div>
        }
      />
    );
  }

  return (
    <VizWorkspace
      title="Generative AI · RAG Chunking, Retrieval & Agent Loop"
      subtitle="Chunk custom text with overlap, score retrieval matches against your query, and ground the AI Agent response."
      keyTakeaway="RAG reduces hallucinations by retrieving relevant document chunks at query time instead of relying purely on parametric memory."
      primaryTrace={ragTrace}
      renderCanvas={(step) => (
        <SystemFlowRenderer state={step.state} highlights={step.highlights} />
      )}
      controlsSlot={
        <div className="space-y-3">
          {tabBar}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <label className="text-xs font-mono text-[var(--text-secondary)] space-y-1 block">
              <span>Knowledge Document:</span>
              <input
                type="text"
                value={ragDoc}
                onChange={(e) => setRagDoc(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)]"
              />
            </label>
            <label className="text-xs font-mono text-[var(--text-secondary)] space-y-1 block">
              <span>User Query:</span>
              <input
                type="text"
                value={ragQuery}
                onChange={(e) => setRagQuery(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)]"
              />
            </label>
          </div>
        </div>
      }
    />
  );
}
