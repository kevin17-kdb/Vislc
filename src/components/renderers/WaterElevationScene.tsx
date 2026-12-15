"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { WaterElevationStepState } from "@/lib/algorithms/waterProblems";

interface WaterElevationSceneProps {
  state: WaterElevationStepState;
  zoom?: number;
  onUpdateHeight?: (idx: number, delta: number) => void;
}

export function WaterElevationScene({
  state,
  zoom = 1,
  onUpdateHeight,
}: WaterElevationSceneProps) {
  const {
    variant,
    heights,
    left,
    right,
    leftMax,
    rightMax,
    trappedPerBar,
    containerRange,
    containerWaterHeight = 0,
    bestRange,
    bestWater,
    currentValue,
    formulaText,
  } = state;

  const maxH = Math.max(4, ...heights);
  const unitPx = Math.min(24, Math.max(14, Math.floor(210 / maxH)));
  const chartHeight = maxH * unitPx + 24;

  return (
    <div
      className="w-full flex flex-col items-center justify-center gap-5 py-3 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      {/* Top Floating Calculation & Water Totals */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="glass-object px-5 py-2.5 rounded-2xl flex items-center gap-3">
          <span className="text-xs text-[var(--text-secondary)]">
            {variant === "container" ? "Current Area" : "Total Trapped Water"}
          </span>
          <span className="text-2xl font-mono font-semibold text-[var(--accent-cyan)]">
            {currentValue}
          </span>
          {bestWater !== undefined && (
            <span className="text-xs font-mono text-[var(--accent-emerald)] pl-2 border-l border-[var(--glass-border)]">
              Best: {bestWater}
            </span>
          )}
        </div>

        <div className="glass-panel px-4 py-2 rounded-2xl text-sm font-mono text-[var(--text-primary)]">
          {formulaText}
        </div>
      </div>

      {/* Physical Elevation + Water Tank Stage */}
      <div className="w-full max-w-4xl flex flex-col items-center overflow-x-auto pb-2">
        <div
          className="relative flex items-end justify-center gap-2 sm:gap-2.5 px-4 pt-6 border-b border-[var(--glass-border)]"
          style={{ height: `${chartHeight}px` }}
        >
          {/* Container Water Fill Backdrop between L and R (LC 11) */}
          {variant === "container" && containerRange && containerWaterHeight > 0 && (
            <div className="sr-only">
              Active container spans {containerRange[0]} to {containerRange[1]}
            </div>
          )}

          {heights.map((h, idx) => {
            const isL = idx === left;
            const isR = idx === right;
            const barPx = h * unitPx;

            // Trapped rainwater sits on top of terrain block up to water level
            const trapped = variant === "rain-trap" ? (trappedPerBar[idx] ?? 0) : 0;
            const trappedPx = trapped * unitPx;

            // Container water column sits between L and R up to min(h[L], h[R])
            const insideContainer =
              variant === "container" &&
              containerRange &&
              idx >= containerRange[0] &&
              idx <= containerRange[1];
            const containerWaterLevel = insideContainer
              ? containerWaterHeight * unitPx
              : 0;
            const inBestContainer =
              variant === "container" &&
              bestRange &&
              (idx === bestRange[0] || idx === bestRange[1]);

            return (
              <div
                key={idx}
                className="relative flex flex-col items-center justify-end w-9 sm:w-11 shrink-0 h-full"
              >
                {/* Floating Pointer Label */}
                <div className="absolute -top-1 text-xs font-mono font-semibold">
                  {isL && <span className="text-[var(--accent-cyan)]">L</span>}
                  {isL && isR && <span className="text-[var(--text-muted)]">/</span>}
                  {isR && <span className="text-[var(--accent-amber)]">R</span>}
                </div>

                {/* Shimmering Translucent Water Fill (LC 11) */}
                {variant === "container" && containerWaterLevel > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, height: `${containerWaterLevel}px` }}
                    transition={{ duration: 0.35 }}
                    className="absolute bottom-0 inset-x-[-6px] bg-sky-400/20 border-t-2 border-sky-400/70 pointer-events-none z-0"
                  />
                )}

                {/* Trapped Rainwater Column Sitting on Terrain (LC 42) */}
                {variant === "rain-trap" && trappedPx > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: `${trappedPx}px`, opacity: 1 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full rounded-t-lg bg-sky-400/35 border-x border-t border-sky-300/60 flex items-center justify-center text-[11px] font-mono font-semibold text-[var(--accent-cyan)] z-10"
                  >
                    +{trapped}
                  </motion.div>
                )}

                {/* Terrain / Container Wall Column */}
                <motion.div
                  layout
                  animate={{ height: `${Math.max(4, barPx)}px` }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  className={cn(
                    "w-full rounded-t-xl glass-object z-10 flex items-start justify-center pt-1 text-[11px] font-mono font-semibold",
                    h === 0 && "opacity-25",
                    (isL || isR) && "border-sky-400/80 ring-1 ring-sky-400/40",
                    inBestContainer && !isL && !isR && "border-emerald-400/55"
                  )}
                >
                  {h > 0 && <span className="text-[var(--text-primary)]">{h}</span>}
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Column Indices & Interactive Height Controls */}
        <div className="flex items-center justify-center gap-2 sm:gap-2.5 px-4 pt-2">
          {heights.map((h, idx) => (
            <div
              key={idx}
              className="w-9 sm:w-11 shrink-0 flex flex-col items-center gap-1"
            >
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                {idx}
              </span>
              {onUpdateHeight && (
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => onUpdateHeight(idx, -1)}
                    disabled={h <= 0}
                    className="w-4 h-4 rounded glass-chip text-[10px] leading-none flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-30"
                    title="Decrease height"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateHeight(idx, 1)}
                    disabled={h >= 12}
                    className="w-4 h-4 rounded glass-chip text-[10px] leading-none flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-30"
                    title="Increase height"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {variant === "rain-trap" && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--text-secondary)] font-mono">
            <span>Left peak wall (leftMax): <strong className="text-[var(--accent-cyan)]">{leftMax ?? 0}</strong></span>
            <span>Right peak wall (rightMax): <strong className="text-[var(--accent-amber)]">{rightMax ?? 0}</strong></span>
          </div>
        )}
      </div>
    </div>
  );
}
