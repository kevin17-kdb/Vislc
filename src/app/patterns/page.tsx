"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BrainCircuit, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { PATTERN_CATALOG, type PatternGroup } from "@/lib/patterns/catalog";
import { PatternDecisionTree } from "@/components/patterns/PatternDecisionTree";

const GROUPS: ("All" | PatternGroup)[] = [
  "All",
  "Arrays & Pointers",
  "Searching & Intervals",
  "Stacks, Heaps & Queues",
  "Trees & Graphs",
  "Recursion, DP & Strings",
];

export default function PatternsPage() {
  const [group, setGroup] = useState<"All" | PatternGroup>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PATTERN_CATALOG.filter((p) => {
      const matchGroup = group === "All" || p.group === group;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.whatItIs.toLowerCase().includes(q) ||
        p.recognitionSignals.some((s) => s.toLowerCase().includes(q));
      return matchGroup && matchQuery;
    });
  }, [group, query]);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Open Editorial Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--glass-border)] pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            DSA Patterns Academy
          </h1>
          <p className="text-[16px] text-[var(--text-secondary)]">
            21 reusable thinking tools — learn why each pattern eliminates repeated work before memorizing templates.
          </p>
        </div>

        <Link
          href="/patterns/trainer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-400/20 border border-violet-400/45 text-[var(--accent-violet)] hover:bg-violet-400/30 text-sm font-medium shrink-0 self-start"
        >
          <BrainCircuit className="w-4 h-4" />
          Blind Pattern Trainer
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      <PatternDecisionTree />

      {/* Calm Search & Group Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-full glass-chip">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                group === g
                  ? "bg-sky-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-full glass-chip w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter patterns or cues..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        </div>
      </div>

      {/* Continuous Hairline Pattern Directory (Zero Boxy Card Grids) */}
      <div className="divide-y divide-[var(--glass-border)] border-y border-[var(--glass-border)]">
        {filtered.map((pat) => (
          <Link
            key={pat.slug}
            href={`/patterns/${pat.slug}`}
            className="group flex flex-col md:flex-row md:items-center justify-between gap-3 py-4 px-2 hover:bg-white/[0.025] transition-colors"
          >
            <div className="space-y-1 min-w-0 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-lg font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {pat.title}
                </span>
                <span className="text-xs text-[var(--accent-violet)]">
                  {pat.group}
                </span>
                <span className="text-xs font-mono text-[var(--accent-emerald)]">
                  {pat.complexity.time}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {pat.whatItIs}
              </p>
              <div className="text-xs text-[var(--text-muted)]">
                Cue: {pat.recognitionSignals.slice(0, 3).join(" · ")}
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-cyan)] shrink-0">
              <span>Explore visualizer</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
