"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useVizStore } from "@/store/vizStore";
import { generateTwoSumReferenceTrace } from "@/lib/algorithms/twoSumReference";
import {
  generateContainerWaterTrace,
  generateTrappingRainWaterTrace,
} from "@/lib/algorithms/waterProblems";
import {
  generateMergeIntervalsTimelineTrace,
  generateStockProfitTrace,
} from "@/lib/algorithms/stockAndIntervals";
import { generateValidParenthesesTrace } from "@/lib/algorithms/stackAndSubstring";
import { generateReverseLinkedListTrace } from "@/lib/algorithms/patterns/arrayPatterns";
import { generateBinarySearchTrace } from "@/lib/algorithms/binarySearch";
import { TwoSumScene } from "@/components/renderers/TwoSumScene";
import { WaterElevationScene } from "@/components/renderers/WaterElevationScene";
import {
  IntervalTimelineScene,
  StockChartScene,
} from "@/components/renderers/StockAndIntervalScene";
import { StackMatcherScene } from "@/components/renderers/StackMatcherScene";
import { LinkedStructureRenderer } from "@/components/renderers/LinkedStructureRenderer";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";

type DemoId =
  | "two-sum"
  | "rain-trap"
  | "container-water"
  | "valid-parens"
  | "merge-intervals"
  | "stock-profit"
  | "reverse-list"
  | "binary-search";

const DEMOS: {
  id: DemoId;
  tag: string;
  question: string;
  lessonHref: string;
}[] = [
  {
    id: "two-sum",
    tag: "1. Two Sum",
    question: "Can you find two numbers that make 9?",
    lessonHref: "/explorer/two-sum",
  },
  {
    id: "rain-trap",
    tag: "42. Rain Water",
    question: "How much rainwater gets trapped between walls?",
    lessonHref: "/explorer/trapping-rain-water",
  },
  {
    id: "container-water",
    tag: "11. Container Water",
    question: "Which two walls trap the most water?",
    lessonHref: "/explorer/container-with-most-water",
  },
  {
    id: "valid-parens",
    tag: "20. Valid Brackets",
    question: "Why does a Stack match brackets in exact order?",
    lessonHref: "/explorer/valid-parentheses",
  },
  {
    id: "merge-intervals",
    tag: "56. Merge Intervals",
    question: "Watch overlapping timeline bars fuse together",
    lessonHref: "/explorer/merge-intervals",
  },
  {
    id: "stock-profit",
    tag: "121. Stock Profit",
    question: "Where should you buy and sell for max profit?",
    lessonHref: "/explorer/best-time-to-buy-and-sell-stock",
  },
  {
    id: "reverse-list",
    tag: "206. Reverse List",
    question: "Watch linked list arrows flip backward in place",
    lessonHref: "/explorer/reverse-linked-list",
  },
  {
    id: "binary-search",
    tag: "704. Binary Search",
    question: "Can you find 37 without checking every number?",
    lessonHref: "/explorer/binary-search",
  },
];

const QUICK_LC_ROUTES: Record<string, string> = {
  "1": "/explorer/two-sum",
  "3": "/explorer/longest-substring-without-repeating-characters",
  "11": "/explorer/container-with-most-water",
  "15": "/explorer/3sum",
  "20": "/explorer/valid-parentheses",
  "42": "/explorer/trapping-rain-water",
  "53": "/explorer/maximum-subarray",
  "56": "/explorer/merge-intervals",
  "70": "/explorer/climbing-stairs",
  "121": "/explorer/best-time-to-buy-and-sell-stock",
  "200": "/explorer/number-of-islands",
  "206": "/explorer/reverse-linked-list",
  "226": "/explorer/invert-binary-tree",
  "322": "/explorer/coin-change",
  "704": "/explorer/binary-search",
  "994": "/explorer/rotting-oranges",
};

