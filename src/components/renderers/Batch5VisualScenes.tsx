"use client";

import React from "react";
import { ArrowDown, ArrowUp, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MedianPartitionStepState {
  nums1: number[];
  nums2: number[];
  cut1: number;
  cut2: number;
  l1: number | string;
  r1: number | string;
  l2: number | string;
  r2: number | string;
  validLeftCross: boolean;
  validRightCross: boolean;
  medianResult?: number | null;
}

export function MedianPartitionScene({
  state,
  zoom = 1,
}: {
  state: MedianPartitionStepState;
  zoom?: number;
}) {
  const { nums1, nums2, cut1, cut2, l1, r1, l2, r2, validLeftCross, validRightCross, medianResult } = state;

  const renderSplitRow = (
    label: string,
    arr: number[],
    cut: number,
    leftRole: string,
    rightRole: string
  ) => (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full max-w-2xl">
      <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] w-16 shrink-0">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {arr.map((val, idx) => {
          const isLeftBoundary = idx === cut - 1;
          const isRightBoundary = idx === cut;
          const inLeft = idx < cut;
          return (
            <React.Fragment key={idx}>
              {idx === cut && (
                <div className="h-14 w-1 rounded-full bg-gradient-to-b from-cyan-400 via-sky-300 to-violet-400 shadow-[0_0_16px_rgba(34,211,238,0.8)] mx-1" />
              )}
              <div
                className={cn(
                  "glass-object w-14 h-14 rounded-2xl flex flex-col items-center justify-center border transition-all duration-300",
                  isLeftBoundary && "border-cyan-400/80 bg-cyan-400/15 scale-105",
                  isRightBoundary && "border-violet-400/80 bg-violet-400/15 scale-105",
                  !isLeftBoundary && !isRightBoundary && inLeft && "border-sky-400/25 opacity-85",
                  !isLeftBoundary && !isRightBoundary && !inLeft && "border-white/10 opacity-65"
                )}
              >
                <span className="font-mono text-lg font-bold text-[var(--text-primary)]">{val}</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {isLeftBoundary ? leftRole : isRightBoundary ? rightRole : inLeft ? "Left" : "Right"}
                </span>
              </div>
            </React.Fragment>
          );
        })}
        {cut === arr.length && (
          <div className="h-14 w-1 rounded-full bg-gradient-to-b from-cyan-400 via-sky-300 to-violet-400 shadow-[0_0_16px_rgba(34,211,238,0.8)] mx-1" />
        )}
      </div>
    </div>
  );

  return (
    <div
      className="w-full flex flex-col items-center gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div
          className={cn(
            "glass-object px-4 py-2 rounded-2xl text-xs font-mono flex items-center gap-2 border",
            validLeftCross ? "border-emerald-400/60 text-[var(--accent-emerald)]" : "border-rose-400/60 text-[var(--accent-rose)]"
          )}
        >
          {validLeftCross ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
          L1 ({l1}) ≤ R2 ({r2})
        </div>
        <div
          className={cn(
            "glass-object px-4 py-2 rounded-2xl text-xs font-mono flex items-center gap-2 border",
            validRightCross ? "border-emerald-400/60 text-[var(--accent-emerald)]" : "border-rose-400/60 text-[var(--accent-rose)]"
          )}
        >
          {validRightCross ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
          L2 ({l2}) ≤ R1 ({r1})
        </div>
        {medianResult !== null && medianResult !== undefined && (
          <div className="glass-object px-5 py-2 rounded-2xl text-sm font-mono font-bold border border-emerald-400/70 text-[var(--accent-emerald)]">
            Median = {medianResult}
          </div>
        )}
      </div>

      <div className="w-full flex flex-col items-center gap-5">
        {renderSplitRow("Array A", nums1, cut1, "L1", "R1")}
        {renderSplitRow("Array B", nums2, cut2, "L2", "R2")}
      </div>
    </div>
  );
}

export interface BitwiseOpStepState {
  numbers: number[];
  activeIdx: number;
  currentValue: number | null;
  accumulator: number;
  bitsWidth: number;
  operationLabel: string;
  done: boolean;
}

function toBitArray(num: number, width: number): string[] {
  const unsigned = num < 0 ? (num >>> 0) & ((1 << width) - 1) : num;
  return unsigned.toString(2).padStart(width, "0").split("");
}

export function BitwiseOperationScene({
  state,
  zoom = 1,
}: {
  state: BitwiseOpStepState;
  zoom?: number;
}) {
  const { numbers, activeIdx, currentValue, accumulator, bitsWidth, operationLabel, done } = state;
  const curBits = currentValue !== null ? toBitArray(currentValue, bitsWidth) : null;
  const accBits = toBitArray(accumulator, bitsWidth);

  return (
    <div
      className="w-full flex flex-col items-center gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {numbers.map((val, i) => {
          const isCur = i === activeIdx;
          const isSeen = i < activeIdx;
          return (
            <div
              key={i}
              className={cn(
                "glass-object w-14 h-14 rounded-2xl flex flex-col items-center justify-center border transition-all duration-300",
                done && "border-emerald-400/60",
                isCur && !done && "border-cyan-400/80 bg-cyan-400/15 -translate-y-1.5 scale-105",
                isSeen && !done && "opacity-45 border-white/10"
              )}
            >
              <span className="font-mono text-lg font-bold text-[var(--text-primary)]">{val}</span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">#{i}</span>
            </div>
          );
        })}
      </div>

      <div className="glass-surface-inset rounded-3xl p-5 flex flex-col gap-3 w-full max-w-xl">
        <div className="text-xs font-mono text-[var(--accent-cyan)] text-center">{operationLabel}</div>
        {curBits && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-[var(--text-secondary)] w-24 shrink-0">
              x = {currentValue}
            </span>
            <div className="flex items-center gap-1.5">
              {curBits.map((bit, bIdx) => (
                <span
                  key={bIdx}
                  className={cn(
                    "w-8 h-9 rounded-xl flex items-center justify-center font-mono text-sm font-bold border",
                    bit === "1"
                      ? "border-cyan-400/75 bg-cyan-400/20 text-[var(--accent-cyan)]"
                      : "border-white/10 bg-white/[0.02] text-[var(--text-muted)]"
                  )}
                >
                  {bit}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span
            className={cn(
              "text-xs font-mono font-semibold w-24 shrink-0",
              done ? "text-[var(--accent-emerald)]" : "text-[var(--text-primary)]"
            )}
          >
            acc = {accumulator}
          </span>
          <div className="flex items-center gap-1.5">
            {accBits.map((bit, bIdx) => (
              <span
                key={bIdx}
                className={cn(
                  "w-8 h-9 rounded-xl flex items-center justify-center font-mono text-sm font-bold border",
                  bit === "1"
                    ? done
                      ? "border-emerald-400/80 bg-emerald-400/20 text-[var(--accent-emerald)]"
                      : "border-violet-400/75 bg-violet-400/20 text-[var(--accent-violet)]"
                    : "border-white/10 bg-white/[0.02] text-[var(--text-muted)]"
                )}
              >
                {bit}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface PostfixStackStepState {
  tokens: string[];
  activeIdx: number;
  stack: number[];
  lastAction: string;
  formula?: string;
}

export function PostfixStackScene({
  state,
  zoom = 1,
}: {
  state: PostfixStackStepState;
  zoom?: number;
}) {
  const { tokens, activeIdx, stack, lastAction, formula } = state;

  return (
    <div
      className="w-full flex flex-col items-center gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        {tokens.map((tok, i) => {
          const isCur = i === activeIdx;
          const isPast = i < activeIdx;
          const isOp = ["+", "-", "*", "/"].includes(tok);
          return (
            <div
              key={i}
              className={cn(
                "glass-object px-3.5 h-12 min-w-[48px] rounded-2xl flex items-center justify-center font-mono text-base font-bold border transition-all duration-300",
                isCur && isOp && "border-amber-400/80 bg-amber-400/15 text-[var(--accent-amber)] -translate-y-1.5 scale-105",
                isCur && !isOp && "border-cyan-400/80 bg-cyan-400/15 text-[var(--accent-cyan)] -translate-y-1.5 scale-105",
                isPast && "opacity-35 border-white/10"
              )}
            >
              {tok}
            </div>
          );
        })}
      </div>

      {formula && (
        <div className="glass-object px-5 py-2 rounded-2xl text-sm font-mono font-semibold border border-violet-400/60 text-[var(--accent-violet)] flex items-center gap-2">
          <ArrowDown className="w-4 h-4 text-[var(--accent-amber)]" />
          <span>{formula}</span>
          <ArrowUp className="w-4 h-4 text-[var(--accent-emerald)]" />
        </div>
      )}

      <div className="flex flex-col items-center gap-2">
        <span className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
          Operand Stack ({lastAction})
        </span>
        <div className="glass-surface-inset min-w-[220px] min-h-[76px] rounded-2xl px-4 py-3 flex items-center justify-center gap-2.5 border border-[var(--glass-border)]">
          {stack.length === 0 ? (
            <span className="text-xs text-[var(--text-muted)] italic">Empty stack</span>
          ) : (
            stack.map((val, sIdx) => {
              const isTop = sIdx === stack.length - 1;
              return (
                <div
                  key={sIdx}
                  className={cn(
                    "glass-object px-4 h-12 rounded-xl flex items-center justify-center font-mono text-base font-bold border",
                    isTop
                      ? "border-emerald-400/75 bg-emerald-400/15 text-[var(--accent-emerald)]"
                      : "border-white/15 text-[var(--text-primary)]"
                  )}
                >
                  {val}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
