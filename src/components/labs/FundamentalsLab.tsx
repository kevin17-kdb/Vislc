"use client";

import React, { useMemo, useState } from "react";
import { Shuffle, Plus, Search, Trash2, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  generateCountingSortTrace,
  generateHeapSortTrace,
  generateMergeSortTrace,
  generateQuickSortTrace,
} from "@/lib/algorithms/fundamentals/sorting";
import {
  generateBstTrace,
  generateHashMapTrace,
  generateMinHeapTrace,
  generateSegmentTreeTrace,
  generateTrieTrace,
  generateUnionFindTrace,
  type BstOp,
  type HashOp,
  type HeapOp,
} from "@/lib/algorithms/fundamentals/dataStructures";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { MatrixGridRenderer } from "@/components/renderers/MatrixGridRenderer";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

type FundamentalTab =
  | "sorting"
  | "heap"
  | "bst"
  | "hashmap"
  | "trie"
  | "union-find"
  | "segment-tree";

const TABS: { id: FundamentalTab; label: string }[] = [
  { id: "sorting", label: "Sorting Arena" },
  { id: "heap", label: "Min-Heap" },
  { id: "bst", label: "BST" },
  { id: "hashmap", label: "Hash Map" },
  { id: "trie", label: "Trie" },
  { id: "union-find", label: "Union-Find" },
  { id: "segment-tree", label: "Segment Tree" },
];

