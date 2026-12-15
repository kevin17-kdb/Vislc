"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  generateKnapsackTrace,
  generateLcsTrace,
  type KnapsackItem,
} from "@/lib/algorithms/dp2d";
import { getLabMeta } from "@/lib/curriculum";
import { MatrixGridRenderer } from "@/components/renderers/MatrixGridRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

const DEFAULT_KNAPSACK: KnapsackItem[] = [
  { weight: 1, value: 15 },
  { weight: 3, value: 20 },
  { weight: 4, value: 30 },
];

export function Dp2dLab() {
  const meta = getLabMeta("dp-2d-lcs")!;
  const [problem, setProblem] = useState<"lcs" | "knapsack">("lcs");
  const [strA, setStrA] = useState("ABCBD");
  const [strB, setStrB] = useState("BDCAB");
  const [capacity, setCapacity] = useState(5);
  const [itemsText, setItemsText] = useState("1:15, 3:20, 4:30");

  const parsedItems = useMemo(() => {
    const parsed = itemsText
      .split(",")
      .map((pair) => {
        const [w, v] = pair.split(":").map((n) => Number(n.trim()));
        return Number.isFinite(w) && Number.isFinite(v) && w > 0 && v >= 0
          ? { weight: w, value: v }
          : null;
      })
      .filter((x): x is KnapsackItem => x !== null);
    return parsed.length > 0 ? parsed : DEFAULT_KNAPSACK;
  }, [itemsText]);

  const lcsTrace = useMemo(() => generateLcsTrace(strA, strB), [strA, strB]);
  const knapsackTrace = useMemo(
    () => generateKnapsackTrace(parsedItems, capacity),
    [parsedItems, capacity]
  );

  const primaryTrace = problem === "lcs" ? lcsTrace : knapsackTrace;

  return (
    <VizWorkspace
      title={meta.title}
      subtitle={meta.subtitle}
      keyTakeaway={meta.keyTakeaway}
      primaryTrace={primaryTrace}
      renderCanvas={(step, zoom) => (
        <MatrixGridRenderer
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
              onClick={() => setProblem("lcs")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium",
                problem === "lcs"
                  ? "bg-cyan-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              Longest Common Subsequence
            </button>
            <button
              type="button"
              onClick={() => setProblem("knapsack")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium",
                problem === "knapsack"
                  ? "bg-cyan-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              0/1 Knapsack
            </button>
          </div>

          {problem === "lcs" ? (
            <>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span>String A:</span>
                <input
                  type="text"
                  maxLength={8}
                  value={strA}
                  onChange={(e) => setStrA(e.target.value.toUpperCase())}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-28 uppercase"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span>String B:</span>
                <input
                  type="text"
                  maxLength={8}
                  value={strB}
                  onChange={(e) => setStrB(e.target.value.toUpperCase())}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-28 uppercase"
                />
              </label>
            </>
          ) : (
            <>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span>Items (w:v):</span>
                <input
                  type="text"
                  value={itemsText}
                  onChange={(e) => setItemsText(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-44"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span>Capacity:</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value) || 1)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-16"
                />
              </label>
            </>
          )}
        </div>
      }
    />
  );
}
