"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowRight, CheckCircle2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TwoSumStepState } from "@/lib/algorithms/twoSumReference";

interface TwoSumSceneProps {
  state: TwoSumStepState;
  zoom?: number;
  onStartAuto?: () => void;
}

export function TwoSumScene({ state, zoom = 1, onStartAuto }: TwoSumSceneProps) {
  const {
    phase,
    nums,
    target,
    activeIndex,
    needValue,
    equationText,
    searchingMap,
    insertingEntry,
    matchedMapKey,
    pairIndices,
    hashMap,
    outputIndices,
  } = state;

  // Interactive manual pick experiment in Step 0 (Understand the problem)
  const [picked, setPicked] = useState<number[]>([]);
  const handleManualPick = (idx: number) => {
    if (phase !== "manual-try") return;
    setPicked((prev) => {
      if (prev.includes(idx)) return prev.filter((x) => x !== idx);
      if (prev.length >= 2) return [idx];
      return [...prev, idx];
    });
  };

  const manualSum =
    picked.length === 2 ? nums[picked[0]] + nums[picked[1]] : null;
  const manualMatch = manualSum !== null && manualSum === target;

  // Geometry coordinates for optional curved match SVG connector above array
  const cardWidth = 76;
  const cardGap = 14;
  const totalArrayWidth = nums.length * cardWidth + Math.max(0, nums.length - 1) * cardGap;

  const centerX = (idx: number) => idx * (cardWidth + cardGap) + cardWidth / 2;

  return (
    <div
      className="w-full flex flex-col items-center justify-center gap-7 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      {/* Top Row: Visible Target Goal + Live Equation / Manual Prompt */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="glass-object px-5 py-2.5 rounded-2xl flex items-center gap-3">
          <span className="text-sm text-[var(--text-secondary)]">Target sum</span>
          <span className="text-2xl font-semibold font-mono text-[var(--accent-cyan)]">
            {target}
          </span>
        </div>

        {phase === "manual-try" && (
          <div className="glass-panel px-4 py-2.5 rounded-2xl flex flex-wrap items-center gap-3 text-sm">
            {picked.length === 0 && (
              <span className="text-[var(--text-secondary)]">
                Try tapping <strong className="text-[var(--text-primary)]">any 2 glass blocks</strong> below to test their sum
              </span>
            )}
            {picked.length === 1 && (
              <span className="text-[var(--text-primary)]">
                Selected <strong className="font-mono text-[var(--accent-cyan)]">{nums[picked[0]]}</strong> — pick one more number
              </span>
            )}
            {picked.length === 2 && (
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-semibold text-base">
                  {nums[picked[0]]} + {nums[picked[1]]} = {manualSum}
                </span>
                {manualMatch ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent-emerald)] font-medium">
                    <CheckCircle2 className="w-4 h-4" /> Match! Now press Next to see how Hash Map finds it fast
                  </span>
                ) : (
                  <span className="text-[var(--accent-rose)]">
                    ≠ {target} — try another pair or press Play
                  </span>
                )}
              </div>
            )}
            {onStartAuto && (
              <button
                type="button"
                onClick={onStartAuto}
                className="text-xs font-medium text-[var(--accent-cyan)] hover:underline ml-1"
              >
                Show algorithm →
              </button>
            )}
          </div>
        )}

        {phase !== "manual-try" && equationText && (
          <motion.div
            key={equationText}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
              "glass-object px-5 py-2.5 rounded-2xl flex items-center gap-3",
              pairIndices
                ? "border-emerald-400/50 text-[var(--accent-emerald)]"
                : "border-cyan-400/40 text-[var(--text-primary)]"
            )}
          >
            <span className="font-mono text-lg sm:text-xl font-semibold tracking-tight">
              {equationText}
            </span>
            {needValue !== null && !pairIndices && (
              <span className="text-sm text-[var(--accent-amber)] font-medium">
                Looking for {needValue}
              </span>
            )}
          </motion.div>
        )}
      </div>

      {/* Main Spatial Canvas: Array Glass Blocks + Hash Map Side-by-Side */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left/Center: Array of Interactive Glass Blocks */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="text-xs font-medium text-[var(--text-muted)] mb-2 self-start lg:self-center">
            Input Numbers (with position index underneath)
          </div>

          <div className="relative pt-10 pb-4 px-2 overflow-x-auto max-w-full">
            {/* Curved Match Arc Connecting Original Two Elements */}
            {pairIndices && (
              <svg
                width={totalArrayWidth}
                height={42}
                className="overflow-visible block mx-auto mb-1"
                aria-hidden="true"
              >
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  d={`M ${centerX(pairIndices[0])} 40 Q ${(centerX(pairIndices[0]) + centerX(pairIndices[1])) / 2} -10 ${centerX(pairIndices[1])} 40`}
                  fill="none"
                  stroke="var(--accent-emerald)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              </svg>
            )}

            <div className="flex items-center justify-center" style={{ gap: `${cardGap}px` }}>
              {nums.map((val, idx) => {
                const isActive = activeIndex === idx;
                const isInPair = pairIndices ? pairIndices[0] === idx || pairIndices[1] === idx : false;
                const isManualPicked = phase === "manual-try" && picked.includes(idx);
                const isVisitedBefore =
                  activeIndex !== null && idx < activeIndex && !isInPair;

                return (
                  <motion.div
                    key={`${idx}-${val}`}
                    layout
                    animate={{
                      y: isActive || isInPair || isManualPicked ? -12 : 0,
                      scale: isInPair ? 1.04 : 1,
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    className="relative flex flex-col items-center gap-2 shrink-0"
                    style={{ width: `${cardWidth}px` }}
                  >
                    {/* Floating Pointer Tag */}
                    <div className="h-6 flex items-center justify-center">
                      {isActive && !isInPair && (
                        <motion.span
                          layoutId="two-sum-pointer"
                          transition={{ type: "spring", stiffness: 320, damping: 28 }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-cyan)]"
                        >
                          Current <ArrowDown className="w-3 h-3" />
                        </motion.span>
                      )}
                      {isInPair && (
                        <motion.span
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-xs font-semibold text-[var(--accent-emerald)]"
                        >
                          Match
                        </motion.span>
                      )}
                    </div>

                    {/* Physical Glass Block */}
                    <button
                      type="button"
                      onClick={() => handleManualPick(idx)}
                      disabled={phase !== "manual-try"}
                      className={cn(
                        "glass-object w-full h-20 rounded-2xl flex flex-col items-center justify-center relative",
                        phase === "manual-try" && "cursor-pointer hover:-translate-y-1",
                        isActive &&
                          !isInPair &&
                          "border-cyan-400/75 ring-1 ring-cyan-400/35",
                        isInPair &&
                          "border-emerald-400/80 ring-2 ring-emerald-400/35 bg-emerald-400/12",
                        isManualPicked &&
                          (manualMatch
                            ? "border-emerald-400/80 ring-2 ring-emerald-400/35"
                            : "border-cyan-400/75 ring-1 ring-cyan-400/30"),
                        isVisitedBefore && "opacity-65"
                      )}
                    >
                      <span className="text-2xl sm:text-[26px] font-semibold font-mono text-[var(--text-primary)]">
                        {val}
                      </span>
                    </button>

                    {/* Position Index Label */}
                    <span
                      className={cn(
                        "text-xs font-mono transition-colors",
                        isInPair
                          ? "text-[var(--accent-emerald)] font-bold"
                          : isActive
                            ? "text-[var(--accent-cyan)] font-semibold"
                            : "text-[var(--text-muted)]"
                      )}
                    >
                      index {idx}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Visual Output Area */}
          {outputIndices && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 glass-object border-emerald-400/50 rounded-2xl px-6 py-3 flex items-center gap-4"
            >
              <span className="text-sm text-[var(--text-secondary)]">Returned indices:</span>
              <span className="text-2xl font-semibold font-mono text-[var(--accent-emerald)]">
                [{outputIndices.join(", ")}]
              </span>
            </motion.div>
          )}
        </div>

        {/* Right: Hash Map Memory Table + Animated Transfer Indicator */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Memory Notebook (Hash Map)
            </span>
            {searchingMap && needValue !== null && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "inline-flex items-center gap-1.5 text-xs font-medium",
                  matchedMapKey !== null
                    ? "text-[var(--accent-emerald)]"
                    : "text-[var(--accent-amber)]"
                )}
              >
                <Search className="w-3.5 h-3.5" />
                {matchedMapKey !== null
                  ? `Found ${needValue}!`
                  : `Searching for ${needValue}...`}
              </motion.span>
            )}
            {insertingEntry && (
              <motion.span
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-cyan)]"
              >
                Saving {insertingEntry.value} <ArrowRight className="w-3 h-3" /> idx{" "}
                {insertingEntry.index}
              </motion.span>
            )}
          </div>

          <div
            className={cn(
              "glass-panel rounded-2xl p-4 min-h-[160px] flex flex-col justify-center transition-colors duration-300",
              searchingMap && matchedMapKey === null && "border-amber-400/55",
              matchedMapKey !== null && "border-emerald-400/60"
            )}
          >
            {hashMap.length === 0 ? (
              <div className="text-center py-6 space-y-1">
                <div className="text-sm font-medium text-[var(--text-secondary)]">
                  Empty right now
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Numbers we pass are stored here so we don&apos;t have to re-scan the array.
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 text-xs text-[var(--text-muted)] px-2 pb-1 border-b border-[var(--glass-border)]">
                  <span>Value seen</span>
                  <span className="text-right">Stored index</span>
                </div>
                {hashMap.map((entry) => {
                  const isNewlyAdded =
                    insertingEntry &&
                    insertingEntry.value === entry.value &&
                    insertingEntry.index === entry.index;
                  const isMatched = matchedMapKey === entry.value;
                  return (
                    <motion.div
                      key={`${entry.value}-${entry.index}`}
                      initial={{ opacity: 0, x: -18, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        "glass-object rounded-xl px-3.5 py-2.5 flex items-center justify-between",
                        isMatched &&
                          "border-emerald-400/80 ring-1 ring-emerald-400/40",
                        isNewlyAdded &&
                          "border-cyan-400/75 ring-1 ring-cyan-400/30"
                      )}
                    >
                      <span className="font-mono text-base font-semibold text-[var(--text-primary)]">
                        {entry.value}
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-sm">
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span
                          className={cn(
                            "font-semibold",
                            isMatched
                              ? "text-[var(--accent-emerald)]"
                              : "text-[var(--accent-cyan)]"
                          )}
                        >
                          index {entry.index}
                        </span>
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
