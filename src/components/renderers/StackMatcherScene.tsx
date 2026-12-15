"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowDown, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  CharWindowStepState,
  StackBracketStepState,
} from "@/lib/algorithms/stackAndSubstring";

export function StackMatcherScene({
  state,
  zoom = 1,
}: {
  state: StackBracketStepState;
  zoom?: number;
}) {
  const { tokens, currentIndex, stack, matchStatus, pairLabel } = state;

  return (
    <div
      className="w-full max-w-4xl flex flex-col items-center gap-7 py-4 px-3 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      {/* Top Expression Character Stream */}
      <div className="space-y-2 flex flex-col items-center">
        <div className="text-xs text-[var(--text-muted)]">Input Brackets</div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {tokens.map((tok, idx) => {
            const isCurr = currentIndex === idx;
            const isPast = currentIndex !== null && idx < currentIndex;
            return (
              <motion.div
                key={idx}
                animate={{ y: isCurr ? -8 : 0 }}
                className={cn(
                  "w-12 h-14 rounded-2xl glass-object flex items-center justify-center font-mono text-2xl font-semibold transition-opacity",
                  isCurr && matchStatus === "mismatch" && "border-rose-400/80 ring-1 ring-rose-400/40 text-[var(--accent-rose)]",
                  isCurr && matchStatus === "ok" && "border-emerald-400/80 ring-1 ring-emerald-400/40 text-[var(--accent-emerald)]",
                  isCurr && matchStatus === "pending" && "border-sky-400/80 ring-1 ring-sky-400/40 text-[var(--accent-cyan)]",
                  isPast && "opacity-40"
                )}
              >
                {tok}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Transfer Bridge & Vertical Stack Cylinder */}
      <div className="flex flex-col items-center gap-3 w-full max-w-sm">
        {pairLabel && (
          <div
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold glass-object",
              matchStatus === "mismatch"
                ? "text-[var(--accent-rose)] border-rose-400/50"
                : matchStatus === "ok"
                  ? "text-[var(--accent-emerald)] border-emerald-400/50"
                  : "text-[var(--accent-cyan)]"
            )}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            {pairLabel}
          </div>
        )}

        <div className="w-48 min-h-[190px] rounded-b-3xl rounded-t-lg border-x-2 border-b-2 border-[var(--glass-border)] bg-black/15 p-3 flex flex-col-reverse items-center justify-start gap-2">
          {stack.length === 0 ? (
            <span className="text-xs text-[var(--text-muted)] my-auto">
              Stack empty
            </span>
          ) : (
            stack.map((item, idx) => {
              const isTop = idx === stack.length - 1;
              return (
                <motion.div
                  key={`${idx}-${item}`}
                  initial={{ opacity: 0, y: -24 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "w-full py-2.5 rounded-xl glass-object flex items-center justify-between px-4 font-mono text-lg font-semibold",
                    isTop && "border-sky-400/70 text-[var(--accent-cyan)]"
                  )}
                >
                  <span>{item}</span>
                  {isTop && (
                    <span className="text-[10px] font-sans uppercase tracking-wider text-[var(--accent-cyan)]">
                      Top
                    </span>
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function LongestSubstringScene({
  state,
  zoom = 1,
}: {
  state: CharWindowStepState;
  zoom?: number;
}) {
  const { chars, left, right, activeSet, duplicateIndex, bestRange, bestLen } =
    state;

  const tileW = 58;
  const gap = 10;
  const center = (i: number) => i * (tileW + gap) + tileW / 2;
  const svgW = chars.length * tileW + Math.max(0, chars.length - 1) * gap;

  return (
    <div
      className="w-full flex flex-col items-center gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      {/* Metrics */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="glass-object px-5 py-2.5 rounded-2xl flex items-center gap-4 text-sm">
          <span>
            Active Window:{" "}
            <strong className="font-mono text-[var(--accent-cyan)]">
              &quot;{chars.slice(left, right + 1).join("")}&quot;
            </strong>
          </span>
          <span className="pl-3 border-l border-[var(--glass-border)]">
            Longest Unique:{" "}
            <strong className="font-mono text-lg text-[var(--accent-emerald)]">
              {bestLen} (&quot;{chars.slice(bestRange[0], bestRange[1] + 1).join("")}&quot;)
            </strong>
          </span>
        </div>
      </div>

      {/* Character Tiles + Translucent Window + Duplicate Arc */}
      <div className="relative pt-10 pb-2 overflow-x-auto max-w-full">
        {duplicateIndex !== null && (
          <svg
            width={svgW}
            height={38}
            className="overflow-visible block mx-auto mb-1"
          >
            <motion.path
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              d={`M ${center(duplicateIndex)} 36 Q ${(center(duplicateIndex) + center(right)) / 2} -8 ${center(right)} 36`}
              fill="none"
              stroke="var(--accent-rose)"
              strokeWidth={2.5}
            />
          </svg>
        )}

        <div className="flex items-center justify-center" style={{ gap: `${gap}px` }}>
          {chars.map((c, idx) => {
            const inWin = idx >= left && idx <= right;
            const isDup = idx === duplicateIndex;
            const isLeft = idx === left;
            const isRight = idx === right;
            return (
              <div
                key={idx}
                className="relative flex flex-col items-center gap-2 shrink-0"
                style={{ width: `${tileW}px` }}
              >
                <div className="h-5 text-xs font-mono font-semibold">
                  {isLeft && <span className="text-[var(--accent-cyan)]">L</span>}
                  {isLeft && isRight && " "}
                  {isRight && <span className="text-[var(--accent-amber)]">R</span>}
                </div>

                {inWin && (
                  <div
                    className={cn(
                      "pointer-events-none absolute -inset-x-1 top-6 bottom-6 border-y border-sky-400/50 bg-sky-400/[0.08]",
                      isLeft && "rounded-l-2xl border-l",
                      isRight && "rounded-r-2xl border-r"
                    )}
                  />
                )}

                <motion.div
                  layout
                  className={cn(
                    "relative z-10 w-full h-16 rounded-2xl glass-object flex items-center justify-center font-mono text-2xl font-semibold",
                    isDup && "border-rose-400/80 ring-1 ring-rose-400/40 text-[var(--accent-rose)]",
                    isRight && duplicateIndex !== null && "border-amber-400/80 text-[var(--accent-amber)]",
                    !inWin && "opacity-30 scale-95"
                  )}
                >
                  {c}
                </motion.div>

                <span className="text-xs font-mono text-[var(--text-muted)]">
                  {idx}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Character Set Memory Pill */}
      <div className="glass-panel px-4 py-2.5 rounded-2xl flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--text-muted)] inline-flex items-center gap-1">
          <Link2 className="w-3.5 h-3.5" /> Active Set in Window:
        </span>
        {Array.from(new Set(activeSet)).map((ch) => (
          <span
            key={ch}
            className="px-2.5 py-0.5 rounded-lg glass-object font-mono text-sm font-semibold text-[var(--text-primary)]"
          >
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
}
