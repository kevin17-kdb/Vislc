"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock3,
  Code2,
  ExternalLink,
  Eye,
  Lightbulb,
  Play,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LeetCodeProblem } from "@/lib/leetcode/types";
import {Execution, recordedIds} from "@/components/study/Execution";
import {Walkthrough} from "@/components/study/Walkthrough";
import {presets} from "@/lib/leetcode/steps";
import { library } from "@/lib/leetcode/library";
import { buildProblemTrace } from "@/lib/leetcode/problemTraceDispatch";
import {
  TWO_SUM_PRESETS,
  type TwoSumStepState,
} from "@/lib/algorithms/twoSumReference";
import type { WaterElevationStepState } from "@/lib/algorithms/waterProblems";
import type {
  IntervalTimelineStepState,
  StockChartStepState,
} from "@/lib/algorithms/stockAndIntervals";
import type {
  CharWindowStepState,
  StackBracketStepState,
} from "@/lib/algorithms/stackAndSubstring";
import type { GridSimulationStepState } from "@/lib/algorithms/gridSimulations";
import type {
  HistogramStepState,
  LruCacheStepState,
} from "@/lib/algorithms/batch3AdvancedScenes";
import type {
  MatrixRotateStepState,
  MergeListsStepState,
} from "@/lib/algorithms/batch3LinkedAndMatrix";
import type {
  CommonPrefixStepState,
  MinStackStepState,
  PalindromeExpandStepState,
  ReverseIntegerStepState,
  SpiralMatrixStepState,
} from "@/lib/algorithms/batch4TracesA";
import { PATTERN_CATALOG } from "@/lib/patterns/catalog";
import {
  useExplorerStore,
  type ProblemProgressStatus,
} from "@/store/explorerStore";
import { useVizStore } from "@/store/vizStore";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { LinkedStructureRenderer } from "@/components/renderers/LinkedStructureRenderer";
import { MatrixGridRenderer } from "@/components/renderers/MatrixGridRenderer";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { TwoSumScene } from "@/components/renderers/TwoSumScene";
import { WaterElevationScene } from "@/components/renderers/WaterElevationScene";
import {
  IntervalTimelineScene,
  StockChartScene,
} from "@/components/renderers/StockAndIntervalScene";
import {
  LongestSubstringScene,
  StackMatcherScene,
} from "@/components/renderers/StackMatcherScene";
import { GridFloodScene } from "@/components/renderers/GridFloodScene";
import {
  HistogramScene,
  LruCacheScene,
} from "@/components/renderers/HistogramAndCacheScene";
import {
  MergeSortedListsScene,
  RotateMatrixScene,
} from "@/components/renderers/MergeListsAndMatrixScene";
import {
  CommonPrefixScene,
  MinStackScene,
  PalindromeExpandScene,
  ReverseIntegerScene,
  SpiralMatrixScene,
} from "@/components/renderers/Batch4VisualScenes";
import { VizWorkspace } from "@/components/viz/VizWorkspace";
import type { VisualStep } from "@/lib/viz/types";

type LangTab = "typescript" | "python" | "java" | "cpp" | "csharp" | "sql";
type SecondaryDrawerTab = "examples" | "solutions" | "hints" | "notes";

function stripTypeAnnotationsForBrowser(tsCode: string): string {
  return tsCode
    .replace(/:\s*(number\[\]\[\]|number\[\]|string\[\]|boolean|number|string|void)/g, "")
    .replace(/Map<[^>]+>/g, "Map")
    .replace(/Set<[^>]+>/g, "Set")
    .replace(/Record<[^>]+>/g, "Object")
    .replace(/private\s+/g, "")
    .replace(/as\s+\w+/g, "")
    .replace(/!/g, "");
}