export function HomeStudioClient() {
  const router = useRouter();
  const { recentLesson } = useVizStore();
  const [demo, setDemo] = useState<DemoId>("two-sum");
  const [searchVal, setSearchVal] = useState("");
  const [stepIdx, setStepIdx] = useState(0);

  const twoSumTrace = useMemo(
    () => generateTwoSumReferenceTrace([2, 7, 11, 15], 9),
    []
  );
  const rainTrace = useMemo(
    () => generateTrappingRainWaterTrace([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]),
    []
  );
  const containerTrace = useMemo(
    () => generateContainerWaterTrace([1, 8, 6, 2, 5, 4, 8, 3, 7]),
    []
  );
  const parensTrace = useMemo(
    () => generateValidParenthesesTrace("([{}])"),
    []
  );
  const intervalsTrace = useMemo(
    () => generateMergeIntervalsTimelineTrace("8-10, 1-3, 2-6, 15-18"),
    []
  );
  const stockTrace = useMemo(
    () => generateStockProfitTrace([7, 1, 5, 3, 6, 4]),
    []
  );
  const reverseListTrace = useMemo(
    () => generateReverseLinkedListTrace(["1", "2", "3", "4"]),
    []
  );
  const bsTrace = useMemo(
    () => generateBinarySearchTrace([-1, 3, 12, 19, 27, 37, 54, 72], 37),
    []
  );

  const activeMeta = DEMOS.find((d) => d.id === demo) ?? DEMOS[0];

  const activeTrace =
    demo === "two-sum"
      ? twoSumTrace
      : demo === "rain-trap"
        ? rainTrace
        : demo === "container-water"
          ? containerTrace
          : demo === "valid-parens"
            ? parensTrace
            : demo === "merge-intervals"
              ? intervalsTrace
              : demo === "stock-profit"
                ? stockTrace
                : demo === "reverse-list"
                  ? reverseListTrace
                  : bsTrace;

  const clampedStep = Math.min(stepIdx, activeTrace.steps.length - 1);
  const activeStep = activeTrace.steps[clampedStep];

  const handleSmartSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchVal.trim();
    if (!q) return;
    const lcNum = q.match(/^(?:lc\s*#?|#)?(\d+)$/i)?.[1];
    if (lcNum && QUICK_LC_ROUTES[lcNum]) {
      router.push(QUICK_LC_ROUTES[lcNum]);
      return;
    }
    if (/sql|join/i.test(q)) {
      router.push("/sql");
      return;
    }
    router.push(`/explorer?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Top Bar: Continue Learning (when available) + Smart Query Jump */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {recentLesson ? (
          <Link
            href={recentLesson.href}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <span>Continue:</span>
            <strong className="text-[var(--text-primary)] font-medium">
              {recentLesson.title}
            </strong>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
          </Link>
        ) : (
          <span className="text-sm text-[var(--text-muted)]">
            Interactive LeetCode &amp; Computer Science Visual Laboratory
          </span>
        )}

        <form onSubmit={handleSmartSearch} className="w-full md:w-80">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-full glass-chip">
            <Search className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder='Try "LC 42", "reverse linked list", "SQL"...'
              className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>
        </form>
      </div>

      {/* Main Interactive Experiment */}
      <section className="space-y-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-[38px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
            {activeMeta.question}
          </h1>
          <p className="text-[16px] text-[var(--text-secondary)]">
            Interact with the objects first, then step forward to see the algorithm think — source code stays hidden until you ask for it.
          </p>
        </div>

        {/* Interactive Problem Switcher Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {DEMOS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDemo(item.id);
                setStepIdx(0);
              }}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                demo === item.id
                  ? "bg-sky-400/20 border border-sky-400/45 text-[var(--accent-cyan)]"
                  : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {item.tag}
            </button>
          ))}
        </div>

        {/* Continuous Stage */}
        <div className="glass-panel-strong rounded-3xl overflow-hidden flex flex-col">
          <div className="min-h-[340px] sm:min-h-[390px] flex items-center justify-center px-4 sm:px-8 py-6 bg-[radial-gradient(ellipse_at_50%_0%,rgba(56,189,248,0.05),transparent_68%)]">
            {demo === "two-sum" && (
              <TwoSumScene
                state={twoSumTrace.steps[Math.min(stepIdx, twoSumTrace.steps.length - 1)].state}
                onStartAuto={() => setStepIdx(1)}
              />
            )}
            {demo === "rain-trap" && (
              <WaterElevationScene
                state={rainTrace.steps[Math.min(stepIdx, rainTrace.steps.length - 1)].state}
              />
            )}
            {demo === "container-water" && (
              <WaterElevationScene
                state={
                  containerTrace.steps[Math.min(stepIdx, containerTrace.steps.length - 1)].state
                }
              />
            )}
            {demo === "valid-parens" && (
              <StackMatcherScene
                state={parensTrace.steps[Math.min(stepIdx, parensTrace.steps.length - 1)].state}
              />
            )}
            {demo === "merge-intervals" && (
              <IntervalTimelineScene
                state={
                  intervalsTrace.steps[Math.min(stepIdx, intervalsTrace.steps.length - 1)].state
                }
              />
            )}
            {demo === "stock-profit" && (
              <StockChartScene
                state={stockTrace.steps[Math.min(stepIdx, stockTrace.steps.length - 1)].state}
              />
            )}
            {demo === "reverse-list" && (
              <LinkedStructureRenderer
                state={
                  reverseListTrace.steps[Math.min(stepIdx, reverseListTrace.steps.length - 1)]
                    .state
                }
                highlights={
                  reverseListTrace.steps[Math.min(stepIdx, reverseListTrace.steps.length - 1)]
                    .highlights
                }
              />
            )}
            {demo === "binary-search" && (
              <ArrayPointerRenderer
                state={bsTrace.steps[Math.min(stepIdx, bsTrace.steps.length - 1)].state}
                highlights={
                  bsTrace.steps[Math.min(stepIdx, bsTrace.steps.length - 1)].highlights
                }
              />
            )}
          </div>

          {/* Bottom Beginner Explanation & Controls */}
          <div className="border-t border-[var(--glass-border)] px-5 sm:px-7 py-4 bg-black/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="text-xs font-medium text-[var(--accent-cyan)]">
                Step {clampedStep + 1} of {activeTrace.steps.length} · {activeStep.title}
              </div>
              <p className="text-[16px] sm:text-[17px] text-[var(--text-primary)] leading-relaxed">
                {"beginnerText" in activeStep && activeStep.beginnerText
                  ? activeStep.beginnerText
                  : activeStep.explanation}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setStepIdx(0)}
                aria-label="Restart"
                className="p-2 rounded-xl glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                disabled={clampedStep <= 0}
                className="flex items-center gap-1 px-3 py-2 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={() =>
                  setStepIdx((s) => (s + 1 >= activeTrace.steps.length ? 0 : s + 1))
                }
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-400/20 border border-sky-400/40 text-xs font-semibold text-[var(--accent-cyan)] hover:bg-sky-400/30 transition-colors"
              >
                {clampedStep >= activeTrace.steps.length - 1 ? "Replay" : "Next step"}{" "}
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link
                href={activeMeta.lessonHref}
                className="ml-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] inline-flex items-center gap-1"
              >
                Open lab <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Learning Tracks */}
      <section className="divide-y divide-[var(--glass-border)] border-y border-[var(--glass-border)]">
        <Link
          href="/explorer"
          className="group flex items-center justify-between py-4 px-2 hover:bg-white/[0.02] transition-colors"
        >
          <div>
            <div className="text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)]">
              Problems Library — 183 Indexed Problems &amp; Dedicated Labs
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Filter by Dedicated Visualizer, Difficulty, Pattern, SQL, or import custom JSON feeds.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] shrink-0" />
        </Link>
        <Link
          href="/patterns"
          className="group flex items-center justify-between py-4 px-2 hover:bg-white/[0.02] transition-colors"
        >
          <div>
            <div className="text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)]">
              Patterns Academy &amp; Recognition Trainer
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Master Sliding Window, Two Pointers, Monotonic Stack, Graphs &amp; Dynamic Programming visually.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] shrink-0" />
        </Link>
        <Link
          href="/learn"
          className="group flex items-center justify-between py-4 px-2 hover:bg-white/[0.02] transition-colors"
        >
          <div>
            <div className="text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)]">
              CS &amp; Systems Labs — OOP Objects, SQL PostgreSQL, OS, Kafka, Kubernetes &amp; AI
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Interactive Car instances, real in-browser PostgreSQL, CPU schedulers &amp; Self-Attention.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] shrink-0" />
        </Link>
      </section>
    </div>
  );
}
