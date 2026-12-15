"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  HistogramStepState,
  LruCacheStepState,
} from "@/lib/algorithms/batch3AdvancedScenes";

export function HistogramScene({
  state,
  zoom = 1,
}: {
  state: HistogramStepState;
  zoom?: number;
}) {
  const {
    heights,
    stack,
    currentIndex,
    poppedBarIdx,
    candidateRange,
    candidateHeight,
    candidateArea,
    bestArea,
    formulaText,
  } = state;

  const maxH = Math.max(4, ...heights);
  const unitPx = Math.min(22, Math.max(14, Math.floor(200 / maxH)));
  const chartH = maxH * unitPx + 24;

  return (
    <div
      className="w-full flex flex-col items-center gap-5 py-3 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="glass-object px-5 py-2.5 rounded-2xl flex items-center gap-4 text-sm">
          <span>
            Best Area:{" "}
            <strong className="font-mono text-xl text-[var(--accent-emerald)]">
              {bestArea}
            </strong>
          </span>
          {candidateArea > 0 && (
            <span className="pl-3 border-l border-[var(--glass-border)] font-mono text-[var(--accent-amber)]">
              Measured: {candidateArea}
            </span>
          )}
        </div>
        <div className="glass-panel px-4 py-2 rounded-2xl text-xs sm:text-sm font-mono text-[var(--text-primary)]">
          {formulaText}
        </div>
      </div>

      {/* Histogram Bars + Active Stretched Rectangle Overlay */}
      <div
        className="relative flex items-end justify-center gap-2 px-6 pt-6 border-b border-[var(--glass-border)]"
        style={{ height: `${chartH}px` }}
      >
        {heights.map((h, idx) => {
          const inStack = stack.includes(idx);
          const isCurr = idx === currentIndex;
          const isPopped = idx === poppedBarIdx;
          const inCandidate =
            candidateRange &&
            idx >= candidateRange[0] &&
            idx <= candidateRange[1];

          return (
            <div
              key={idx}
              className="relative w-10 sm:w-12 h-full flex flex-col items-center justify-end"
            >
              {/* Candidate Rectangle Highlight Band up to candidateHeight */}
              {inCandidate && candidateHeight > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ height: `${candidateHeight * unitPx}px` }}
                  className="absolute bottom-0 -inset-x-1 bg-amber-400/20 border-t-2 border-amber-400/80 pointer-events-none z-20"
                />
              )}

              <div
                style={{ height: `${Math.max(6, h * unitPx)}px` }}
                className={cn(
                  "w-full rounded-t-xl glass-object flex items-start justify-center pt-1 font-mono text-xs font-semibold transition-colors",
                  isPopped && "border-amber-400/80 text-[var(--accent-amber)]",
                  isCurr && !isPopped && "border-sky-400/80 text-[var(--accent-cyan)]",
                  inStack && !isCurr && "border-violet-400/50"
                )}
              >
                {h}
              </div>
            </div>
          );
        })}
      </div>

      {/* Monotonic Stack Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-[var(--text-muted)]">Stack Indices:</span>
        {stack.length === 0 ? (
          <span className="font-mono text-[var(--text-muted)]">empty</span>
        ) : (
          stack.map((idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-xl glass-object font-mono text-[var(--accent-cyan)]"
            >
              idx {idx} (h={heights[idx]})
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export function LruCacheScene({
  state,
  zoom = 1,
}: {
  state: LruCacheStepState;
  zoom?: number;
}) {
  const { capacity, entries, mapEntries, activeOp, evictedKey, hitKey } = state;

  return (
    <div
      className="w-full max-w-4xl flex flex-col gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="glass-object px-4 py-2 rounded-2xl text-sm font-mono font-semibold text-[var(--accent-cyan)]">
          {activeOp}
        </div>
        {evictedKey !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-object border-rose-400/60 px-4 py-2 rounded-2xl text-xs font-mono text-[var(--accent-rose)] inline-flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Evicted Key {evictedKey} (LRU)
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Hash Map Index */}
        <div className="md:col-span-5 glass-panel rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            Hash Map Lookup (O(1) Address Book)
          </div>
          {mapEntries.length === 0 ? (
            <div className="text-xs text-[var(--text-muted)] py-4 text-center">
              Empty Map
            </div>
          ) : (
            <div className="space-y-1.5">
              {mapEntries.map((m) => (
                <div
                  key={m.key}
                  className={cn(
                    "glass-object rounded-xl px-3.5 py-2 flex items-center justify-between text-xs font-mono",
                    hitKey === m.key && "border-sky-400/75 text-[var(--accent-cyan)]"
                  )}
                >
                  <span>key: {m.key}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <ArrowRight className="w-3 h-3" /> slot #{m.ptrIndex}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Doubly Linked MRU -> LRU Cache Queue */}
        <div className="md:col-span-7 glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--accent-emerald)]">
              MRU Front (Hot)
            </span>
            <span className="font-mono text-[var(--text-muted)]">
              Size {entries.length} / {capacity}
            </span>
            <span className="font-medium text-[var(--accent-amber)]">
              LRU Back (Evict Next)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 min-h-[96px]">
            {entries.map((entry, idx) => (
              <React.Fragment key={entry.key}>
                <motion.div
                  layout
                  className={cn(
                    "glass-object rounded-2xl px-4 py-3 min-w-[84px] text-center",
                    hitKey === entry.key &&
                      "border-emerald-400/75 ring-1 ring-emerald-400/35"
                  )}
                >
                  <div className="text-[10px] font-mono text-[var(--text-muted)]">
                    {idx === 0 ? "MRU" : idx === entries.length - 1 ? "LRU" : `#${idx}`}
                  </div>
                  <div className="font-mono text-base font-semibold text-[var(--text-primary)]">
                    k={entry.key}
                  </div>
                  <div className="font-mono text-xs text-[var(--accent-cyan)]">
                    v={entry.val}
                  </div>
                </motion.div>
                {idx < entries.length - 1 && (
                  <span className="text-xs font-mono text-[var(--text-muted)]">⇄</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
