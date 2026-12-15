"use client";

import React from "react";
import { HelpCircle, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PredictionPrompt } from "@/lib/viz/types";
import { useVizStore } from "@/store/vizStore";

interface PredictionCardProps {
  stepIndex: number;
  prompt: PredictionPrompt;
}

export function PredictionCard({ stepIndex, prompt }: PredictionCardProps) {
  const { predictionSelections, selectPrediction } = useVizStore();
  const chosen = predictionSelections[stepIndex];
  const answered = chosen !== undefined;
  const isCorrect = chosen === prompt.correctIndex;

  return (
    <div className="glass-panel rounded-2xl p-3.5 border border-violet-400/35 bg-violet-500/10 space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-violet)]">
        <HelpCircle className="w-4 h-4 shrink-0" />
        <span>Predict the Next Step</span>
      </div>
      <p className="text-sm text-[var(--text-primary)] font-medium">
        {prompt.question}
      </p>

      <div className="grid gap-1.5">
        {prompt.options.map((opt, idx) => {
          const selected = chosen === idx;
          const rightOption = idx === prompt.correctIndex;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => selectPrediction(stepIndex, idx)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-xl text-xs font-mono border transition-colors flex items-center justify-between",
                !answered &&
                  "glass-chip text-[var(--text-primary)] hover:border-violet-400/50",
                answered &&
                  rightOption &&
                  "bg-emerald-400/15 border-emerald-400/50 text-[var(--accent-emerald)]",
                answered &&
                  selected &&
                  !rightOption &&
                  "bg-rose-400/15 border-rose-400/50 text-[var(--accent-rose)]",
                answered &&
                  !selected &&
                  !rightOption &&
                  "opacity-50 border-[var(--glass-border)]"
              )}
            >
              <span>{opt}</span>
              {answered && rightOption && <CheckCircle2 className="w-3.5 h-3.5" />}
              {answered && selected && !rightOption && <XCircle className="w-3.5 h-3.5" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <p
          className={cn(
            "text-xs leading-relaxed pt-1",
            isCorrect ? "text-[var(--accent-emerald)]" : "text-[var(--accent-amber)]"
          )}
        >
          {prompt.feedback}
        </p>
      )}
    </div>
  );
}
