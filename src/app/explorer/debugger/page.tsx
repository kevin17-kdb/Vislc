"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bug, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBuggyScenarios } from "@/lib/leetcode/buggyDebugger";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";
import { useVizStore } from "@/store/vizStore";

export default function BuggyDebuggerPage() {
  const scenarios = useMemo(() => getBuggyScenarios(), []);
  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  const { setShowComparison } = useVizStore();

  useEffect(() => {
    setShowComparison(true);
    return () => setShowComparison(false);
  }, [setShowComparison]);

  const scenario =
    scenarios.find((s) => s.id === selectedId) ?? scenarios[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/explorer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to LeetCode Explorer
        </Link>

        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent-rose)]">
          <Bug className="w-4 h-4" />
          Visual Buggy Debugger · Side-by-Side Execution Trace
        </span>
      </div>

      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {scenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedId(s.id)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors",
                selectedId === s.id
                  ? "bg-rose-400/20 border-rose-400/45 text-[var(--accent-rose)]"
                  : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {s.title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-rose-400/10 border border-rose-400/30 p-3 space-y-1">
            <div className="font-semibold text-[var(--accent-rose)] flex items-center gap-1.5">
              <Bug className="w-3.5 h-3.5" /> Why the Bug Happens
            </div>
            <p className="text-[var(--text-secondary)]">{scenario.bugSummary}</p>
          </div>
          <div className="rounded-xl bg-emerald-400/10 border border-emerald-400/30 p-3 space-y-1">
            <div className="font-semibold text-[var(--accent-emerald)] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> How the Fix Solves It
            </div>
            <p className="text-[var(--text-secondary)]">{scenario.fixSummary}</p>
          </div>
        </div>
      </div>

      <VizWorkspace
        title={scenario.title}
        subtitle="Top canvas runs the BUGGY implementation; comparison canvas below runs the FIXED implementation on identical inputs."
        keyTakeaway={scenario.fixSummary}
        primaryTrace={scenario.buggyTrace}
        comparisonTrace={scenario.fixedTrace}
        comparisonLabel="Show Fixed Implementation"
        renderCanvas={(step, zoom) => (
          <ArrayPointerRenderer
            state={step.state}
            highlights={step.highlights}
            zoom={zoom}
          />
        )}
      />
    </div>
  );
}
