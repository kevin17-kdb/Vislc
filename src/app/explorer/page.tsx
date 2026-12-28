"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  Bug,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Plus,
  Search,
  Shuffle,
  Trash2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import examples from "@/lib/leetcode/examples.json";
import { RECORDED, DEDICATED_VIZ_SLUGS } from "@/lib/leetcode/dedicated";
import { library } from "@/lib/leetcode/library";
import { useSearchParams } from "next/navigation";
import {
  createImportedProblem,
  parseImportedProblemsJson,
} from "@/lib/leetcode/importer";
import { PATTERN_CATALOG } from "@/lib/patterns/catalog";
import {
  useExplorerStore,
  type ProblemProgressStatus,
} from "@/store/explorerStore";
import type { ProblemCategory, ProblemDifficulty } from "@/lib/leetcode/types";

type CollectionFilter = "examples" | "recorded" | "all" | "dedicated" | "beginner" | "sql" | "dp-graphs";

const exampleIds = new Set<number>(examples);
const PAGE_SIZE = 50;

export default function ExplorerPage() {
  return (
    <React.Suspense fallback={<p>Loading problems…</p>}>
      <Explorer />
    </React.Suspense>
  );
}
function Explorer() {
  const params = useSearchParams();
  return <List key={params.toString()} initial={params.get("q") ?? ""} />;
}
function List({ initial }: { initial: string }) {
  const router = useRouter();
  const {
    statusBySlug,
    bookmarks,
    importedProblems,
    addImportedProblems,
    clearImportedProblems,
  } = useExplorerStore();

  const [query, setQuery] = useState(initial);
  const [collection, setCollection] = useState<CollectionFilter>("all");
  const [difficulty, setDifficulty] = useState<"All" | ProblemDifficulty>(
    "All",
  );
  const [category, setCategory] = useState<"All" | ProblemCategory>("All");
  const [patternSlug, setPatternSlug] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<
    "All" | ProblemProgressStatus
  >("All");
  const [page, setPage] = useState(0);

  // Importer drawer state
  const [showImporter, setShowImporter] = useState(false);
  const [customId, setCustomId] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [customDiff, setCustomDiff] = useState<ProblemDifficulty>("Medium");
  const [customPattern, setCustomPattern] = useState("sliding-window");
  const [bulkJson, setBulkJson] = useState("");
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const allProblems = useMemo(() => {
    const map = new Map<
      string,
      (typeof library)[number] | (typeof importedProblems)[number]
    >(library.map((p) => [p.slug, p] as const));
    importedProblems.forEach((p) => {
      if (!map.has(p.slug) && !library.some((x) => x.canonical === p.slug))
        map.set(p.slug, p);
    });
    return Array.from(map.values()).sort((a, b) => a.id - b.id);
  }, [importedProblems]);

  const patternMap = useMemo(
    () => new Map(PATTERN_CATALOG.map((p) => [p.slug, p.title])),
    [],
  );

  const solvedCount = useMemo(
    () => allProblems.filter((p) => statusBySlug[p.slug] === "solved").length,
    [allProblems, statusBySlug],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProblems.filter((p) => {
      const st = statusBySlug[p.slug] ?? "todo";
      if (collection === "examples" && !exampleIds.has(p.id)) return false;
      if (collection === "recorded" && !RECORDED.has(p.id)) return false;
      if (collection === "dedicated" && !DEDICATED_VIZ_SLUGS.has(p.slug))
        return false;
      if (collection === "beginner" && p.difficulty !== "Easy") return false;
      if (collection === "sql" && p.category !== "SQL") return false;
      if (
        collection === "dp-graphs" &&
        ![
          "dp-1d-2d",
          "greedy-vs-dp",
          "tree-bfs-dfs",
          "graph-bfs-dfs",
          "topological-sort",
          "union-find",
          "shortest-path-mst",
        ].includes(p.patternSlug)
      ) {
        return false;
      }
      if (difficulty !== "All" && p.difficulty !== difficulty) return false;
      if (category !== "All" && p.category !== category) return false;
      if (patternSlug !== "All" && p.patternSlug !== patternSlug) return false;
      if (statusFilter !== "All" && st !== statusFilter) return false;
      if (!q) return true;
      return /^(?:lc\s*)?#?\d+$/.test(q)
        ? p.id === Number(q.replace(/\D/g, ""))
        : p.slug.includes(q) ||
            p.patternSlug.replaceAll("-", " ").toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            p.summary.toLowerCase().includes(q) ||
            p.dataStructures.some((d) => d.toLowerCase().includes(q));
    });
  }, [
    allProblems,
    collection,
    query,
    difficulty,
    category,
    patternSlug,
    statusFilter,
    statusBySlug,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE,
  );

  const handleAddSingle = () => {
    const id = Number(customId);
    if (!Number.isFinite(id) || id <= 0 || !customTitle.trim()) {
      setImportFeedback("Enter a valid positive #ID and Title.");
      return;
    }
    const item = createImportedProblem({
      id,
      title: customTitle,
      difficulty: customDiff,
      patternSlug: customPattern,
    });
    addImportedProblems([item]);
    setCustomId("");
    setCustomTitle("");
    setImportFeedback(
      `Added #${item.id}. ${item.title} -> mapped to ${item.patternSlug}.`,
    );
  };

  const handleBulkImport = (raw: string) => {
    const res = parseImportedProblemsJson(raw);
    if (res.error || res.problems.length === 0) {
      setImportFeedback(res.error ?? "No valid problems found in JSON.");
      return;
    }
    addImportedProblems(res.problems);
    setBulkJson("");
    setImportFeedback(
      `Imported ${res.problems.length} problem(s)! Every problem now opens in the interactive visualizer.`,
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleBulkImport(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="catalog max-w-7xl mx-auto space-y-6">
      <section className="pb-4 border-b border-[var(--glass-border)] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent-cyan)]">
            {allProblems.length} indexed · {RECORDED.size} checked replays · {exampleIds.size} with prediction exercises
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Problem library
          </h1>
          <p className="text-[15px] text-[var(--text-secondary)]">
            Watch a fixed example step by step. Problems with visual examples also let you predict an output before revealing it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-1.5 rounded-full glass-chip text-xs font-mono">
            Solved:{" "}
            <span className="text-[var(--accent-emerald)] font-semibold">
              {solvedCount} / {allProblems.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowImporter((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition-colors",
              showImporter
                ? "bg-sky-400/20 border-sky-400/45 text-[var(--accent-cyan)]"
                : "glass-chip text-[var(--text-primary)] hover:border-sky-400/40",
            )}
          >
            <Upload className="w-3.5 h-3.5" />
            Import Problems
          </button>
          <button
            type="button"
            disabled={!filtered.length}
            onClick={() => {
              const pool = filtered;
              const pick = pool[Math.floor(Math.random() * pool.length)];
              if (pick) router.push(`/explorer/${pick.slug}`);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-chip text-xs font-medium text-[var(--accent-cyan)]"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random
          </button>
          <Link
            href="/explorer/debugger"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-chip text-[var(--accent-rose)] text-xs font-medium"
          >
            <Bug className="w-3.5 h-3.5" />
            Buggy Debugger
          </Link>
        </div>
      </section>

      {/* Import / Add Questions Drawer */}
      {showImporter && (
        <section className="glass-panel-strong rounded-3xl p-5 space-y-4 border border-cyan-400/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Expand Catalogue (Single Problem or Bulk Public JSON)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Supports LeetCode&apos;s public{" "}
                <code className="font-mono text-[var(--accent-cyan)]">
                  /api/problems/all/
                </code>{" "}
                JSON (<code className="font-mono">stat_status_pairs</code>) or
                custom{" "}
                <code className="font-mono">
                  [{"{id, title, difficulty, patternSlug}"}]
                </code>{" "}
                arrays. Stored locally in your browser.
              </p>
            </div>
            {importedProblems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearImportedProblems();
                  setImportFeedback("Cleared locally imported problems.");
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-400/15 border border-rose-400/35 text-xs text-[var(--accent-rose)]"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear{" "}
                {importedProblems.length} Imported
              </button>
            )}
          </div>

          {/* Single Problem Add */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              placeholder="#ID (e.g. 2089)"
              value={customId}
              onChange={(e) => setCustomId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-32"
            />
            <input
              type="text"
              placeholder="Problem Title"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs flex-1 min-w-[200px]"
            />
            <select
              value={customDiff}
              onChange={(e) =>
                setCustomDiff(e.target.value as ProblemDifficulty)
              }
              className="px-3 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs"
            >
              <option value="Easy" className="bg-slate-900">
                Easy
              </option>
              <option value="Medium" className="bg-slate-900">
                Medium
              </option>
              <option value="Hard" className="bg-slate-900">
                Hard
              </option>
            </select>
            <select
              value={customPattern}
              onChange={(e) => setCustomPattern(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs max-w-[200px]"
            >
              {PATTERN_CATALOG.map((p) => (
                <option key={p.slug} value={p.slug} className="bg-slate-900">
                  {p.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddSingle}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-emerald-400/20 border border-emerald-400/40 text-xs font-semibold text-[var(--accent-emerald)]"
            >
              <Plus className="w-3.5 h-3.5" /> Add Problem
            </button>
          </div>

          {/* Bulk JSON Import */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-[var(--text-secondary)]">
                Bulk JSON Paste or Upload (.json):
              </span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl glass-chip text-xs text-[var(--accent-cyan)] cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload JSON File
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={3}
              value={bulkJson}
              onChange={(e) => setBulkJson(e.target.value)}
              placeholder='Paste JSON here, e.g. [{"id": 2389, "title": "Longest Subsequence With Limited Sum", "difficulty": "Easy"}] or LeetCode /api/problems/all/ output...'
              className="w-full rounded-xl bg-black/30 border border-[var(--glass-border)] p-3 text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={!bulkJson.trim()}
                onClick={() => handleBulkImport(bulkJson)}
                className="px-4 py-1.5 rounded-xl bg-cyan-400/20 border border-cyan-400/40 text-xs font-semibold text-[var(--accent-cyan)] disabled:opacity-40"
              >
                Import JSON Batch
              </button>
              {importFeedback && (
                <span className="text-xs font-mono text-[var(--accent-emerald)]">
                  {importFeedback}
                </span>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Collection Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ["all", "All Indexed Problems"],
            ["examples", "Visual examples (" + exampleIds.size + ")"],
            ["recorded", "Checked replays (" + RECORDED.size + ")"],
            [
              "dedicated",
              `Dedicated Visualizers (${DEDICATED_VIZ_SLUGS.size})`,
            ],
            ["beginner", "Beginner Friendly (Easy)"],
            ["sql", "SQL & Database"],
            ["dp-graphs", "DP & Graph Theory"],
          ] as [CollectionFilter, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setCollection(id);
              setPage(0);
            }}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
              collection === id
                ? "bg-sky-400/20 border border-sky-400/45 text-[var(--accent-cyan)]"
                : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filter Controls */}
      <section className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              aria-label="Search problems"
              placeholder="Search by #ID, title, data structure..."
              className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value as "All" | ProblemDifficulty);
              setPage(0);
            }}
            aria-label="Filter by difficulty"
            className="px-3 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs text-[var(--text-primary)]"
          >
            <option value="All" className="bg-slate-900">
              All Difficulties
            </option>
            <option value="Easy" className="bg-slate-900">
              Easy
            </option>
            <option value="Medium" className="bg-slate-900">
              Medium
            </option>
            <option value="Hard" className="bg-slate-900">
              Hard
            </option>
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as "All" | ProblemCategory);
              setPage(0);
            }}
            aria-label="Filter by category"
            className="px-3 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs text-[var(--text-primary)]"
          >
            <option value="All" className="bg-slate-900">
              All Categories
            </option>
            <option value="Algorithms" className="bg-slate-900">
              Algorithms
            </option>
            <option value="SQL" className="bg-slate-900">
              SQL
            </option>
          </select>

          <select
            value={patternSlug}
            onChange={(e) => {
              setPatternSlug(e.target.value);
              setPage(0);
            }}
            aria-label="Filter by pattern"
            className="px-3 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs text-[var(--text-primary)] max-w-[210px]"
          >
            <option value="All" className="bg-slate-900">
              All 21 Patterns
            </option>
            {PATTERN_CATALOG.map((p) => (
              <option key={p.slug} value={p.slug} className="bg-slate-900">
                {p.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "All" | ProblemProgressStatus);
              setPage(0);
            }}
            aria-label="Filter by completion status"
            className="px-3 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs text-[var(--text-primary)]"
          >
            <option value="All" className="bg-slate-900">
              All Statuses
            </option>
            <option value="todo" className="bg-slate-900">
              Todo
            </option>
            <option value="solved" className="bg-slate-900">
              Solved
            </option>
            <option value="revisit" className="bg-slate-900">
              Needs Revision
            </option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
          <span>
            Showing {pageItems.length} of {filtered.length} matching problems
            (Page {safePage + 1}/{totalPages})
          </span>
          {totalPages > 1 && (
            <select
              aria-label="Go to page"
              value={safePage}
              onChange={(e) => setPage(Number(e.target.value))}
            >
              {Array.from({ length: totalPages }, (_, i) => (
                <option key={i} value={i}>
                  Page {i + 1}
                </option>
              ))}
            </select>
          )}
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-2.5 py-1 rounded-lg glass-chip disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="px-2.5 py-1 rounded-lg glass-chip disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Problem Table */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {!filtered.length && (
            <p className="p-6">
              No matches.{" "}
              <button
                onClick={() => {
                  setQuery("");
                  setPage(0);
                  setCategory("All");
                  setDifficulty("All");
                  setPatternSlug("All");
                  setStatusFilter("All");
                  setCollection("all");
                }}
              >
                Clear all filters
              </button>
            </p>
          )}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--glass-border)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Problem</th>
                <th className="py-3 px-4">Pattern</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4">Complexity</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-border)] text-xs">
              {pageItems.map((p) => {
                const st = statusBySlug[p.slug] ?? "todo";
                const bookmarked = Boolean(bookmarks[p.slug]);
                return (
                  <tr
                    key={p.slug}
                    className="hover:bg-[var(--glass-bg-hover)] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {st === "solved" ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)]" />
                        ) : st === "revisit" ? (
                          <Clock3 className="w-4 h-4 text-[var(--accent-amber)]" />
                        ) : (
                          <span className="w-3.5 h-3.5 rounded-full border border-white/25 inline-block" />
                        )}
                        {bookmarked && (
                          <Bookmark className="w-3.5 h-3.5 text-[var(--accent-violet)] fill-current" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)]">
                      {p.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          prefetch={false}
                          href={`/explorer/${p.slug}`}
                          className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-cyan)] transition-colors"
                        >
                          {p.title}
                        </Link>
                        {exampleIds.has(p.id) && <span className="text-xs text-[var(--accent-violet)]">Visual example</span>}
                        {DEDICATED_VIZ_SLUGS.has(p.slug) && (
                          <span className="text-[10px] font-mono text-[var(--accent-cyan)]">
                            {RECORDED.has(p.id) ? "Checked replay" : "Solution trace"}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate max-w-md">
                        {"paid" in p && p.paid ? "Premium · " : ""}
                        {p.summary}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-violet-400/10 border border-violet-400/25 text-[11px] font-mono text-[var(--accent-violet)] whitespace-nowrap">
                        {patternMap.get(p.patternSlug) ?? p.patternSlug}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[11px] font-mono border",
                          p.difficulty === "Easy" &&
                            "bg-emerald-400/10 border-emerald-400/30 text-[var(--accent-emerald)]",
                          p.difficulty === "Medium" &&
                            "bg-amber-400/10 border-amber-400/30 text-[var(--accent-amber)]",
                          p.difficulty === "Hard" &&
                            "bg-rose-400/10 border-rose-400/30 text-[var(--accent-rose)]",
                        )}
                      >
                        {p.difficulty}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {p.complexity.time}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={p.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open on LeetCode"
                          className="p-1.5 rounded-lg glass-chip text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <Link
                          prefetch={false}
                          href={`/explorer/${p.slug}`}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-cyan-400/15 border border-cyan-400/35 text-[var(--accent-cyan)] font-medium hover:bg-cyan-400/25"
                        >
                          Study <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
