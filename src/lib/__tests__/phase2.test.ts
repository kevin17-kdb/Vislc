import { describe, expect, it } from "vitest";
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
} from "@/lib/algorithms/fundamentals/dataStructures";
import { PATTERN_CATALOG } from "@/lib/patterns/catalog";
import { buildPatternTrace } from "@/lib/algorithms/patterns/dispatch";

describe("Phase 2 Sorting Algorithms", () => {
  const unsorted = [38, 27, 43, 3, 9, 82, 10, 3];
  const expected = [...unsorted].sort((a, b) => a - b);

  it("QuickSort, MergeSort, HeapSort, and CountingSort produce exact sorted order", () => {
    for (const gen of [
      generateQuickSortTrace,
      generateMergeSortTrace,
      generateHeapSortTrace,
      generateCountingSortTrace,
    ]) {
      const trace = gen(unsorted);
      expect(trace.steps.length).toBeGreaterThan(1);
      trace.steps.forEach((s, idx) => expect(s.stepIndex).toBe(idx));
      const finalVals = trace.steps[trace.steps.length - 1].state.elements.map(
        (e) => e.value
      );
      expect(finalVals).toEqual(expected);
    }
  });
});

describe("Phase 2 Data Structures", () => {
  it("MinHeap keeps minimum at root after insert and pop", () => {
    const trace = generateMinHeapTrace([18, 12, 25], [
      { type: "insert", value: 4 },
      { type: "pop" },
    ]);
    expect(trace.steps.length).toBeGreaterThan(2);
    const finalItems = trace.steps[trace.steps.length - 1].state.frontierItems;
    expect(finalItems[0]).toBe("[0]=12");
  });

  it("BST search finds inserted node and inorder visits sorted order", () => {
    const trace = generateBstTrace([30, 15, 45], [
      { type: "insert", value: 22 },
      { type: "search", value: 22 },
      { type: "inorder" },
    ]);
    const finalVisited = trace.steps[trace.steps.length - 1].state.visitedOrder;
    expect(finalVisited).toEqual(["15", "22", "30", "45"]);
  });

  it("HashMap, Trie, Union-Find, and Segment Tree produce valid traces", () => {
    const hm = generateHashMapTrace(5, [
      { type: "put", key: 12, value: "a" },
      { type: "put", key: 7, value: "b" },
      { type: "get", key: 7 },
    ]);
    expect(hm.steps[hm.steps.length - 1].variables.found).toBe("b");

    const trie = generateTrieTrace(["cat", "car", "cart"], "cart");
    expect(trie.steps[trie.steps.length - 1].variables.exactMatch).toBe(true);

    const uf = generateUnionFindTrace(5, [
      [0, 1],
      [1, 2],
      [0, 2],
    ]);
    expect(uf.steps[uf.steps.length - 1].variables.cycle).toBe(true);

    const seg = generateSegmentTreeTrace([2, 5, 1, 4], [1, 3]);
    expect(seg.steps[seg.steps.length - 1].variables.answer).toBe(10);
  });
});

describe("Phase 2 All 21 Patterns Dispatch", () => {
  it("builds a non-empty valid VisualTrace for every pattern in PATTERN_CATALOG", () => {
    expect(PATTERN_CATALOG.length).toBe(21);
    for (const pat of PATTERN_CATALOG) {
      const dispatched = buildPatternTrace(
        pat.slug,
        pat.defaultInputValue,
        pat.defaultParamValue ?? ""
      );
      expect(dispatched.primary.steps.length).toBeGreaterThan(0);
      dispatched.primary.steps.forEach((step, idx) => {
        expect(step.stepIndex).toBe(idx);
      });
    }
  });
});
