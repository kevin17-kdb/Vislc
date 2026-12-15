"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { GridSimulationStepState } from "@/lib/algorithms/gridSimulations";

interface GridFloodSceneProps {
  state: GridSimulationStepState;
  zoom?: number;
  onToggleCell?: (r: number, c: number) => void;
}

const ISLAND_TINTS = [
  "",
  "border-emerald-400/75 bg-emerald-400/25 text-[var(--accent-emerald)]",
  "border-sky-400/75 bg-sky-400/25 text-[var(--accent-cyan)]",
  "border-violet-400/75 bg-violet-400/25 text-[var(--accent-violet)]",
  "border-amber-400/75 bg-amber-400/25 text-[var(--accent-amber)]",
];

export function GridFloodScene({
  state,
  zoom = 1,
  onToggleCell,
}: GridFloodSceneProps) {
  const {
    variant,
    grid,
    islandIds,
    activeCell,
    frontier,
    primaryCounter,
    secondaryCounter,
    labelMetric,
  } = state;

  const isFrontier = (r: number, c: number) =>
    frontier.some(([fr, fc]) => fr === r && fc === c);

  return (
    <div
      className="w-full flex flex-col items-center gap-5 py-3 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="glass-object px-5 py-2.5 rounded-2xl flex items-center gap-3">
          <span className="text-sm text-[var(--text-secondary)]">
            {labelMetric}:
          </span>
          <span className="text-2xl font-mono font-semibold text-[var(--accent-emerald)]">
            {primaryCounter}
          </span>
          {secondaryCounter !== undefined && (
            <span className="pl-3 border-l border-[var(--glass-border)] text-xs text-[var(--text-secondary)]">
              Fresh left:{" "}
              <strong className="font-mono text-base text-[var(--accent-amber)]">
                {secondaryCounter}
              </strong>
            </span>
          )}
        </div>
        {onToggleCell && (
          <span className="text-xs text-[var(--text-muted)]">
            Click any cell to toggle map state
          </span>
        )}
      </div>

      {/* Tactile 2D Interactive Simulation Grid */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 inline-block">
        <div className="flex flex-col gap-2">
          {grid.map((row, r) => (
            <div key={r} className="flex items-center gap-2">
              {row.map((val, c) => {
                const isActive =
                  activeCell && activeCell[0] === r && activeCell[1] === c;
                const inQueue = isFrontier(r, c);
                const compId = islandIds?.[r]?.[c] ?? 0;
                const tint =
                  compId > 0
                    ? ISLAND_TINTS[((compId - 1) % (ISLAND_TINTS.length - 1)) + 1]
                    : "";

                return (
                  <motion.button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={!onToggleCell}
                    onClick={() => onToggleCell?.(r, c)}
                    animate={{ scale: isActive ? 1.07 : 1 }}
                    className={cn(
                      "w-14 h-14 sm:w-16 sm:h-16 rounded-2xl glass-object flex flex-col items-center justify-center font-mono text-sm font-semibold relative",
                      onToggleCell && "cursor-pointer",
                      variant === "islands" &&
                        val === 0 &&
                        "opacity-35 text-[var(--accent-cyan)]",
                      variant === "islands" &&
                        val === 1 &&
                        compId === 0 &&
                        "border-emerald-400/35 text-[var(--text-primary)]",
                      variant === "islands" && compId > 0 && tint,
                      variant === "oranges" && val === 0 && "opacity-25",
                      variant === "oranges" &&
                        val === 1 &&
                        "border-amber-400/70 bg-amber-400/15 text-[var(--accent-amber)]",
                      variant === "oranges" &&
                        val === 2 &&
                        "border-violet-400/75 bg-violet-400/20 text-[var(--accent-violet)]",
                      inQueue && "ring-2 ring-sky-400/60"
                    )}
                  >
                    {variant === "islands" ? (
                      <>
                        <span className="text-base">
                          {val === 0 ? "~" : compId > 0 ? `#${compId}` : "1"}
                        </span>
                        <span className="text-[10px] opacity-65">
                          {r},{c}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg">
                          {val === 2 ? "☣" : val === 1 ? "●" : "·"}
                        </span>
                        <span className="text-[10px] opacity-75">
                          {val === 2 ? "rot" : val === 1 ? "fresh" : "empty"}
                        </span>
                      </>
                    )}
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
