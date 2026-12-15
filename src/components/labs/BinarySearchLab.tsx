"use client";

import React, { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import {
  generateBinarySearchTrace,
  generateLinearSearchTrace,
} from "@/lib/algorithms/binarySearch";
import { getLabMeta } from "@/lib/curriculum";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

function parseSortedNums(raw: string): number[] {
  const parsed = raw
    .split(/[,\s]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, 14)
    .sort((a, b) => a - b);
  return parsed.length > 0 ? parsed : [3, 9, 14, 19, 23, 31, 45, 58, 72, 86, 99];
}

export function BinarySearchLab() {
  const meta = getLabMeta("binary-search")!;
  const [arrayText, setArrayText] = useState("3, 9, 14, 19, 23, 31, 45, 58, 72, 86, 99");
  const [target, setTarget] = useState(23);

  const nums = useMemo(() => parseSortedNums(arrayText), [arrayText]);

  const primaryTrace = useMemo(
    () => generateBinarySearchTrace(nums, target),
    [nums, target]
  );

  const comparisonTrace = useMemo(
    () => generateLinearSearchTrace(nums, target),
    [nums, target]
  );

  const randomize = () => {
    const set = new Set<number>();
    while (set.size < 10) {
      set.add(Math.floor(Math.random() * 95) + 2);
    }
    const sorted = Array.from(set).sort((a, b) => a - b);
    setArrayText(sorted.join(", "));
    setTarget(sorted[Math.floor(Math.random() * sorted.length)]);
  };

  return (
    <VizWorkspace
      title={meta.title}
      subtitle={meta.subtitle}
      keyTakeaway={meta.keyTakeaway}
      primaryTrace={primaryTrace}
      comparisonTrace={comparisonTrace}
      comparisonLabel="Compare Linear Scan O(n)"
      renderCanvas={(step, zoom) => (
        <ArrayPointerRenderer
          state={step.state}
          highlights={step.highlights}
          zoom={zoom}
        />
      )}
      controlsSlot={
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>Sorted Array:</span>
            <input
              type="text"
              value={arrayText}
              onChange={(e) => setArrayText(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-64 focus:outline-none focus:border-cyan-400/60"
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>Target:</span>
            <input
              type="number"
              value={target}
              onChange={(e) => setTarget(Number(e.target.value) || 0)}
              className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-20 focus:outline-none focus:border-cyan-400/60"
            />
          </label>

          <button
            type="button"
            onClick={randomize}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random Sorted
          </button>

          <button
            type="button"
            onClick={() => setTarget(nums[nums.length - 1] + 7)}
            className="px-2.5 py-1.5 rounded-xl glass-chip text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--accent-rose)]"
          >
            Test Missing Target
          </button>
        </div>
      }
    />
  );
}
