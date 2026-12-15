"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Flame,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LEETCODE_PROBLEMS } from "@/lib/leetcode/problems";
import { PATTERN_CATALOG } from "@/lib/patterns/catalog";
import { useRevisionStore, type StudyMinutes } from "@/store/revisionStore";
import type { Sm2Quality } from "@/lib/revision/sm2";

const STUDY_OPTIONS: StudyMinutes[] = [15, 30, 45, 60, 120];

export function RevisionCentreView() {
  const {
    cards,
    dailyGoalMinutes,
    reviewsCompletedToday,
    streakDays,
    clockMs,
    rateCard,
    setDailyGoalMinutes,
    resetDeck,
  } = useRevisionStore();

  const [revealAnswer, setRevealAnswer] = useState(false);

  const sortedCards = useMemo(
    () =>
      Object.values(cards).sort((a, b) => a.dueAt - b.dueAt),
    [cards]
  );

  const dueCards = useMemo(
    () => sortedCards.filter((c) => c.dueAt <= clockMs),
    [sortedCards, clockMs]
  );

  const activeCard = dueCards[0] ?? sortedCards[0];
  const activeProblem = activeCard
    ? LEETCODE_PROBLEMS.find((p) => p.slug === activeCard.slug)
    : undefined;
  const activePatternTitle = activeCard
    ? PATTERN_CATALOG.find((p) => p.slug === activeCard.patternSlug)?.title ??
      activeCard.patternSlug
    : "";

  const targetReviews = Math.max(3, Math.round(dailyGoalMinutes / 5));

  const handleRate = (q: Sm2Quality) => {
    if (!activeCard) return;
    rateCard(activeCard.id, q);
    setRevealAnswer(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Open Header + Session Goal */}
      <header className="pb-5 border-b border-[var(--glass-border)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-medium text-[var(--accent-cyan)]">
              SM-2 Spaced Repetition · Mixed-Pattern Recall
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              My Progress &amp; Revision Queue
            </h1>
            <p className="text-[15px] text-[var(--text-secondary)]">
              Recall the pattern and intuition first before revealing the solution. Cards reschedule right before decay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1.5 rounded-full glass-chip text-[var(--accent-emerald)]">
              Today: {reviewsCompletedToday} / {targetReviews} reviews
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full glass-chip text-[var(--accent-amber)]">
              <Flame className="w-3.5 h-3.5" /> {streakDays}d streak
            </span>
            <button
              type="button"
              onClick={() => {
                resetDeck();
                setRevealAnswer(false);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full glass-chip text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-[var(--text-muted)]">
            Daily study target:
          </span>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-full glass-chip">
            {STUDY_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDailyGoalMinutes(m)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-mono transition-colors",
                  dailyGoalMinutes === m
                    ? "bg-sky-400/20 text-[var(--accent-cyan)] font-semibold"
                    : "text-[var(--text-secondary)]"
                )}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Active SM-2 Flashcard */}
      {activeCard && activeProblem && (
        <section className="glass-panel-strong rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-[var(--accent-violet)] uppercase tracking-wider">
              {dueCards.length > 0
                ? `${dueCards.length} Card(s) Due Now`
                : "All Caught Up · Reviewing Earliest Next Card"}
            </span>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              EF: {activeCard.easeFactor} · Interval: {activeCard.intervalDays}d · Lapses: {activeCard.lapses}
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {activeCard.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] bg-black/25 border border-[var(--glass-border)] rounded-2xl p-4 leading-relaxed">
              {activeProblem.summary}
            </p>
          </div>

          {!revealAnswer ? (
            <button
              type="button"
              onClick={() => setRevealAnswer(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-cyan-400/20 border border-cyan-400/45 text-sm font-semibold text-[var(--accent-cyan)] hover:bg-cyan-400/30"
            >
              <Eye className="w-4 h-4" /> Reveal Pattern, Intuition &amp; Complexity
            </button>
          ) : (
            <div className="space-y-4 rounded-2xl bg-black/25 border border-[var(--glass-border)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent-emerald)]">
                  <Sparkles className="w-4 h-4" /> Pattern: {activePatternTitle}
                </span>
                <span className="text-xs font-mono text-[var(--accent-cyan)]">
                  {activeProblem.complexity.time} Time · {activeProblem.complexity.space} Space
                </span>
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {activeProblem.intuition}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--glass-border)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono text-[var(--text-muted)] mr-1">
                    Rate Recall:
                  </span>
                  {(
                    [
                      [1, "Again (1d)", "border-rose-400/40 bg-rose-400/15 text-[var(--accent-rose)]"],
                      [3, "Hard", "border-amber-400/40 bg-amber-400/15 text-[var(--accent-amber)]"],
                      [4, "Good", "border-cyan-400/40 bg-cyan-400/15 text-[var(--accent-cyan)]"],
                      [5, "Easy", "border-emerald-400/40 bg-emerald-400/15 text-[var(--accent-emerald)]"],
                    ] as [Sm2Quality, string, string][]
                  ).map(([q, label, style]) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleRate(q)}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-mono border transition-opacity hover:opacity-90",
                        style
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <Link
                  href={`/explorer/${activeCard.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-cyan)]"
                >
                  Open Visualizer <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Deck Overview */}
      <section className="glass-panel rounded-2xl p-4 space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
          Scheduled Revision Queue ({sortedCards.length} Cards)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {sortedCards.map((c) => {
            const isDue = c.dueAt <= clockMs;
            return (
              <Link
                key={c.id}
                href={`/explorer/${c.slug}`}
                className="rounded-xl bg-black/20 border border-[var(--glass-border)] p-3 flex items-center justify-between gap-2 hover:border-cyan-400/40"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {c.title}
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)]">
                    reps: {c.repetitions} · interval: {c.intervalDays}d · EF: {c.easeFactor}
                  </div>
                </div>
                {isDue ? (
                  <span className="px-2 py-0.5 rounded-md bg-amber-400/15 text-[10px] font-mono text-[var(--accent-amber)] shrink-0">
                    Due
                  </span>
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
                )}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