export function ProblemWorkspace({ problem }: { problem: LeetCodeProblem }) {
  const {
    statusBySlug,
    notesBySlug,
    bookmarks,
    setProblemStatus,
    setProblemNote,
    toggleBookmark,
  } = useExplorerStore();
  const { recordRecentLesson, nextStep } = useVizStore();

  const [inputVal, setInputVal] = useState(problem.defaultInput);
  const [paramVal, setParamVal] = useState(problem.defaultParam ?? "");
  const [customGrid, setCustomGrid] = useState<number[][] | undefined>(() =>
    problem.slug === "number-of-islands"
      ? [
          [1, 1, 0, 0, 0],
          [1, 1, 0, 1, 0],
          [0, 0, 0, 1, 1],
          [0, 1, 0, 0, 0],
        ]
      : problem.slug === "rotting-oranges"
        ? [
            [2, 1, 1],
            [1, 1, 0],
            [0, 1, 1],
          ]
        : undefined
  );
  const [revealedHints, setRevealedHints] = useState(0);
  const [drawerTab, setDrawerTab] = useState<SecondaryDrawerTab>("examples");
  const [lang, setLang] = useState<LangTab>(
    problem.category === "SQL" ? "sql" : "typescript"
  );

  const [sandboxCode, setSandboxCode] = useState(
    problem.category === "SQL"
      ? "// SQL queries execute in SQL Visual Lab (PGlite).\nreturn 'Open SQL Lab to execute live PostgreSQL queries';"
      : `${stripTypeAnnotationsForBrowser(problem.solutions.typescript)}\n\n// Return result for quick test:\nreturn typeof twoSum === 'function' ? twoSum([2, 7, 11, 15], 9) : 'Function loaded — call it below to test!';`
  );
  const [runOutput, setRunOutput] = useState<string | null>(null);

  useEffect(() => {
    recordRecentLesson({
      slug: problem.slug,
      title: `#${problem.id}. ${problem.title}`,
      href: `/explorer/${problem.slug}`,
      stepIndex: 0,
    });
  }, [problem.slug, problem.id, problem.title, recordRecentLesson]);

  const status = statusBySlug[problem.slug] ?? "todo";
  const note = notesBySlug[problem.slug] ?? "";
  const bookmarked = Boolean(bookmarks[problem.slug]);

  const patternTitle =
    PATTERN_CATALOG.find((p) => p.slug === problem.patternSlug)?.title ??
    problem.patternSlug;

  const dispatched = useMemo(
    () => buildProblemTrace(problem, inputVal, paramVal, customGrid),
    [problem, inputVal, paramVal, customGrid]
  );

  const handleWaterHeightDelta = (idx: number, delta: number) => {
    const nums = inputVal
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    if (idx < 0 || idx >= nums.length) return;
    nums[idx] = Math.max(0, Math.min(12, nums[idx] + delta));
    setInputVal(nums.join(", "));
  };

  const handleToggleGridCell = (r: number, c: number) => {
    setCustomGrid((prev) => {
      if (!prev) return prev;
      const next = prev.map((row) => [...row]);
      if (problem.slug === "number-of-islands") {
        next[r][c] = next[r][c] === 1 ? 0 : 1;
      } else if (problem.slug === "rotting-oranges") {
        next[r][c] = (next[r][c] + 1) % 3;
      }
      return next;
    });
  };

  const runInBrowser = () => {
    try {
      const t0 = performance.now();
      const fn = new Function(sandboxCode);
      const result = fn();
      const ms = (performance.now() - t0).toFixed(2);
      setRunOutput(
        `Result (${ms} ms): ${
          result === undefined ? "undefined" : JSON.stringify(result)
        }`
      );
    } catch (err) {
      setRunOutput(
        `Runtime Error: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  };

  const langTabs: { id: LangTab; label: string }[] = [
    ...(problem.solutions.sql ? [{ id: "sql" as const, label: "SQL" }] : []),
    { id: "typescript", label: "TypeScript" },
    { id: "python", label: "Python" },
    { id: "java", label: "Java" },
    { id: "cpp", label: "C++" },
    { id: "csharp", label: "C#" },
  ];

  const hasPlaceholderStub = (problem.solutions[lang] ?? "").includes(
    "// Apply "
  );

  const currentCatalogIdx = useMemo(
    () => library.findIndex((p) => p.slug === problem.slug),
    [problem.slug]
  );
  const prevProblem =
    currentCatalogIdx > 0 ? library[currentCatalogIdx - 1] : null;
  const nextProblem =
    currentCatalogIdx >= 0 && currentCatalogIdx < library.length - 1
      ? library[currentCatalogIdx + 1]
      : null;

  return (
    <div className="space-y-6 pb-10">
      {!recordedIds.has(problem.id) && !dispatched.isDedicatedTrace && currentCatalogIdx >= 0 && !library[currentCatalogIdx].paid && !presets[problem.id] && (
        <div className="vl"><Walkthrough key={problem.slug} entry={library[currentCatalogIdx]}/></div>
      )}
      {/* Compact Metadata & Status Bar + Prev/Next Sequential Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/explorer"
            className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Problems
          </Link>
          {prevProblem && (
            <Link
              href={`/explorer/${prevProblem.slug}`}
              className="text-xs px-2 py-0.5 rounded-full glass-chip text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
              title={`Previous: #${prevProblem.id} ${prevProblem.title}`}
            >
              ← #{prevProblem.id}
            </Link>
          )}
          {nextProblem && (
            <Link
              href={`/explorer/${nextProblem.slug}`}
              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full glass-chip text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
              title={`Next: #${nextProblem.id} ${nextProblem.title}`}
            >
              #{nextProblem.id} <ArrowRight className="w-3 h-3" />
            </Link>
          )}
          <span className="text-[var(--glass-border)]">/</span>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            #{problem.id}
          </span>
          <span
            className={cn(
              "text-xs font-medium",
              problem.difficulty === "Easy" && "text-[var(--accent-emerald)]",
              problem.difficulty === "Medium" && "text-[var(--accent-amber)]",
              problem.difficulty === "Hard" && "text-[var(--accent-rose)]"
            )}
          >
            {problem.difficulty}
          </span>
          <Link
            href={`/patterns/${problem.patternSlug}`}
            className="text-xs text-[var(--accent-violet)] hover:underline"
          >
            {patternTitle}
          </Link>
          <span className="text-xs text-[var(--text-muted)]">
            ·{" "}
            {dispatched.isDedicatedTrace
              ? "Dedicated Visualizer"
              : "Pattern-Mapped Preview"}
          </span>
          <a
            href={problem.officialUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
          >
            LeetCode <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleBookmark(problem.slug)}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              bookmarked
                ? "text-[var(--accent-violet)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
            aria-label="Toggle bookmark"
          >
            <Bookmark className={cn("w-4 h-4", bookmarked && "fill-current")} />
          </button>

          <div className="flex items-center p-0.5 rounded-full glass-chip">
            {(
              [
                ["todo", "Todo", Clock3],
                ["revisit", "Revisit", Clock3],
                ["solved", "Solved", CheckCircle2],
              ] as [ProblemProgressStatus, string, typeof CheckCircle2][]
            ).map(([st, label, Icon]) => (
              <button
                key={st}
                type="button"
                onClick={() => setProblemStatus(problem.slug, st)}
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
                  status === st && st === "solved"
                    ? "bg-emerald-400/20 text-[var(--accent-emerald)]"
                    : status === st && st === "revisit"
                      ? "bg-amber-400/20 text-[var(--accent-amber)]"
                      : status === st
                        ? "bg-sky-400/20 text-[var(--accent-cyan)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {currentCatalogIdx >= 0 && recordedIds.has(problem.id) && (
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold">{problem.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{problem.summary}</p>
          <Execution key={problem.id} id={problem.id}/>
          <h2 className="text-lg font-medium">{dispatched.isDedicatedTrace ? "Interactive lab" : "Related pattern practice"}</h2>
        </div>
      )}
      {/* Visual-First Studio Workspace */}
      <VizWorkspace
        title={`${problem.id}. ${problem.title}`}
        subtitle={problem.summary}
        keyTakeaway={problem.intuition}
        primaryTrace={dispatched.primary}
        comparisonTrace={dispatched.comparison}
        comparisonLabel={dispatched.comparisonLabel}
        renderCanvas={(step, zoom) => {
          if (dispatched.customKind === "two-sum") {
            return (
              <TwoSumScene
                state={(step as VisualStep<TwoSumStepState>).state}
                zoom={zoom}
                onStartAuto={nextStep}
              />
            );
          }
          if (dispatched.customKind === "water-elevation") {
            return (
              <WaterElevationScene
                state={(step as VisualStep<WaterElevationStepState>).state}
                zoom={zoom}
                onUpdateHeight={handleWaterHeightDelta}
              />
            );
          }
          if (dispatched.customKind === "stock-chart") {
            return (
              <StockChartScene
                state={(step as VisualStep<StockChartStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "interval-timeline") {
            return (
              <IntervalTimelineScene
                state={(step as VisualStep<IntervalTimelineStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "valid-parentheses") {
            return (
              <StackMatcherScene
                state={(step as VisualStep<StackBracketStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "longest-substring") {
            return (
              <LongestSubstringScene
                state={(step as VisualStep<CharWindowStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "grid-flood") {
            return (
              <GridFloodScene
                state={(step as VisualStep<GridSimulationStepState>).state}
                zoom={zoom}
                onToggleCell={handleToggleGridCell}
              />
            );
          }
          if (dispatched.customKind === "histogram") {
            return (
              <HistogramScene
                state={(step as VisualStep<HistogramStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "lru-cache") {
            return (
              <LruCacheScene
                state={(step as VisualStep<LruCacheStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "merge-lists") {
            return (
              <MergeSortedListsScene
                state={(step as VisualStep<MergeListsStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "rotate-matrix") {
            return (
              <RotateMatrixScene
                state={(step as VisualStep<MatrixRotateStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "palindrome-expand") {
            return (
              <PalindromeExpandScene
                state={(step as VisualStep<PalindromeExpandStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "reverse-integer") {
            return (
              <ReverseIntegerScene
                state={(step as VisualStep<ReverseIntegerStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "common-prefix") {
            return (
              <CommonPrefixScene
                state={(step as VisualStep<CommonPrefixStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "spiral-matrix") {
            return (
              <SpiralMatrixScene
                state={(step as VisualStep<SpiralMatrixStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.customKind === "min-stack") {
            return (
              <MinStackScene
                state={(step as VisualStep<MinStackStepState>).state}
                zoom={zoom}
              />
            );
          }
          if (dispatched.renderer === "matrix-grid") {
            return (
              <MatrixGridRenderer
                state={step.state}
                highlights={step.highlights}
                zoom={zoom}
              />
            );
          }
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>{problem.inputLabel}</span>
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="px-3 py-1.5 rounded-xl glass-surface-inset text-xs font-mono text-[var(--text-primary)] w-52 focus:outline-none focus:border-sky-400/50"
                />
              </label>
              {problem.paramLabel && (
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>{problem.paramLabel}</span>
                  <input
                    type="text"
                    value={paramVal}
                    onChange={(e) => setParamVal(e.target.value)}
                    className="px-3 py-1.5 rounded-xl glass-surface-inset text-xs font-mono text-[var(--text-primary)] w-24 focus:outline-none focus:border-sky-400/50"
                  />
                </label>
              )}
            </div>

            {problem.slug === "two-sum" && (
              <div className="flex flex-wrap items-center gap-1.5">
                {TWO_SUM_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setInputVal(preset.nums.join(", "));
                      setParamVal(String(preset.target));
                    }}
                    title={preset.note}
                    className="px-2.5 py-1 rounded-full glass-chip text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        }
      />

      {/* Secondary Tabbed Drawer */}
      <section className="glass-panel rounded-3xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[var(--glass-border)] flex flex-wrap items-center gap-2">
          {(
            [
              ["examples", "Examples & Constraints"],
              ["solutions", "Solutions & JS Sandbox"],
              ["hints", `Hints (${revealedHints}/${problem.hints.length}) & Traps`],
              ["notes", "Personal Notes"],
            ] as [SecondaryDrawerTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setDrawerTab(id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                drawerTab === id
                  ? "bg-sky-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {drawerTab === "examples" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Walkthrough Examples
                </h2>
                {problem.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl glass-surface-inset p-4 space-y-1.5 text-sm"
                  >
                    <div className="font-mono text-xs text-[var(--text-secondary)]">
                      Input: <span className="text-[var(--text-primary)]">{ex.input}</span>
                    </div>
                    <div className="font-mono text-xs text-[var(--text-secondary)]">
                      Output:{" "}
                      <span className="text-[var(--accent-emerald)]">{ex.output}</span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] pt-1">
                      {ex.explanation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Constraints & Prerequisites
                </h2>
                <div className="flex flex-wrap gap-2">
                  {problem.constraints.map((c) => (
                    <span
                      key={c}
                      className="px-3 py-1 rounded-xl glass-surface-inset text-xs font-mono text-[var(--text-secondary)]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {drawerTab === "solutions" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {langTabs.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setLang(t.id)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-mono transition-colors",
                        lang === t.id
                          ? "bg-sky-400/20 text-[var(--accent-cyan)] font-semibold"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--accent-emerald)]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {hasPlaceholderStub
                    ? "Outline stub (expand next batch)"
                    : lang === "typescript"
                      ? "Tested in suite"
                      : "Reference solution"}
                </span>
              </div>

              <pre className="rounded-2xl glass-surface-inset p-4 text-sm font-mono text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                <code>{problem.solutions[lang] ?? "// See TypeScript tab"}</code>
              </pre>

              <div className="space-y-2 pt-2 border-t border-[var(--glass-border)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                    <Code2 className="w-4 h-4 text-[var(--accent-cyan)]" />
                    Test Your Own Input in Browser JS
                  </div>
                  <button
                    type="button"
                    onClick={runInBrowser}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-xs font-semibold text-[var(--accent-emerald)] hover:bg-emerald-400/30"
                  >
                    <Play className="w-3.5 h-3.5" /> Run JS
                  </button>
                </div>

                <textarea
                  rows={6}
                  value={sandboxCode}
                  onChange={(e) => setSandboxCode(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-2xl glass-surface-inset p-3.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-sky-400/50"
                />

                {runOutput && (
                  <div className="rounded-xl glass-surface-inset px-3.5 py-2 text-xs font-mono text-[var(--accent-cyan)]">
                    {runOutput}
                  </div>
                )}
              </div>
            </div>
          )}

          {drawerTab === "hints" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-violet)]">
                    <Lightbulb className="w-4 h-4" /> Step-by-Step Hints
                  </span>
                  {revealedHints < problem.hints.length && (
                    <button
                      type="button"
                      onClick={() => setRevealedHints((n) => n + 1)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full glass-chip text-xs text-[var(--accent-cyan)]"
                    >
                      <Eye className="w-3.5 h-3.5" /> Reveal Hint {revealedHints + 1}
                    </button>
                  )}
                </div>
                {revealedHints === 0 ? (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Try stepping through the visual canvas first before revealing hints.
                  </p>
                ) : (
                  <ol className="space-y-2 list-decimal pl-5 text-sm text-[var(--text-secondary)]">
                    {problem.hints.slice(0, revealedHints).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--accent-rose)]">
                  Edge Cases & Common Mistakes
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
                  {problem.edgeCases.map((e) => (
                    <li key={e}>
                      <span className="text-[var(--accent-amber)] font-medium">Edge: </span>
                      {e}
                    </li>
                  ))}
                  {problem.commonMistakes.map((m) => (
                    <li key={m}>
                      <span className="text-[var(--accent-rose)] font-medium">Mistake: </span>
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {drawerTab === "notes" && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-primary)] block">
                Your Personal Revision Notes
              </label>
              <textarea
                rows={4}
                value={note}
                onChange={(e) => setProblemNote(problem.slug, e.target.value)}
                placeholder="Write down the intuition, key invariant, or mistake to remember next time..."
                className="w-full rounded-2xl glass-surface-inset p-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-sky-400/50"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
