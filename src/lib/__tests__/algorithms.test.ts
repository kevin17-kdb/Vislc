import { describe, expect, it } from "vitest";
import {
  generateSlidingWindowBruteTrace,
  generateSlidingWindowOptimalTrace,
} from "@/lib/algorithms/slidingWindow";
import {
  generateBinarySearchTrace,
  generateLinearSearchTrace,
} from "@/lib/algorithms/binarySearch";
import {
  GRAPH_PRESETS,
  generateBfsTrace,
  generateDfsTrace,
} from "@/lib/algorithms/graphTraversal";
import { generateKnapsackTrace, generateLcsTrace } from "@/lib/algorithms/dp2d";
import {
  generateLinkedStructureTrace,
  generateSystemFlowPreviewTrace,
} from "@/lib/algorithms/sandboxTraces";
import type { VisualTrace } from "@/lib/viz/types";

function assertSequentialSteps<T>(trace: VisualTrace<T>) {
  expect(trace.steps.length).toBeGreaterThan(0);
  trace.steps.forEach((step, idx) => {
    expect(step.stepIndex).toBe(idx);
  });
}

describe("Sliding Window traces", () => {
  it("computes exact fixed window max sum and matches brute force", () => {
    const nums = [2, 1, 5, 1, 3, 2];
    const opt = generateSlidingWindowOptimalTrace({ nums, k: 3, mode: "fixed" });
    const brute = generateSlidingWindowBruteTrace({ nums, k: 3, mode: "fixed" });

    assertSequentialSteps(opt);
    assertSequentialSteps(brute);

    const optFinal = opt.steps[opt.steps.length - 1];
    const bruteFinal = brute.steps[brute.steps.length - 1];
    expect(optFinal.variables.bestSum).toBe(9);
    expect(bruteFinal.variables.bestSum).toBe(9);
    expect(optFinal.metrics.operations!).toBeLessThan(bruteFinal.metrics.operations!);
  });

  it("handles negative numbers and variable window target", () => {
    const negOpt = generateSlidingWindowOptimalTrace({
      nums: [-4, -1, -2, -7],
      k: 2,
      mode: "fixed",
    });
    expect(negOpt.steps[negOpt.steps.length - 1].variables.bestSum).toBe(-3);

    const varTrace = generateSlidingWindowOptimalTrace({
      nums: [2, 3, 1, 2, 4, 3],
      k: 2,
      mode: "variable",
      target: 7,
    });
    assertSequentialSteps(varTrace);
    expect(varTrace.steps[varTrace.steps.length - 1].variables.minLen).toBe(2);

    const unreachable = generateSlidingWindowOptimalTrace({
      nums: [1, 1, 1],
      k: 2,
      mode: "variable",
      target: 50,
    });
    expect(unreachable.steps[unreachable.steps.length - 1].variables.minLen).toBe(0);
  });
});

describe("Binary Search & Linear Search traces", () => {
  it("finds existing target and detects missing target", () => {
    const nums = [3, 9, 14, 19, 23, 31, 45, 58, 72];
    const found = generateBinarySearchTrace(nums, 23);
    assertSequentialSteps(found);
    expect(found.steps[found.steps.length - 1].variables.foundIndex).toBe(4);

    const lin = generateLinearSearchTrace(nums, 23);
    assertSequentialSteps(lin);
    expect(lin.steps[lin.steps.length - 1].variables.i).toBe(4);

    const missing = generateBinarySearchTrace(nums, 999);
    assertSequentialSteps(missing);
    expect(missing.steps[missing.steps.length - 1].variables.foundIndex).toBe(-1);
  });
});

describe("Graph Traversal BFS & DFS traces", () => {
  it("finds shortest path hops via BFS and visits target via DFS", () => {
    const preset = GRAPH_PRESETS[0];
    const bfs = generateBfsTrace(preset.nodes, preset.edges, "A", "F");
    const dfs = generateDfsTrace(preset.nodes, preset.edges, "A", "F");

    assertSequentialSteps(bfs);
    assertSequentialSteps(dfs);

    const bfsFinal = bfs.steps[bfs.steps.length - 1];
    expect(bfsFinal.variables.hops).toBe(3);
    expect(bfsFinal.state.pathNodes?.[0]).toBe("A");
    expect(bfsFinal.state.pathNodes?.[bfsFinal.state.pathNodes.length - 1]).toBe("F");

    const dfsFinal = dfs.steps[dfs.steps.length - 1];
    expect(dfsFinal.state.visitedOrder).toContain("F");
  });
});

describe("2D Dynamic Programming traces", () => {
  it("computes exact LCS length and valid cell highlights", () => {
    const trace = generateLcsTrace("ABCBDAB", "BDCABA");
    assertSequentialSteps(trace);
    const last = trace.steps[trace.steps.length - 1];
    expect(last.variables.lcsLength).toBe(4);
    const cellIds = new Set(last.state.cells.map((c) => c.id));
    last.highlights.forEach((h) => expect(cellIds.has(h.id)).toBe(true));
  });

  it("computes exact 0/1 Knapsack optimal value", () => {
    const trace = generateKnapsackTrace(
      [
        { weight: 1, value: 15 },
        { weight: 3, value: 20 },
        { weight: 4, value: 30 },
      ],
      4
    );
    assertSequentialSteps(trace);
    expect(trace.steps[trace.steps.length - 1].variables.maxValue).toBe(35);
  });
});

describe("Sandbox traces", () => {
  it("generates linked structure and system flow traces", () => {
    const linked = generateLinkedStructureTrace("stack", ["10", "20"], [
      { type: "push", value: "30" },
      { type: "pop" },
    ]);
    assertSequentialSteps(linked);
    expect(linked.steps[linked.steps.length - 1].state.nodes.length).toBe(2);

    const flow = generateSystemFlowPreviewTrace(true);
    assertSequentialSteps(flow);
    expect(flow.steps[1].state.nodes.find((n) => n.id === "cache")?.status).toBe("down");
  });
});
