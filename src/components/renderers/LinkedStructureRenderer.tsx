"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Scissors } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  HighlightRole,
  LinkedStructureState,
  VisualHighlight,
} from "@/lib/viz/types";

interface LinkedStructureRendererProps {
  state: LinkedStructureState;
  highlights: VisualHighlight[];
  zoom?: number;
}

const ROLE_BOX: Record<HighlightRole, string> = {
  active: "border-sky-400/75 ring-1 ring-sky-400/35 -translate-y-1.5",
  compare: "border-violet-400/75 ring-1 ring-violet-400/35 -translate-y-1",
  success: "border-emerald-400/80 ring-2 ring-emerald-400/35 bg-emerald-400/12",
  mutate: "border-amber-400/75 ring-1 ring-amber-400/35",
  error: "border-rose-400/75 ring-1 ring-rose-400/35",
  dim: "opacity-35 scale-95",
};

export function LinkedStructureRenderer({
  state,
  highlights,
  zoom = 1,
}: LinkedStructureRendererProps) {
  const { kind, nodes, pointers = [], linkDirections, showLeftNull, operationTag } = state;
  const isStack = kind === "stack";

  return (
    <div className="w-full flex flex-col items-center justify-center gap-4 py-6 px-3 overflow-x-auto">
      <div className="flex items-center gap-2">
        <span className="glass-chip px-3 py-1 rounded-full text-xs font-mono uppercase text-[var(--accent-cyan)]">
          {kind}
        </span>
        {operationTag && (
          <span className="px-3 py-1 rounded-full bg-violet-400/15 border border-violet-400/35 text-xs font-mono text-[var(--accent-violet)]">
            {operationTag}
          </span>
        )}
      </div>

      <div
        className={cn(
          "flex items-center justify-center gap-2 transition-transform py-4",
          isStack ? "flex-col-reverse" : "flex-row flex-wrap"
        )}
        style={{ transform: `scale(${zoom})` }}
      >
        {!isStack && showLeftNull && (
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg border border-dashed border-[var(--glass-border)] text-xs font-mono text-[var(--text-muted)]">
              NULL
            </span>
          </div>
        )}

        {nodes.length === 0 ? (
          <div className="px-6 py-4 rounded-xl border border-dashed border-[var(--glass-border)] text-xs font-mono text-[var(--text-muted)]">
            EMPTY {kind.toUpperCase()} (null)
          </div>
        ) : (
          nodes.map((node, idx) => {
            const hl = highlights.find((h) => h.id === node.id);
            const nodePointers = pointers.filter((p) => p.nodeId === node.id);
            const leftDir = linkDirections?.[idx];
            const rightDir = idx < nodes.length - 1 ? linkDirections?.[idx + 1] : undefined;

            return (
              <div
                key={node.id}
                className={cn(
                  "flex items-center gap-2",
                  isStack && "flex-col"
                )}
              >
                {!isStack && idx === 0 && showLeftNull && leftDir === "left" && (
                  <ArrowLeft className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
                )}
                {!isStack && idx === 0 && showLeftNull && leftDir === "broken" && (
                  <Scissors className="w-4 h-4 text-[var(--accent-amber)] shrink-0" />
                )}

                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "relative rounded-2xl glass-object px-4 py-3 min-w-[100px] text-center",
                    hl ? ROLE_BOX[hl.role] : ""
                  )}
                >
                  {nodePointers.length > 0 && (
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      {nodePointers.map((p) => (
                        <span
                          key={p.label}
                          className="text-xs font-mono font-semibold text-[var(--accent-cyan)]"
                        >
                          {p.label}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="font-mono text-xl font-semibold text-[var(--text-primary)]">
                    {node.value}
                  </div>
                  {node.subLabel && (
                    <div className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                      {node.subLabel}
                    </div>
                  )}
                </motion.div>

                {!isStack && idx < nodes.length - 1 && (
                  rightDir === "left" ? (
                    <ArrowLeft className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
                  ) : rightDir === "broken" ? (
                    <Scissors className="w-4 h-4 text-[var(--accent-amber)] shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
                  )
                )}
              </div>
            );
          })
        )}

        {!isStack && kind === "linked-list" && nodes.length > 0 && (
          <div className="flex items-center gap-2">
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" />
            <span className="px-2.5 py-1 rounded-lg border border-dashed border-[var(--glass-border)] text-xs font-mono text-[var(--text-muted)]">
              NULL
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
