"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type {
  ArrayPointerState,
  HighlightRole,
  VisualHighlight,
} from "@/lib/viz/types";

interface ArrayPointerRendererProps {
  state: ArrayPointerState;
  highlights: VisualHighlight[];
  zoom?: number;
}

const ROLE_STYLES: Record<HighlightRole, string> = {
  active:
    "border-sky-400/75 ring-1 ring-sky-400/35 text-[var(--text-primary)] -translate-y-2",
  compare:
    "border-violet-400/75 ring-1 ring-violet-400/35 text-[var(--text-primary)] -translate-y-1.5",
  success:
    "border-emerald-400/80 ring-2 ring-emerald-400/35 bg-emerald-400/12 text-[var(--text-primary)] -translate-y-2",
  mutate:
    "border-amber-400/75 ring-1 ring-amber-400/35 text-[var(--text-primary)] -translate-y-1.5",
  error:
    "border-rose-400/75 ring-1 ring-rose-400/35 text-[var(--text-primary)]",
  dim: "opacity-30 scale-95",
};

const LABEL_STYLES: Record<HighlightRole, string> = {
  active: "text-[var(--accent-cyan)]",
  compare: "text-[var(--accent-violet)]",
  success: "text-[var(--accent-emerald)]",
  mutate: "text-[var(--accent-amber)]",
  error: "text-[var(--accent-rose)]",
  dim: "text-[var(--text-muted)]",
};

export function ArrayPointerRenderer({
  state,
  highlights,
  zoom = 1,
}: ArrayPointerRendererProps) {
  const { elements, windowRange, bestRange, discardedRanges = [], auxLabel, barsMode, compareArc } = state;

  const numericValues = elements.map((e) =>
    typeof e.value === "number" ? Math.abs(e.value) : 1
  );
  const maxVal = Math.max(1, ...numericValues);

  const isInWindow = (idx: number) =>
    windowRange !== null &&
    windowRange !== undefined &&
    idx >= windowRange[0] &&
    idx <= windowRange[1];

  const isInBest = (idx: number) =>
    bestRange !== null &&
    bestRange !== undefined &&
    idx >= bestRange[0] &&
    idx <= bestRange[1];

  const isInDiscardedRange = (idx: number) =>
    discardedRanges.some(([a, b]) => idx >= a && idx <= b);

  const tileW = 68;
  const tileGap = 12;
  const svgW = elements.length * tileW + Math.max(0, elements.length - 1) * tileGap;
  const xFor = (idx: number) => idx * (tileW + tileGap) + tileW / 2;

  return (
    <div className="w-full flex flex-col items-center justify-center gap-5 py-4 px-3 overflow-x-auto">
      {auxLabel && (
        <div className="glass-object px-4 py-2 rounded-2xl text-sm font-mono text-[var(--text-primary)]">
          {auxLabel}
        </div>
      )}

      <div
        className="relative transition-transform origin-center py-6 px-4"
        style={{ transform: `scale(${zoom})` }}
      >
        {/* Optional Curved Comparison Arc */}
        {compareArc && compareArc[0] < elements.length && compareArc[1] < elements.length && (
          <svg
            width={svgW}
            height={34}
            className="overflow-visible block mx-auto mb-1"
            aria-hidden="true"
          >
            <motion.path
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.45 }}
              d={`M ${xFor(compareArc[0])} 32 Q ${(xFor(compareArc[0]) + xFor(compareArc[1])) / 2} -6 ${xFor(compareArc[1])} 32`}
              fill="none"
              stroke="var(--accent-violet)"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </svg>
        )}

        <div className="flex items-end justify-center" style={{ gap: `${tileGap}px` }}>
          {elements.map((el) => {
            const hl = highlights.find((h) => h.id === el.id);
            const inWin = isInWindow(el.index);
            const inBest = isInBest(el.index);
            const discarded = isInDiscardedRange(el.index);
            const isWinStart = windowRange && el.index === windowRange[0];
            const isWinEnd = windowRange && el.index === windowRange[1];
            const barHeight = barsMode
              ? Math.round(48 + ((typeof el.value === "number" ? Math.abs(el.value) : 1) / maxVal) * 140)
              : undefined;

            return (
              <div
                key={el.id}
                className="relative flex flex-col items-center gap-2 shrink-0"
                style={{ width: barsMode ? "52px" : `${tileW}px` }}
              >
                {/* Top Pointer Indicator */}
                <div className="h-6 flex items-center justify-center">
                  {hl?.label && (
                    <motion.span
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "text-xs font-mono font-semibold whitespace-nowrap",
                        LABEL_STYLES[hl.role]
                      )}
                    >
                      {hl.label}
                    </motion.span>
                  )}
                </div>

                {/* Translucent Sliding Window Sleeve */}
                {inWin && (
                  <div
                    className={cn(
                      "pointer-events-none absolute -inset-x-1.5 top-7 bottom-6 border-y border-sky-400/50 bg-sky-400/[0.08]",
                      isWinStart && "rounded-l-2xl border-l",
                      isWinEnd && "rounded-r-2xl border-r"
                    )}
                  />
                )}

                {/* Physical Glass Element */}
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  style={barHeight ? { height: `${barHeight}px` } : undefined}
                  className={cn(
                    "relative z-10 w-full flex items-center justify-center rounded-2xl glass-object font-mono font-semibold select-none",
                    barsMode
                      ? "items-end pb-2.5 text-sm"
                      : "h-[72px] text-2xl",
                    hl
                      ? ROLE_STYLES[hl.role]
                      : discarded
                        ? "opacity-25 scale-95 line-through decoration-rose-400/70"
                        : "text-[var(--text-primary)]"
                  )}
                >
                  {el.value}
                </motion.div>

                {/* Preserved Best Window Underline */}
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {el.index}
                  </span>
                  {inBest && (
                    <span
                      className="h-1 w-8 rounded-full bg-emerald-400/80"
                      title="Best window seen so far"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