function parseNums(raw: string, fallback: number[]): number[] {
  const res = raw
    .split(/[,\s]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return res.length > 0 ? res : fallback;
}

export function FundamentalsLab() {
  const [tab, setTab] = useState<FundamentalTab>("sorting");

  // Sorting state
  const [sortAlgo, setSortAlgo] = useState<"quick" | "merge" | "heap" | "counting">("quick");
  const [sortText, setSortText] = useState("38, 27, 43, 3, 9, 82, 10");

  // Heap state
  const [heapInput, setHeapInput] = useState("4");
  const [heapOps, setHeapOps] = useState<HeapOp[]>([
    { type: "insert", value: 6 },
    { type: "pop" },
  ]);

  // BST state
  const [bstVal, setBstVal] = useState("25");
  const [bstOps, setBstOps] = useState<BstOp[]>([
    { type: "insert", value: 25 },
    { type: "search", value: 25 },
    { type: "inorder" },
  ]);

  // HashMap state
  const [bucketCount, setBucketCount] = useState(5);
  const [hashKey, setHashKey] = useState("17");
  const [hashVal, setHashVal] = useState("api");
  const [hashOps, setHashOps] = useState<HashOp[]>([
    { type: "put", key: 12, value: "auth" },
    { type: "put", key: 7, value: "cache" },
    { type: "put", key: 22, value: "queue" },
    { type: "get", key: 22 },
  ]);

  // Trie state
  const [trieWords, setTrieWords] = useState("cat, car, cart, dog, door");
  const [trieQuery, setTrieQuery] = useState("cart");

  // Union-Find state
  const [ufText, setUfText] = useState("0-1, 1-2, 3-4, 2-4, 0-4");

  // Segment tree state
  const [segNumsText, setSegNumsText] = useState("2, 5, 1, 4");
  const [segL, setSegL] = useState(1);
  const [segR, setSegR] = useState(3);

  const sortNums = useMemo(() => parseNums(sortText, [38, 27, 43, 3, 9, 82, 10]), [sortText]);
  const quickTrace = useMemo(() => generateQuickSortTrace(sortNums), [sortNums]);
  const mergeTrace = useMemo(() => generateMergeSortTrace(sortNums), [sortNums]);
  const heapSortTrace = useMemo(() => generateHeapSortTrace(sortNums), [sortNums]);
  const countTrace = useMemo(() => generateCountingSortTrace(sortNums), [sortNums]);

  const heapTrace = useMemo(() => generateMinHeapTrace([18, 12, 25, 9, 30], heapOps), [heapOps]);
  const bstTrace = useMemo(() => generateBstTrace([30, 15, 45, 8, 22, 38], bstOps), [bstOps]);
  const hashTrace = useMemo(() => generateHashMapTrace(bucketCount, hashOps), [bucketCount, hashOps]);
  const trieTrace = useMemo(
    () => generateTrieTrace(trieWords.split(","), trieQuery),
    [trieWords, trieQuery]
  );
  const ufTrace = useMemo(() => {
    const pairs = ufText
      .split(",")
      .map((p) => {
        const [a, b] = p.split("-").map((n) => Number(n.trim()));
        return Number.isFinite(a) && Number.isFinite(b) ? ([a, b] as [number, number]) : null;
      })
      .filter((x): x is [number, number] => x !== null);
    return generateUnionFindTrace(6, pairs.length > 0 ? pairs : [[0, 1], [1, 2], [3, 4], [2, 4]]);
  }, [ufText]);
  const segTrace = useMemo(
    () => generateSegmentTreeTrace(parseNums(segNumsText, [2, 5, 1, 4]), [segL, segR]),
    [segNumsText, segL, segR]
  );

  const tabBar = (
    <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[var(--glass-border)]">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setTab(t.id)}
          className={cn(
            "px-3 py-1.5 rounded-xl text-xs font-medium transition-colors border",
            tab === t.id
              ? "bg-cyan-400/20 border-cyan-400/45 text-[var(--accent-cyan)]"
              : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  if (tab === "sorting") {
    const primary =
      sortAlgo === "quick"
        ? quickTrace
        : sortAlgo === "merge"
        ? mergeTrace
        : sortAlgo === "heap"
        ? heapSortTrace
        : countTrace;
    const comp = sortAlgo === "merge" ? quickTrace : mergeTrace;

    return (
      <VizWorkspace
        title="DSA Fundamentals · Sorting Arena"
        subtitle="Watch comparisons, partitions, merges, and non-comparison buckets on proportional glass bars."
        keyTakeaway="QuickSort excels in cache locality; MergeSort guarantees O(n log n) stability; HeapSort uses O(1) space; CountingSort beats O(n log n) on bounded integers."
        primaryTrace={primary}
        comparisonTrace={comp}
        comparisonLabel={sortAlgo === "merge" ? "Compare QuickSort" : "Compare MergeSort"}
        renderCanvas={(step, zoom) => (
          <ArrayPointerRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center p-0.5 rounded-xl glass-chip">
                {(
                  [
                    ["quick", "QuickSort"],
                    ["merge", "MergeSort"],
                    ["heap", "HeapSort"],
                    ["counting", "CountingSort"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSortAlgo(id)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-medium",
                      sortAlgo === id
                        ? "bg-violet-400/25 text-[var(--accent-violet)]"
                        : "text-[var(--text-muted)]"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span>Array:</span>
                <input
                  type="text"
                  value={sortText}
                  onChange={(e) => setSortText(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-52"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setSortText(
                    Array.from({ length: 8 }, () => Math.floor(Math.random() * 19) + 1).join(", ")
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
              >
                <Shuffle className="w-3.5 h-3.5" /> Random
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "heap") {
    return (
      <VizWorkspace
        title="DSA Fundamentals · Min-Heap (Priority Queue)"
        subtitle="Insert values to watch bubble-up swaps, or Pop Min to watch root extraction and sink-down."
        keyTakeaway="A binary heap lives in a flat array where parent(i) = (i-1)/2 and children = 2i+1, 2i+2 — zero pointer overhead."
        primaryTrace={heapTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={heapInput}
                onChange={(e) => setHeapInput(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-20"
              />
              <button
                type="button"
                onClick={() =>
                  setHeapOps((prev) => [...prev, { type: "insert", value: Number(heapInput) || 1 }])
                }
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-400/15 border border-emerald-400/35 text-xs font-mono text-[var(--accent-emerald)]"
              >
                <Plus className="w-3.5 h-3.5" /> Insert
              </button>
              <button
                type="button"
                onClick={() => setHeapOps((prev) => [...prev, { type: "pop" }])}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-400/15 border border-rose-400/35 text-xs font-mono text-[var(--accent-rose)]"
              >
                <Trash2 className="w-3.5 h-3.5" /> Pop Min
              </button>
              <button
                type="button"
                onClick={() => setHeapOps([])}
                className="px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-muted)]"
              >
                Reset Ops
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "bst") {
    return (
      <VizWorkspace
        title="DSA Fundamentals · Binary Search Tree (BST)"
        subtitle="Insert, Search, and run Inorder traversal to watch sorted output emerge from left < node < right."
        keyTakeaway="Balanced BSTs support O(log n) search, insert, and sorted order iteration; skewed insertions degrade to O(n)."
        primaryTrace={bstTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={bstVal}
                onChange={(e) => setBstVal(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-20"
              />
              <button
                type="button"
                onClick={() =>
                  setBstOps((prev) => [...prev, { type: "insert", value: Number(bstVal) || 20 }])
                }
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-400/15 border border-emerald-400/35 text-xs font-mono text-[var(--accent-emerald)]"
              >
                <Plus className="w-3.5 h-3.5" /> Insert
              </button>
              <button
                type="button"
                onClick={() =>
                  setBstOps((prev) => [...prev, { type: "search", value: Number(bstVal) || 20 }])
                }
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-400/15 border border-cyan-400/35 text-xs font-mono text-[var(--accent-cyan)]"
              >
                <Search className="w-3.5 h-3.5" /> Search
              </button>
              <button
                type="button"
                onClick={() => setBstOps((prev) => [...prev, { type: "inorder" }])}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-400/15 border border-violet-400/35 text-xs font-mono text-[var(--accent-violet)]"
              >
                <Play className="w-3.5 h-3.5" /> Inorder
              </button>
              <button
                type="button"
                onClick={() => setBstOps([])}
                className="px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-muted)]"
              >
                Reset Ops
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "hashmap") {
    return (
      <VizWorkspace
        title="DSA Fundamentals · Hash Map & Collision Chaining"
        subtitle="See how keys map via modulo hashing and chain cleanly inside buckets when collisions occur."
        keyTakeaway="Good hash functions distribute keys evenly so bucket chains stay O(1) expected length."
        primaryTrace={hashTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
                Buckets:
                <input
                  type="number"
                  min={3}
                  max={7}
                  value={bucketCount}
                  onChange={(e) => setBucketCount(Number(e.target.value) || 5)}
                  className="px-2 py-1 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-14"
                />
              </label>
              <input
                type="number"
                value={hashKey}
                onChange={(e) => setHashKey(e.target.value)}
                placeholder="Key"
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-16"
              />
              <input
                type="text"
                maxLength={6}
                value={hashVal}
                onChange={(e) => setHashVal(e.target.value)}
                placeholder="Val"
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-20"
              />
              <button
                type="button"
                onClick={() =>
                  setHashOps((prev) => [
                    ...prev,
                    { type: "put", key: Number(hashKey) || 0, value: hashVal || "v" },
                  ])
                }
                className="px-3 py-1.5 rounded-xl bg-emerald-400/15 border border-emerald-400/35 text-xs font-mono text-[var(--accent-emerald)]"
              >
                Put(k, v)
              </button>
              <button
                type="button"
                onClick={() =>
                  setHashOps((prev) => [...prev, { type: "get", key: Number(hashKey) || 0 }])
                }
                className="px-3 py-1.5 rounded-xl bg-cyan-400/15 border border-cyan-400/35 text-xs font-mono text-[var(--accent-cyan)]"
              >
                Get(k)
              </button>
              <button
                type="button"
                onClick={() => setHashOps([])}
                className="px-3 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-muted)]"
              >
                Clear
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "trie") {
    return (
      <VizWorkspace
        title="DSA Fundamentals · Trie (Prefix Tree)"
        subtitle="Shared prefixes collapse into a compact tree; lookup depends only on query length L, not dictionary size."
        keyTakeaway="Tries power autocomplete, spellcheckers, and IP routing tables in O(L) time per lookup."
        primaryTrace={trieTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Words:
                <input
                  type="text"
                  value={trieWords}
                  onChange={(e) => setTrieWords(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-56"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Search Query:
                <input
                  type="text"
                  value={trieQuery}
                  onChange={(e) => setTrieQuery(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-28"
                />
              </label>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "union-find") {
    return (
      <VizWorkspace
        title="DSA Fundamentals · Union-Find (Disjoint Set)"
        subtitle="Watch connected components merge and cycles get caught immediately when two nodes already share a root."
        keyTakeaway="Union by Rank + Path Compression flattens trees so every find/union runs in ~O(1) amortized time."
        primaryTrace={ufTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              Union Pairs (nodes 0..5):
              <input
                type="text"
                value={ufText}
                onChange={(e) => setUfText(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-64"
              />
            </label>
          </div>
        }
      />
    );
  }

  return (
    <VizWorkspace
      title="DSA Fundamentals · Segment Tree (Range Sum)"
      subtitle="Watch range queries reuse cached full-overlap subtrees and prune disjoint branches in O(log n)."
      keyTakeaway="Segment trees bridge the gap between static Prefix Sums and mutable arrays, supporting both O(log n) range queries and point updates."
      primaryTrace={segTrace}
      renderCanvas={(step, zoom) => (
        <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
      )}
      controlsSlot={
        <div className="space-y-3">
          {tabBar}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              Array (max 6):
              <input
                type="text"
                value={segNumsText}
                onChange={(e) => setSegNumsText(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-36"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              Query L:
              <input
                type="number"
                min={0}
                max={5}
                value={segL}
                onChange={(e) => setSegL(Number(e.target.value) || 0)}
                className="px-2 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-14"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              Query R:
              <input
                type="number"
                min={0}
                max={5}
                value={segR}
                onChange={(e) => setSegR(Number(e.target.value) || 0)}
                className="px-2 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-14"
              />
            </label>
          </div>
        </div>
      }
    />
  );
}
