"use client";

import React, { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  generateSlidingWindowBruteTrace,
  generateSlidingWindowOptimalTrace,
} from "@/lib/algorithms/slidingWindow";
import { getLabMeta } from "@/lib/curriculum";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

function parseNums(raw: string): number[] {
  const parsed = raw
    .split(/[,\s]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return parsed.slice(0, 14);
}

export function SlidingWindowLab() {
  const meta = getLabMeta("sliding-window")!;
  const [mode, setMode] = useState<"fixed" | "variable">("fixed");
  const [arrayText, setArrayText] = useState("2, 1, 5, 1, 3, 2, 4");
  const [k, setK] = useState(3);
  const [target, setTarget] = useState(7);

  const nums = useMemo(() => {
    const p = parseNums(arrayText);
    return p.length >= 2 ? p : [2, 1, 5, 1, 3, 2];
  }, [arrayText]);

  const safeK = Math.max(1, Math.min(k, nums.length));

  const primaryTrace = useMemo(
    () =>
      generateSlidingWindowOptimalTrace({
        nums,
        k: safeK,
        mode,
        target,
      }),
    [nums, safeK, mode, target]
  );

  const comparisonTrace = useMemo(
    () =>
      mode === "fixed"
        ? generateSlidingWindowBruteTrace({ nums, k: safeK, mode: "fixed" })
        : undefined,
    [nums, safeK, mode]
  );

  const randomize = () => {
    const len = 7;
    const arr = Array.from({ length: len }, () => Math.floor(Math.random() * 9) + 1);
    setArrayText(arr.join(", "));
  };

  return (
    <VizWorkspace
      title={meta.title}
      subtitle={meta.subtitle}
      keyTakeaway={meta.keyTakeaway}
      primaryTrace={primaryTrace}
      comparisonTrace={comparisonTrace}
      comparisonLabel="Compare Brute Force O(n·k)"
      renderCanvas={(step, zoom) => (
        <ArrayPointerRenderer
          state={step.state}
          highlights={step.highlights}
          zoom={zoom}
        />
      )}
      controlsSlot={
        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Toggle */}
          <div className="flex items-center p-0.5 rounded-xl glass-chip">
            <button
              type="button"
              onClick={() => setMode("fixed")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                mode === "fixed"
                  ? "bg-cyan-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              Fixed Window (Max Sum)
            </button>
            <button
              type="button"
              onClick={() => setMode("variable")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                mode === "variable"
                  ? "bg-cyan-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              Variable Window (Min Len ≥ Target)
            </button>
          </div>

          {/* Array Input */}
          <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>Array:</span>
            <input
              type="text"
              value={arrayText}
              onChange={(e) => setArrayText(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-48 focus:outline-none focus:border-cyan-400/60"
            />
          </label>

          {mode === "fixed" ? (
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              <span>Window k:</span>
              <input
                type="number"
                min={1}
                max={nums.length}
                value={safeK}
                onChange={(e) => setK(Number(e.target.value) || 1)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-16 focus:outline-none focus:border-cyan-400/60"
              />
            </label>
          ) : (
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              <span>Target ≥:</span>
              <input
                type="number"
                min={1}
                value={target}
                onChange={(e) => setTarget(Number(e.target.value) || 1)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-20 focus:outline-none focus:border-cyan-400/60"
              />
            </label>
          )}

          <button
            type="button"
            onClick={randomize}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random
          </button>
        </div>
      }
    />
  );
}
