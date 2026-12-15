"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, GitFork, RotateCcw, Sparkles } from "lucide-react";
import { PATTERN_CATALOG, PATTERN_DECISION_TREE } from "@/lib/patterns/catalog";

export function PatternDecisionTree() {
  const [history, setHistory] = useState<string[]>(["root"]);
  const [resolved, setResolved] = useState<{
    patternSlug: string;
    reason: string;
  } | null>(null);

  const currentId = history[history.length - 1];
  const node = PATTERN_DECISION_TREE[currentId];
  const resolvedPattern = resolved
    ? PATTERN_CATALOG.find((p) => p.slug === resolved.patternSlug)
    : undefined;

  const choose = (opt: (typeof node.options)[number]) => {
    if (opt.nextId) {
      setResolved(null);
      setHistory((prev) => [...prev, opt.nextId!]);
    } else if (opt.patternSlug) {
      setResolved({
        patternSlug: opt.patternSlug,
        reason: opt.reason ?? "",
      });
    }
  };

  const reset = () => {
    setHistory(["root"]);
    setResolved(null);
  };

  const back = () => {
    if (resolved) {
      setResolved(null);
      return;
    }
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  return (
    <div className="glass-panel-strong rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-violet-400/20 border border-violet-400/35 flex items-center justify-center text-[var(--accent-violet)]">
            <GitFork className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Interactive Pattern Decision Tree
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Answer 1–2 quick constraint questions to pinpoint the right pattern.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(history.length > 1 || resolved) && (
            <button
              type="button"
              onClick={back}
              className="px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)]"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart
          </button>
        </div>
      </div>

      {resolved && resolvedPattern ? (
        <div className="rounded-2xl bg-emerald-400/10 border border-emerald-400/35 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-emerald)]">
            <Sparkles className="w-4 h-4" />
            Recommended Pattern
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {resolvedPattern.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {resolved.reason}
              </p>
            </div>
            <Link
              href={`/patterns/${resolvedPattern.slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400/20 border border-cyan-400/45 text-xs font-semibold text-[var(--accent-cyan)] hover:bg-cyan-400/30 shrink-0"
            >
              Open Visualizer <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-sm font-medium text-[var(--text-primary)]">
            {node.question}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {node.options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => choose(opt)}
                className="text-left px-3.5 py-2.5 rounded-xl glass-chip hover:border-cyan-400/45 transition-all flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)]"
              >
                <span>{opt.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
