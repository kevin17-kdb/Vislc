"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PatternSpec } from "@/lib/patterns/catalog";
import { buildPatternTrace } from "@/lib/algorithms/patterns/dispatch";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { LinkedStructureRenderer } from "@/components/renderers/LinkedStructureRenderer";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

type PlaybookTab = "signals" | "rules" | "mistakes";

export function PatternLabView({ pattern }: { pattern: PatternSpec }) {
  const [inputVal, setInputVal] = useState(pattern.defaultInputValue);
  const [paramVal, setParamVal] = useState(pattern.defaultParamValue ?? "");
  const [tab, setTab] = useState<PlaybookTab>("signals");

  const dispatched = useMemo(
    () => buildPatternTrace(pattern.slug, inputVal, paramVal),
    [pattern.slug, inputVal, paramVal]
  );

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link
          href="/patterns"
          className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> All Patterns
        </Link>
        <span className="text-xs text-[var(--accent-violet)]">
          {pattern.group} · {pattern.difficulty}
        </span>
      </div>

      <VizWorkspace
        title={pattern.title}
        subtitle={`${pattern.sampleProblem} — ${pattern.whatItIs}`}
        keyTakeaway={pattern.invariant}
        primaryTrace={dispatched.primary}
        comparisonTrace={dispatched.comparison}
        comparisonLabel={dispatched.comparisonLabel}
        renderCanvas={(step, zoom) => {
          if (dispatched.renderer === "linked-structure") {
            return (
              <LinkedStructureRenderer
                state={step.state}
                highlights={step.highlights}
                zoom={zoom}
              />
            );
          }
          if (dispatched.renderer === "tree-graph") {
            return (
              <TreeGraphRenderer
                state={step.state}
                highlights={step.highlights}
                zoom={zoom}
              />
            );
          }
          return (
            <ArrayPointerRenderer
              state={step.state}
              highlights={step.highlights}
              zoom={zoom}
            />
          );
        }}
        controlsSlot={
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>{pattern.defaultInputLabel}</span>
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="px-3 py-1.5 rounded-xl glass-surface-inset text-xs font-mono text-[var(--text-primary)] w-56"
              />
            </label>

            {pattern.defaultParamLabel && (
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>{pattern.defaultParamLabel}</span>
                <input
                  type="text"
                  value={paramVal}
                  onChange={(e) => setParamVal(e.target.value)}
                  className="px-3 py-1.5 rounded-xl glass-surface-inset text-xs font-mono text-[var(--text-primary)] w-24"
                />
              </label>
            )}
          </div>
        }
      />

      {/* Clean Tabbed Pattern Playbook (Replaces 4 stacked boxes) */}
      <section className="glass-panel rounded-3xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[var(--glass-border)] flex flex-wrap items-center gap-2">
          {(
            [
              ["signals", "Why it exists & Signals"],
              ["rules", "When to use vs Avoid"],
              ["mistakes", "Common Mistakes"],
            ] as [PlaybookTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                tab === id
                  ? "bg-sky-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {tab === "signals" && (
            <div className="space-y-3">
              <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
                {pattern.whyItExists}
              </p>
              <div className="flex flex-wrap gap-2">
                {pattern.recognitionSignals.map((sig) => (
                  <span
                    key={sig}
                    className="px-3 py-1 rounded-full glass-chip text-xs text-[var(--accent-cyan)]"
                  >
                    {sig}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tab === "rules" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-2">
                <h2 className="font-semibold text-[var(--accent-emerald)]">
                  When to use
                </h2>
                <ul className="space-y-1.5 text-[var(--text-secondary)] list-disc pl-5">
                  {pattern.whenToUse.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h2 className="font-semibold text-[var(--accent-amber)]">
                  When NOT to use
                </h2>
                <ul className="space-y-1.5 text-[var(--text-secondary)] list-disc pl-5">
                  {pattern.whenNotToUse.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === "mistakes" && (
            <ul className="space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-5">
              {pattern.commonMistakes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
