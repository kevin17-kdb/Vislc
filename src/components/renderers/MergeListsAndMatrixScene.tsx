"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  MatrixRotateStepState,
  MergeListsStepState,
} from "@/lib/algorithms/batch3LinkedAndMatrix";

export function MergeSortedListsScene({
  state,
  zoom = 1,
}: {
  state: MergeListsStepState;
  zoom?: number;
}) {
  const { listA, listB, ptrA, ptrB, merged, lastPickedFrom, compareText } = state;

  return (
    <div
      className="w-full max-w-4xl flex flex-col gap-6 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="glass-object px-5 py-2.5 rounded-2xl text-sm font-mono text-[var(--accent-cyan)] self-center">
        {compareText}
      </div>

      {/* Dual Parallel Input Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-medium text-[var(--accent-cyan)]">
            List A (Pointer A at {ptrA < listA.length ? listA[ptrA] : "NULL"})
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {listA.map((val, idx) => (
              <React.Fragment key={idx}>
                <div
                  className={cn(
                    "w-12 h-12 rounded-xl glass-object flex items-center justify-center font-mono text-lg font-semibold",
                    idx === ptrA && "border-sky-400/80 ring-1 ring-sky-400/40",
                    idx < ptrA && "opacity-30 scale-95",
                    lastPickedFrom === "A" && idx === ptrA - 1 && "border-emerald-400/75"
                  )}
                >
                  {val}
                </div>
                {idx < listA.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-medium text-[var(--accent-violet)]">
            List B (Pointer B at {ptrB < listB.length ? listB[ptrB] : "NULL"})
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {listB.map((val, idx) => (
              <React.Fragment key={idx}>
                <div
                  className={cn(
                    "w-12 h-12 rounded-xl glass-object flex items-center justify-center font-mono text-lg font-semibold",
                    idx === ptrB && "border-violet-400/80 ring-1 ring-violet-400/40",
                    idx < ptrB && "opacity-30 scale-95",
                    lastPickedFrom === "B" && idx === ptrB - 1 && "border-emerald-400/75"
                  )}
                >
                  {val}
                </div>
                {idx < listB.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Merged Chain */}
      <div className="glass-panel rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-medium text-[var(--accent-emerald)]">
          Merged Linked List
        </div>
        <div className="flex flex-wrap items-center gap-2 min-h-[56px]">
          <div className="px-3 py-2 rounded-xl border border-dashed border-[var(--glass-border)] text-xs font-mono text-[var(--text-muted)]">
            dummy
          </div>
          {merged.map((v, idx) => (
            <React.Fragment key={idx}>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-12 h-12 rounded-xl glass-object border-emerald-400/75 bg-emerald-400/12 flex items-center justify-center font-mono text-lg font-semibold text-[var(--accent-emerald)]"
              >
                {v}
              </motion.div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RotateMatrixScene({
  state,
  zoom = 1,
}: {
  state: MatrixRotateStepState;
  zoom?: number;
}) {
  const { phase, matrix, swapCells, operationText } = state;

  return (
    <div
      className="w-full flex flex-col items-center gap-5 py-4 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="glass-object px-5 py-2.5 rounded-2xl text-sm font-mono text-[var(--accent-cyan)]">
        {operationText}
      </div>

      <div className="glass-panel rounded-3xl p-5 inline-block">
        <div className="flex flex-col gap-2.5">
          {matrix.map((row, r) => (
            <div key={r} className="flex items-center gap-2.5">
              {row.map((val, c) => {
                const key = `${r}-${c}`;
                const isSwapped =
                  swapCells !== null &&
                  (swapCells[0] === key || swapCells[1] === key);
                return (
                  <motion.div
                    key={`${val}-${key}`}
                    layout
                    animate={{ scale: isSwapped ? 1.08 : 1 }}
                    className={cn(
                      "w-16 h-16 sm:w-18 sm:h-18 rounded-2xl glass-object flex flex-col items-center justify-center font-mono font-semibold",
                      phase === "done" && "border-emerald-400/75 text-[var(--accent-emerald)]",
                      isSwapped && phase !== "done" && "border-amber-400/80 ring-1 ring-amber-400/40 text-[var(--accent-amber)]"
                    )}
                  >
                    <span className="text-2xl">{val}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      ({r},{c})
                    </span>
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
