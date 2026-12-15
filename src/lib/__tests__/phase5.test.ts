import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROCESSES,
  generateCpuSchedulingTrace,
  generateDeadlockTrace,
  generatePagingTrace,
  type CpuAlgo,
} from "@/lib/systems/osSimulators";
import {
  generateCsharpAsyncDiTrace,
  generateLinqPipelineTrace,
  generateStackHeapMemoryTrace,
  generateVTableDispatchTrace,
} from "@/lib/systems/oopCsharpSimulators";

describe("Phase 5 Operating Systems Simulators", () => {
  it("runs all 6 CPU scheduling policies and finishes all processes", () => {
    const algos: CpuAlgo[] = ["FCFS", "SJF", "SRTF", "RR", "PRIORITY", "MLFQ"];
    const totalBurst = DEFAULT_PROCESSES.reduce((a, p) => a + p.burst, 0);

    for (const algo of algos) {
      const trace = generateCpuSchedulingTrace(DEFAULT_PROCESSES, algo, 2);
      expect(trace.steps.length).toBeGreaterThan(2);
      const last = trace.steps[trace.steps.length - 1];
      expect(last.variables.totalTime).toBe(totalBurst);
    }
  });

  it("runs FIFO, LRU, and Optimal paging policies accurately", () => {
    const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3];
    const fifo = generatePagingTrace(refs, 3, "FIFO");
    const lru = generatePagingTrace(refs, 3, "LRU");
    const opt = generatePagingTrace(refs, 3, "OPTIMAL");

    const optFaults = Number(opt.steps[opt.steps.length - 1].variables.faults);
    const fifoFaults = Number(fifo.steps[fifo.steps.length - 1].variables.faults);
    const lruFaults = Number(lru.steps[lru.steps.length - 1].variables.faults);

    expect(optFaults).toBeLessThanOrEqual(lruFaults);
    expect(optFaults).toBeLessThanOrEqual(fifoFaults);
  });

  it("detects deadlock cycle and resolves via ordered locks", () => {
    const cycle = generateDeadlockTrace(false);
    expect(cycle.steps[1].variables.deadlock).toBe(true);

    const safe = generateDeadlockTrace(true);
    expect(safe.steps[1].variables.deadlock).toBe(false);
  });
});

describe("Phase 5 OOP & C#/.NET Simulators", () => {
  it("generates Stack/Heap, VTable, LINQ short-circuit, async/await, and DI traces", () => {
    const mem = generateStackHeapMemoryTrace();
    expect(mem.steps.length).toBe(3);

    const vtCircle = generateVTableDispatchTrace("Circle");
    expect(vtCircle.steps[1].variables.invokedMethod).toBe("Circle.Area()");

    const linq = generateLinqPipelineTrace([4, 15, 8, 22, 12, 30, 19], 10, 2);
    const lastLinq = linq.steps[linq.steps.length - 1];
    expect(lastLinq.variables.result).toBe("[30, 44]");
    expect(lastLinq.variables.skippedTail).toBe(3);

    const asyncTrace = generateCsharpAsyncDiTrace("async");
    expect(asyncTrace.steps.length).toBe(3);

    const diTrace = generateCsharpAsyncDiTrace("di");
    expect(diTrace.steps[0].variables.singletonInstances).toBe(1);
    expect(diTrace.steps[0].variables.scopedInstances).toBe(2);
    expect(diTrace.steps[0].variables.transientInstances).toBe(4);
  });
});
