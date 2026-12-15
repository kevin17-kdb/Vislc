"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  GRAPH_PRESETS,
  generateBfsTrace,
  generateDfsTrace,
} from "@/lib/algorithms/graphTraversal";
import { getLabMeta } from "@/lib/curriculum";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

export function BfsVsDfsLab() {
  const meta = getLabMeta("bfs-vs-dfs")!;
  const [presetId, setPresetId] = useState(GRAPH_PRESETS[0].id);
  const preset = useMemo(
    () => GRAPH_PRESETS.find((p) => p.id === presetId) ?? GRAPH_PRESETS[0],
    [presetId]
  );

  const [primaryAlgo, setPrimaryAlgo] = useState<"bfs" | "dfs">("bfs");
  const [startId, setStartId] = useState(preset.defaultStart);
  const [targetId, setTargetId] = useState<string>(preset.defaultTarget);

  const handlePresetChange = (id: string) => {
    const next = GRAPH_PRESETS.find((p) => p.id === id) ?? GRAPH_PRESETS[0];
    setPresetId(id);
    setStartId(next.defaultStart);
    setTargetId(next.defaultTarget);
  };

  const bfsTrace = useMemo(
    () =>
      generateBfsTrace(
        preset.nodes,
        preset.edges,
        startId,
        targetId === "ALL" ? undefined : targetId
      ),
    [preset, startId, targetId]
  );

  const dfsTrace = useMemo(
    () =>
      generateDfsTrace(
        preset.nodes,
        preset.edges,
        startId,
        targetId === "ALL" ? undefined : targetId
      ),
    [preset, startId, targetId]
  );

  const primaryTrace = primaryAlgo === "bfs" ? bfsTrace : dfsTrace;
  const comparisonTrace = primaryAlgo === "bfs" ? dfsTrace : bfsTrace;

  return (
    <VizWorkspace
      title={meta.title}
      subtitle={meta.subtitle}
      keyTakeaway={meta.keyTakeaway}
      primaryTrace={primaryTrace}
      comparisonTrace={comparisonTrace}
      comparisonLabel={
        primaryAlgo === "bfs" ? "Compare with DFS (Stack)" : "Compare with BFS (Queue)"
      }
      renderCanvas={(step, zoom) => (
        <TreeGraphRenderer
          state={step.state}
          highlights={step.highlights}
          zoom={zoom}
        />
      )}
      controlsSlot={
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-0.5 rounded-xl glass-chip">
            <button
              type="button"
              onClick={() => setPrimaryAlgo("bfs")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium",
                primaryAlgo === "bfs"
                  ? "bg-cyan-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              BFS (Queue)
            </button>
            <button
              type="button"
              onClick={() => setPrimaryAlgo("dfs")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium",
                primaryAlgo === "dfs"
                  ? "bg-cyan-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              DFS (Stack)
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>Graph:</span>
            <select
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs text-[var(--text-primary)]"
            >
              {GRAPH_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900">
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>Start:</span>
            <select
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)]"
            >
              {preset.nodes.map((n) => (
                <option key={n.id} value={n.id} className="bg-slate-900">
                  {n.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>Target:</span>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)]"
            >
              <option value="ALL" className="bg-slate-900">
                Explore All
              </option>
              {preset.nodes.map((n) => (
                <option key={n.id} value={n.id} className="bg-slate-900">
                  {n.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      }
    />
  );
}
