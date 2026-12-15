"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PATTERN_CATALOG, TRAINER_CHALLENGES } from "@/lib/patterns/catalog";

export function PatternTrainerView() {
  const [index, setIndex] = useState(0);
  const [pickedPattern, setPickedPattern] = useState<string>("");
  const [pickedDs, setPickedDs] = useState<string>("");
  const [pickedComplexity, setPickedComplexity] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState({ correct: 0, attempts: 0, streak: 0 });

  const challenge = TRAINER_CHALLENGES[index];
  const patternTitle = (slug: string) =>
    PATTERN_CATALOG.find((p) => p.slug === slug)?.title ?? slug;

  const isAllCorrect =
    pickedPattern === challenge.correctPatternSlug &&
    pickedDs === challenge.correctDataStructure &&
    pickedComplexity === challenge.correctComplexity;

  const handleSubmit = () => {
    if (!pickedPattern || !pickedDs || !pickedComplexity || submitted) return;
    setSubmitted(true);
    setScore((prev) => ({
      correct: prev.correct + (isAllCorrect ? 1 : 0),
      attempts: prev.attempts + 1,
      streak: isAllCorrect ? prev.streak + 1 : 0,
    }));
  };

  const nextChallenge = () => {
    setIndex((i) => (i + 1) % TRAINER_CHALLENGES.length);
    setPickedPattern("");
    setPickedDs("");
    setPickedComplexity("");
    setSubmitted(false);
  };

  const resetAll = () => {
    setIndex(0);
    setPickedPattern("");
    setPickedDs("");
    setPickedComplexity("");
    setSubmitted(false);
    setScore({ correct: 0, attempts: 0, streak: 0 });
  };

  const accuracy =
    score.attempts > 0 ? Math.round((score.correct / score.attempts) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/patterns"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Patterns Academy
        </Link>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-xl glass-chip text-[var(--accent-cyan)]">
            Accuracy: {accuracy}% ({score.correct}/{score.attempts})
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl glass-chip text-[var(--accent-amber)]">
            <Flame className="w-3.5 h-3.5" /> Streak: {score.streak}
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="p-1.5 rounded-xl glass-chip text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            title="Reset session score"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Blind Problem Card */}
      <section className="glass-panel-strong rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-violet)] uppercase tracking-wider">
            <BrainCircuit className="w-4 h-4" />
            Blind Recognition Drill {index + 1} / {TRAINER_CHALLENGES.length}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Pattern Hidden
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            {challenge.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed bg-black/20 border border-[var(--glass-border)] rounded-2xl p-4">
            {challenge.prompt}
          </p>
        </div>

        {/* 3 Diagnostic Questions */}
        <div className="space-y-4">
          {/* 1. Pattern */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              1. Identify the Algorithmic Pattern
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {challenge.patternChoices.map((slug) => {
                const selected = pickedPattern === slug;
                const isRight = slug === challenge.correctPatternSlug;
                return (
                  <button
                    key={slug}
                    type="button"
                    disabled={submitted}
                    onClick={() => setPickedPattern(slug)}
                    className={cn(
                      "px-3.5 py-2.5 rounded-xl text-left text-xs font-medium border transition-colors flex items-center justify-between",
                      !submitted && selected && "bg-cyan-400/20 border-cyan-400/50 text-[var(--accent-cyan)]",
                      !submitted && !selected && "glass-chip text-[var(--text-primary)]",
                      submitted && isRight && "bg-emerald-400/15 border-emerald-400/50 text-[var(--accent-emerald)]",
                      submitted && selected && !isRight && "bg-rose-400/15 border-rose-400/50 text-[var(--accent-rose)]"
                    )}
                  >
                    <span>{patternTitle(slug)}</span>
                    {submitted && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {submitted && selected && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Data Structure */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              2. Choose the Optimal Data Structure
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {challenge.dsChoices.map((ds) => {
                const selected = pickedDs === ds;
                const isRight = ds === challenge.correctDataStructure;
                return (
                  <button
                    key={ds}
                    type="button"
                    disabled={submitted}
                    onClick={() => setPickedDs(ds)}
                    className={cn(
                      "px-3.5 py-2.5 rounded-xl text-left text-xs font-medium border transition-colors flex items-center justify-between",
                      !submitted && selected && "bg-cyan-400/20 border-cyan-400/50 text-[var(--accent-cyan)]",
                      !submitted && !selected && "glass-chip text-[var(--text-primary)]",
                      submitted && isRight && "bg-emerald-400/15 border-emerald-400/50 text-[var(--accent-emerald)]",
                      submitted && selected && !isRight && "bg-rose-400/15 border-rose-400/50 text-[var(--accent-rose)]"
                    )}
                  >
                    <span>{ds}</span>
                    {submitted && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {submitted && selected && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Complexity */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              3. Optimal Time Complexity
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {challenge.complexityChoices.map((cx) => {
                const selected = pickedComplexity === cx;
                const isRight = cx === challenge.correctComplexity;
                return (
                  <button
                    key={cx}
                    type="button"
                    disabled={submitted}
                    onClick={() => setPickedComplexity(cx)}
                    className={cn(
                      "px-3 py-2 rounded-xl text-center text-xs font-mono border transition-colors",
                      !submitted && selected && "bg-cyan-400/20 border-cyan-400/50 text-[var(--accent-cyan)]",
                      !submitted && !selected && "glass-chip text-[var(--text-primary)]",
                      submitted && isRight && "bg-emerald-400/15 border-emerald-400/50 text-[var(--accent-emerald)]",
                      submitted && selected && !isRight && "bg-rose-400/15 border-rose-400/50 text-[var(--accent-rose)]"
                    )}
                  >
                    {cx}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Actions */}
        {!submitted ? (
          <button
            type="button"
            disabled={!pickedPattern || !pickedDs || !pickedComplexity}
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-2xl bg-cyan-400/20 border border-cyan-400/45 text-sm font-semibold text-[var(--accent-cyan)] hover:bg-cyan-400/30 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Check Recognition Diagnosis
          </button>
        ) : (
          <div className="rounded-2xl bg-black/25 border border-[var(--glass-border)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={cn(
                  "text-sm font-semibold flex items-center gap-1.5",
                  isAllCorrect ? "text-[var(--accent-emerald)]" : "text-[var(--accent-amber)]"
                )}
              >
                <Sparkles className="w-4 h-4" />
                {isAllCorrect
                  ? "Spot On! Pattern, Data Structure & Complexity matched."
                  : "Review the Signal Words Below"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {challenge.signalWords.map((sig) => (
                  <span
                    key={sig}
                    className="px-2 py-0.5 rounded-md bg-violet-400/15 border border-violet-400/30 text-[11px] font-mono text-[var(--accent-violet)]"
                  >
                    signal: {sig}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {challenge.explanation}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/patterns/${challenge.correctPatternSlug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl glass-chip text-xs font-medium text-[var(--accent-cyan)] hover:border-cyan-400/45"
              >
                Open {patternTitle(challenge.correctPatternSlug)} Visualizer
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={nextChallenge}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400/15 border border-emerald-400/35 text-xs font-semibold text-[var(--accent-emerald)]"
              >
                Next Drill <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
