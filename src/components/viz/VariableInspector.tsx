"use client";

import React from "react";
import type { VisualMetrics } from "@/lib/viz/types";

interface VariableInspectorProps {
  variables: Record<string, string | number | boolean | null>;
  metrics: VisualMetrics;
  title?: string;
  embedded?: boolean;
}

export function VariableInspector({
  variables,
  metrics,
  title = "Live State & Counters",
  embedded = false,
}: VariableInspectorProps) {
  const entries = Object.entries(variables);

  return (
    <div
      className={
        embedded
          ? "p-4 sm:p-5 space-y-3"
          : "glass-panel rounded-2xl p-3.5 space-y-3"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
          {title}
        </h3>
        <div className="flex items-center gap-2 text-[11px] font-mono">
          {metrics.operations !== undefined && (
            <span className="text-[var(--accent-cyan)]">
              ops {metrics.operations}
            </span>
          )}
          {metrics.comparisons !== undefined && (
            <span className="text-[var(--accent-violet)]">
              cmp {metrics.comparisons}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
        {entries.map(([key, value]) => (
          <div
            key={key}
            className="border-l border-[var(--glass-border)] pl-2.5 py-0.5 min-w-0"
          >
            <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
              {key}
            </div>
            <div className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate mt-0.5">
              {value === null ? "null" : String(value)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
