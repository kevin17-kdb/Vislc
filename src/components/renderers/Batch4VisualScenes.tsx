"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  CommonPrefixStepState,
  MinStackStepState,
  PalindromeExpandStepState,
  ReverseIntegerStepState,
  SpiralMatrixStepState,
} from "@/lib/algorithms/batch4TracesA";

export function PalindromeExpandScene({
  state,
  zoom = 1,
}: {
  state: PalindromeExpandStepState;
  zoom?: number;
}) {
  const { chars, left, right, matching, bestRange, bestText } = state;

  const tileW = 54;
  const gap = 10;
  const xAt = (i: number) => i * (tileW + gap) + tileW / 2;
  const svgW = chars.length * tileW + Math.max(0, chars.length - 1) * gap;

  return (
    <div
      className="w-full flex flex-col items-center gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="glass-object px-5 py-2.5 rounded-2xl text-sm flex items-center gap-4">
        <span>
          Longest Palindrome:{" "}
          <strong className="font-mono text-lg text-[var(--accent-emerald)]">
            &quot;{bestText}&quot; ({bestRange[1] - bestRange[0] + 1})
          </strong>
        </span>
      </div>

      <div className="relative pt-8 pb-2 overflow-x-auto max-w-full">
        {left < right && (
          <svg width={svgW} height={34} className="overflow-visible block mx-auto mb-1">
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              d={`M ${xAt(left)} 32 Q ${(xAt(left) + xAt(right)) / 2} -6 ${xAt(right)} 32`}
              fill="none"
              stroke={matching ? "var(--accent-emerald)" : "var(--accent-rose)"}
              strokeWidth={2.5}
            />
          </svg>
        )}

        <div className="flex items-center justify-center" style={{ gap: `${gap}px` }}>
          {chars.map((c, idx) => {
            const inExpand = idx >= left && idx <= right && matching;
            const isEdge = idx === left || idx === right;
            return (
              <div
                key={idx}
                className="flex flex-col items-center gap-1.5 shrink-0"
                style={{ width: `${tileW}px` }}
              >
                <div className="h-5 text-xs font-mono font-semibold">
                  {idx === left && <span className="text-[var(--accent-cyan)]">L</span>}
                  {idx === left && idx === right && "/"}
                  {idx === right && <span className="text-[var(--accent-amber)]">R</span>}
                </div>
                <div
                  className={cn(
                    "w-full h-16 rounded-2xl glass-object flex items-center justify-center font-mono text-2xl font-semibold",
                    isEdge && !matching && "border-rose-400/80 text-[var(--accent-rose)]",
                    inExpand && "border-emerald-400/75 bg-emerald-400/10 text-[var(--accent-emerald)]"
                  )}
                >
                  {c}
                </div>
                <span className="text-xs font-mono text-[var(--text-muted)]">{idx}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ReverseIntegerScene({
  state,
  zoom = 1,
}: {
  state: ReverseIntegerStepState;
  zoom?: number;
}) {
  const { original, remaining, poppedDigit, reversed, overflowRisk, formulaText } = state;

  return (
    <div
      className="w-full max-w-3xl flex flex-col items-center gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div
        className={cn(
          "glass-object px-5 py-2.5 rounded-2xl font-mono text-base font-semibold",
          overflowRisk ? "border-rose-400/75 text-[var(--accent-rose)]" : "text-[var(--accent-cyan)]"
        )}
      >
        {formulaText}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full items-center">
        <div className="glass-object rounded-2xl p-5 text-center space-y-1">
          <div className="text-xs text-[var(--text-muted)]">Remaining Input (x)</div>
          <div className="text-3xl font-mono font-semibold text-[var(--text-primary)]">
            {remaining}
          </div>
          <div className="text-[11px] font-mono text-[var(--text-muted)]">
            original: {original}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 text-center space-y-1">
          <div className="text-xs text-[var(--text-muted)]">Last Digit (x % 10)</div>
          <div className="flex items-center justify-center gap-2 text-2xl font-mono font-semibold text-[var(--accent-amber)]">
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" />
            {poppedDigit ?? "—"}
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" />
          </div>
        </div>

        <div className="glass-object rounded-2xl p-5 text-center space-y-1 border-emerald-400/55">
          <div className="text-xs text-[var(--accent-emerald)]">Reversed Output</div>
          <div className="text-3xl font-mono font-semibold text-[var(--accent-emerald)]">
            {reversed}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CommonPrefixScene({
  state,
  zoom = 1,
}: {
  state: CommonPrefixStepState;
  zoom?: number;
}) {
  const { words, colIndex, prefix, mismatchRow } = state;

  return (
    <div
      className="w-full max-w-2xl flex flex-col items-center gap-5 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="glass-object px-5 py-2.5 rounded-2xl text-sm">
        Common Prefix:{" "}
        <strong className="font-mono text-lg text-[var(--accent-emerald)]">
          &quot;{prefix}&quot;
        </strong>
      </div>

      <div className="glass-panel rounded-3xl p-5 space-y-2.5 w-full">
        {words.map((word, r) => (
          <div key={r} className="flex items-center gap-1.5 justify-center">
            {word.split("").map((ch, c) => {
              const isMatchedPrefix = c < prefix.length;
              const isCurrentCol = c === colIndex;
              const isBad = isCurrentCol && mismatchRow === r;
              return (
                <div
                  key={c}
                  className={cn(
                    "w-11 h-12 rounded-xl glass-object flex items-center justify-center font-mono text-lg font-semibold",
                    isBad && "border-rose-400/80 text-[var(--accent-rose)]",
                    isMatchedPrefix &&
                      !isBad &&
                      "border-emerald-400/75 bg-emerald-400/12 text-[var(--accent-emerald)]",
                    isCurrentCol && !isBad && !isMatchedPrefix && "border-sky-400/80"
                  )}
                >
                  {ch}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpiralMatrixScene({
  state,
  zoom = 1,
}: {
  state: SpiralMatrixStepState;
  zoom?: number;
}) {
  const { matrix, visited, currentCell, bounds, output, direction } = state;

  return (
    <div
      className="w-full flex flex-col items-center gap-5 py-3 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono">
        <span className="glass-object px-4 py-2 rounded-2xl text-[var(--accent-cyan)]">
          Direction: {direction} · Bounds T:{bounds.top} B:{bounds.bottom} L:{bounds.left} R:{bounds.right}
        </span>
      </div>

      <div className="glass-panel rounded-3xl p-5 space-y-2 inline-block">
        {matrix.map((row, r) => (
          <div key={r} className="flex items-center gap-2">
            {row.map((val, c) => {
              const isCurr =
                currentCell && currentCell[0] === r && currentCell[1] === c;
              const isVis = visited[r]?.[c];
              return (
                <div
                  key={c}
                  className={cn(
                    "w-14 h-14 rounded-2xl glass-object flex items-center justify-center font-mono text-xl font-semibold",
                    isCurr && "border-sky-400/80 ring-2 ring-sky-400/40 text-[var(--accent-cyan)]",
                    isVis && !isCurr && "border-emerald-400/60 bg-emerald-400/12 text-[var(--accent-emerald)]"
                  )}
                >
                  {val}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
        <span className="text-[var(--text-muted)]">Trail:</span>
        {output.map((v, i) => (
          <span
            key={i}
            className="px-2 py-0.5 rounded-lg glass-object text-[var(--accent-emerald)]"
          >
            {v}
          </span>
        ))}
      </div>
    </div>
  );
}

export function MinStackScene({
  state,
  zoom = 1,
}: {
  state: MinStackStepState;
  zoom?: number;
}) {
  const { values, mins, activeOp, currentMin } = state;

  return (
    <div
      className="w-full max-w-2xl flex flex-col items-center gap-5 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span className="glass-object px-4 py-2 rounded-2xl font-mono text-sm text-[var(--accent-cyan)]">
          {activeOp}
        </span>
        {currentMin !== null && (
          <span className="glass-object px-4 py-2 rounded-2xl font-mono text-sm text-[var(--accent-emerald)]">
            O(1) getMin() = {currentMin}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6 w-full max-w-md">
        <div className="glass-panel rounded-2xl p-4 space-y-2">
          <div className="text-xs font-medium text-center text-[var(--accent-cyan)]">
            Main Stack
          </div>
          <div className="flex flex-col-reverse gap-1.5 min-h-[160px]">
            {values.map((v, idx) => (
              <div
                key={idx}
                className="py-2 rounded-xl glass-object text-center font-mono text-base font-semibold"
              >
                {v}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-2">
          <div className="text-xs font-medium text-center text-[var(--accent-emerald)]">
            Min History Stack
          </div>
          <div className="flex flex-col-reverse gap-1.5 min-h-[160px]">
            {mins.map((m, idx) => (
              <div
                key={idx}
                className="py-2 rounded-xl glass-object border-emerald-400/50 text-center font-mono text-base font-semibold text-[var(--accent-emerald)]"
              >
                {m}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
