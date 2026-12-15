import type {
  ArrayElement,
  ArrayPointerState,
  GraphNodeItem,
  MatrixCell,
  MatrixGridState,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export interface CpuProcessInput {
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
}

export type CpuAlgo = "FCFS" | "SJF" | "SRTF" | "RR" | "PRIORITY" | "MLFQ";

export const DEFAULT_PROCESSES: CpuProcessInput[] = [
  { pid: "P1", arrival: 0, burst: 5, priority: 2 },
  { pid: "P2", arrival: 1, burst: 3, priority: 1 },
  { pid: "P3", arrival: 2, burst: 4, priority: 3 },
  { pid: "P4", arrival: 4, burst: 2, priority: 2 },
];

export function generateCpuSchedulingTrace(
  rawProcs: CpuProcessInput[],
  algo: CpuAlgo,
  quantum = 2
): VisualTrace<ArrayPointerState> {
  const procs = (rawProcs.length > 0 ? rawProcs : DEFAULT_PROCESSES)
    .slice(0, 6)
    .map((p) => ({
      ...p,
      arrival: Math.max(0, p.arrival),
      burst: Math.max(1, Math.min(8, p.burst)),
      priority: Math.max(1, p.priority),
    }));

  const q = Math.max(1, Math.min(4, quantum));
  const rem: Record<string, number> = {};
  const firstRun: Record<string, number> = {};
  const finish: Record<string, number> = {};
  procs.forEach((p) => (rem[p.pid] = p.burst));

  const timeline: string[] = [];
  const steps: VisualStep<ArrayPointerState>[] = [];

  const toEls = (): ArrayElement[] =>
    timeline.map((label, index) => ({ id: `el-${index}`, value: label, index }));

  steps.push({
    stepIndex: 0,
    title: `Initialize ${algo} Scheduler`,
    explanation: `Scheduled ${procs.length} processes (${procs
      .map((p) => `${p.pid}:a=${p.arrival},b=${p.burst}`)
      .join(" | ")}). Watch the CPU tick unit-by-unit!`,
    activeCodeLines: [1, 2],
    state: {
      elements: [{ id: "el-0", value: "IDLE", index: 0 }],
      auxLabel: `${algo}${algo === "RR" ? ` (q=${q})` : ""} · Ready`,
    },
    highlights: [],
    variables: { algorithm: algo, processes: procs.length, quantum: q },
    metrics: { operations: 0 },
  });

  const rrQueue: string[] = [];
  const mlfqHigh: string[] = [];
  const mlfqLow: string[] = [];
  const arrived = new Set<string>();
  let currentPid: string | null = null;
  let sliceLeft = 0;
  let t = 0;
  let completed = 0;

  while (completed < procs.length && t < 40) {
    // Enqueue newly arrived
    procs.forEach((p) => {
      if (p.arrival <= t && !arrived.has(p.pid)) {
        arrived.add(p.pid);
        rrQueue.push(p.pid);
        mlfqHigh.push(p.pid);
      }
    });

    let chosen: CpuProcessInput | undefined;
    const ready = procs.filter((p) => p.arrival <= t && rem[p.pid] > 0);

    if (algo === "FCFS") {
      chosen = ready.sort((a, b) => a.arrival - b.arrival || a.pid.localeCompare(b.pid))[0];
    } else if (algo === "SJF") {
      if (currentPid && rem[currentPid] > 0) {
        chosen = procs.find((p) => p.pid === currentPid);
      } else {
        chosen = ready.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival)[0];
      }
    } else if (algo === "SRTF") {
      chosen = ready.sort((a, b) => rem[a.pid] - rem[b.pid] || a.arrival - b.arrival)[0];
    } else if (algo === "PRIORITY") {
      chosen = ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival)[0];
    } else if (algo === "RR") {
      if (!currentPid || rem[currentPid] === 0 || sliceLeft === 0) {
        if (currentPid && rem[currentPid] > 0) rrQueue.push(currentPid);
        while (rrQueue.length > 0 && rem[rrQueue[0]] === 0) rrQueue.shift();
        currentPid = rrQueue.shift() ?? null;
        sliceLeft = q;
      }
      chosen = procs.find((p) => p.pid === currentPid);
    } else if (algo === "MLFQ") {
      if (!currentPid || rem[currentPid] === 0 || sliceLeft === 0) {
        if (currentPid && rem[currentPid] > 0) mlfqLow.push(currentPid);
        while (mlfqHigh.length > 0 && rem[mlfqHigh[0]] === 0) mlfqHigh.shift();
        while (mlfqLow.length > 0 && rem[mlfqLow[0]] === 0) mlfqLow.shift();
        if (mlfqHigh.length > 0) {
          currentPid = mlfqHigh.shift()!;
          sliceLeft = q;
        } else {
          currentPid = mlfqLow.shift() ?? null;
          sliceLeft = q * 2;
        }
      }
      chosen = procs.find((p) => p.pid === currentPid);
    }

    if (!chosen) {
      timeline.push("IDLE");
      t++;
      continue;
    }

    if (!(chosen.pid in firstRun)) firstRun[chosen.pid] = t;
    currentPid = chosen.pid;
    rem[chosen.pid]--;
    sliceLeft--;
    timeline.push(`${chosen.pid}`);
    const tickEnd = t + 1;

    if (rem[chosen.pid] === 0) {
      finish[chosen.pid] = tickEnd;
      completed++;
    }

    const doneNow = rem[chosen.pid] === 0;
    steps.push({
      stepIndex: steps.length,
      title: `t=${t}..${tickEnd}: CPU executes ${chosen.pid}${doneNow ? " (DONE)" : ""}`,
      explanation: `${algo} selected ${chosen.pid} (remaining burst: ${rem[chosen.pid]}). ${
        doneNow
          ? `${chosen.pid} finished at t=${tickEnd}!`
          : `Ready queue: [${ready.filter((r) => r.pid !== chosen!.pid).map((r) => r.pid).join(", ") || "empty"}].`
      }`,
      activeCodeLines: doneNow ? [5, 6] : [3, 4],
      state: {
        elements: toEls(),
        windowRange: [timeline.length - 1, timeline.length - 1],
        auxLabel: `Gantt Chart (t=0..${tickEnd}) · Active: ${chosen.pid}`,
      },
      highlights: [
        ...timeline.slice(0, -1).map((_, idx) => ({ id: `el-${idx}`, role: "dim" as const })),
        {
          id: `el-${timeline.length - 1}`,
          role: doneNow ? "success" : "active",
          label: `t=${t}`,
        },
      ],
      variables: {
        time: tickEnd,
        running: chosen.pid,
        remaining: rem[chosen.pid],
        completed: `${completed}/${procs.length}`,
      },
      metrics: { operations: tickEnd },
    });

    t = tickEnd;
  }

  const avgWait = (
    procs.reduce((acc, p) => acc + ((finish[p.pid] ?? t) - p.arrival - p.burst), 0) /
    procs.length
  ).toFixed(2);
  const avgTurn = (
    procs.reduce((acc, p) => acc + ((finish[p.pid] ?? t) - p.arrival), 0) /
    procs.length
  ).toFixed(2);
  const avgResp = (
    procs.reduce((acc, p) => acc + ((firstRun[p.pid] ?? 0) - p.arrival), 0) /
    procs.length
  ).toFixed(2);

  steps.push({
    stepIndex: steps.length,
    title: `Schedule Complete · Avg Wait=${avgWait}`,
    explanation: `All ${procs.length} processes finished by t=${t}. Avg Waiting Time = ${avgWait}, Avg Turnaround = ${avgTurn}, Avg Response = ${avgResp}.`,
    activeCodeLines: [7],
    state: {
      elements: toEls(),
      auxLabel: `Avg Wait=${avgWait} | Turnaround=${avgTurn} | Response=${avgResp}`,
    },
    highlights: timeline.map((_, idx) => ({ id: `el-${idx}`, role: "success" })),
    variables: { avgWait, avgTurnaround: avgTurn, avgResponse: avgResp, totalTime: t },
    metrics: { operations: t },
  });

  return {
    id: `cpu-${algo.toLowerCase()}`,
    label: `${algo} CPU Scheduler`,
    complexity: { time: `Total ${t} ticks`, space: `${procs.length} PCBs` },
    code: [
      `// ${algo} CPU Scheduling Loop`,
      "while (remainingProcesses > 0) {",
      "  const next = selectFromReadyQueue(policy);",
      "  dispatchContextSwitch(next); // execute 1 tick",
      "  if (next.remaining === 0) markCompleted(next);",
      "  else if (quantumExpired) preemptToReadyQueue(next);",
      "}",
    ],
    steps,
  };
}

/* ---------------- 2. VIRTUAL MEMORY, PAGING & TLB ---------------- */

export type PagePolicy = "FIFO" | "LRU" | "OPTIMAL";

export function generatePagingTrace(
  rawRefs: number[],
  rawFrames: number,
  policy: PagePolicy
): VisualTrace<MatrixGridState> {
  const refs = (rawRefs.length > 0 ? rawRefs : [7, 0, 1, 2, 0, 3, 0, 4]).slice(0, 12);
  const frameCount = Math.max(2, Math.min(5, rawFrames));
  const frames: (number | null)[] = Array(frameCount).fill(null);
  const fifoQueue: number[] = [];
  const lastUsed = new Map<number, number>();
  const tlb = new Set<number>();

  const historyCols: (string | number)[][] = Array.from({ length: frameCount }, () => []);
  const steps: VisualStep<MatrixGridState>[] = [];
  let faults = 0;
  let tlbHits = 0;

  const buildMatrix = (activeStepIdx: number, lastStatus: string): MatrixGridState => {
    const colLabels = refs.slice(0, activeStepIdx + 1).map((p, idx) => `t${idx}:${p}`);
    const rowLabels = Array.from({ length: frameCount }, (_, f) => `Frame ${f}`);
    const cells: MatrixCell[] = [];
    for (let r = 0; r < frameCount; r++) {
      for (let c = 0; c <= activeStepIdx; c++) {
        cells.push({
          id: `cell-${r}-${c}`,
          row: r,
          col: c,
          value: historyCols[r][c] ?? "·",
        });
      }
    }
    return {
      rowLabels,
      colLabels,
      cells,
      summaryText: `${policy} | ${lastStatus} | Faults: ${faults}/${activeStepIdx + 1}`,
    };
  };

  refs.forEach((page, t) => {
    const existingIdx = frames.indexOf(page);
    const inTlb = tlb.has(page);
    let status = "";
    let changedFrame = existingIdx;

    if (existingIdx !== -1) {
      if (inTlb) tlbHits++;
      else tlb.add(page);
      status = inTlb ? `TLB HIT (Page ${page})` : `Page Table HIT (${page})`;
    } else {
      faults++;
      const emptyIdx = frames.indexOf(null);
      if (emptyIdx !== -1) {
        frames[emptyIdx] = page;
        fifoQueue.push(page);
        changedFrame = emptyIdx;
        status = `PAGE FAULT -> Load ${page} into Frame ${emptyIdx}`;
      } else {
        let victimPage = frames[0]!;
        if (policy === "FIFO") {
          victimPage = fifoQueue.shift()!;
        } else if (policy === "LRU") {
          let oldestT = Infinity;
          frames.forEach((fp) => {
            const u = lastUsed.get(fp!) ?? -1;
            if (u < oldestT) {
              oldestT = u;
              victimPage = fp!;
            }
          });
        } else {
          // OPTIMAL: farthest next use
          let farthest = -1;
          frames.forEach((fp) => {
            const nextUse = refs.slice(t + 1).indexOf(fp!);
            const dist = nextUse === -1 ? Infinity : nextUse;
            if (dist > farthest) {
              farthest = dist;
              victimPage = fp!;
            }
          });
        }
        const vIdx = frames.indexOf(victimPage);
        frames[vIdx] = page;
        tlb.delete(victimPage);
        fifoQueue.push(page);
        changedFrame = vIdx;
        status = `PAGE FAULT -> Evict ${victimPage}, Load ${page}`;
      }
      if (tlb.size >= 2) {
        const first = tlb.values().next().value;
        if (first !== undefined) tlb.delete(first);
      }
      tlb.add(page);
    }

    lastUsed.set(page, t);
    for (let r = 0; r < frameCount; r++) {
      historyCols[r].push(frames[r] === null ? "·" : frames[r]!);
    }

    const hit = existingIdx !== -1;
    steps.push({
      stepIndex: steps.length,
      title: `Ref Page ${page}: ${hit ? "HIT" : "PAGE FAULT"}`,
      explanation: `${status}. TLB holds [${Array.from(tlb).join(", ")}]. Total faults = ${faults}.`,
      activeCodeLines: hit ? [2, 3] : [4, 5, 6],
      state: buildMatrix(t, status),
      highlights: [
        {
          id: `cell-${changedFrame}-${t}`,
          role: hit ? "success" : "mutate",
          label: hit ? "HIT" : "FAULT",
        },
      ],
      variables: {
        step: t,
        page,
        hit,
        faults,
        tlbHits,
        faultRate: `${Math.round((faults / (t + 1)) * 100)}%`,
      },
      metrics: { operations: t + 1 },
    });
  });

  return {
    id: `paging-${policy.toLowerCase()}`,
    label: `Virtual Memory Paging (${policy})`,
    complexity: { time: `${faults} Page Faults`, space: `${frameCount} Physical Frames` },
    code: [
      `// Virtual -> Physical Translation (${policy})`,
      "if (tlb.has(page)) return tlbHit(page);",
      "if (frames.includes(page)) return pageTableHit(page);",
      "// Page Fault: OS traps to disk",
      `const victim = selectVictim('${policy}');`,
      "evict(victim); loadIntoFrame(page); updateTLB(page);",
    ],
    steps,
  };
}

/* ---------------- 3. CONCURRENCY & DEADLOCK RESOURCE GRAPH ---------------- */

export function generateDeadlockTrace(preventDeadlock: boolean): VisualTrace<TreeGraphState> {
  const nodes: GraphNodeItem[] = [
    { id: "T1", label: "Thread 1", x: 160, y: 170, distance: "Worker A" },
    { id: "T2", label: "Thread 2", x: 520, y: 170, distance: "Worker B" },
    { id: "M1", label: "Mutex A", x: 340, y: 65, distance: "Resource" },
    { id: "M2", label: "Mutex B", x: 340, y: 275, distance: "Resource" },
  ];

  const steps: VisualStep<TreeGraphState>[] = [
    {
      stepIndex: 0,
      title: "T1 Locks Mutex A; T2 Acquires First Lock",
      explanation: preventDeadlock
        ? "Lock Ordering Rule (A before B): T1 acquires Mutex A, while T2 also requests Mutex A first instead of grabbing B out of order."
        : "T1 acquires Mutex A. Concurrently, T2 acquires Mutex B (opposite lock order!).",
      activeCodeLines: [1, 2],
      state: {
        nodes,
        edges: preventDeadlock
          ? [{ id: "e-m1t1", from: "M1", to: "T1", directed: true }]
          : [
              { id: "e-m1t1", from: "M1", to: "T1", directed: true },
              { id: "e-m2t2", from: "M2", to: "T2", directed: true },
            ],
        activeEdgeIds: preventDeadlock ? ["e-m1t1"] : ["e-m1t1", "e-m2t2"],
        frontierTitle: "Lock Ownership",
        frontierItems: preventDeadlock ? ["Mutex A -> T1"] : ["Mutex A -> T1", "Mutex B -> T2"],
        visitedOrder: [],
      },
      highlights: [
        { id: "T1", role: "active", label: "holds A" },
        { id: "M1", role: "success", label: "locked" },
        ...(preventDeadlock
          ? [{ id: "T2", role: "compare" as const, label: "wants A" }]
          : [
              { id: "T2", role: "active" as const, label: "holds B" },
              { id: "M2", role: "success" as const, label: "locked" },
            ]),
      ],
      variables: { policy: preventDeadlock ? "Ordered Locks (A -> B)" : "Unordered Locks", deadlock: false },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 1,
      title: preventDeadlock
        ? "T1 Finishes A -> B Safely; T2 Proceeds Next"
        : "DEADLOCK CYCLE: T1 -> Mutex B -> T2 -> Mutex A -> T1",
      explanation: preventDeadlock
        ? "Because both threads acquire Mutex A before Mutex B, no circular wait can form! T1 acquires B, completes, and releases both locks for T2."
        : "Circular Wait! T1 holds Mutex A and blocks waiting for Mutex B; T2 holds Mutex B and blocks waiting for Mutex A forever.",
      activeCodeLines: preventDeadlock ? [3, 4] : [3],
      state: {
        nodes,
        edges: preventDeadlock
          ? [
              { id: "e-m1t2", from: "M1", to: "T2", directed: true },
              { id: "e-m2t2", from: "M2", to: "T2", directed: true },
            ]
          : [
              { id: "e-m1t1", from: "M1", to: "T1", directed: true },
              { id: "e-t1m2", from: "T1", to: "M2", directed: true },
              { id: "e-m2t2", from: "M2", to: "T2", directed: true },
              { id: "e-t2m1", from: "T2", to: "M1", directed: true },
            ],
        activeEdgeIds: preventDeadlock ? ["e-m1t2", "e-m2t2"] : ["e-t1m2", "e-t2m1"],
        frontierTitle: preventDeadlock ? "Cycle Check" : "Circular Wait Cycle",
        frontierItems: preventDeadlock ? ["No cycle! Safe execution"] : ["T1 -> B -> T2 -> A -> T1"],
        visitedOrder: preventDeadlock ? ["T1 Done", "T2 Running"] : ["DEADLOCKED"],
      },
      highlights: nodes.map((n) => ({
        id: n.id,
        role: preventDeadlock ? "success" : "error",
        label: preventDeadlock ? "safe" : "blocked",
      })),
      variables: {
        deadlock: !preventDeadlock,
        coffmanConditions: preventDeadlock ? "Circular Wait Broken" : "All 4 Active",
      },
      metrics: { operations: 2 },
    },
  ];

  return {
    id: preventDeadlock ? "deadlock-free" : "deadlock-cycle",
    label: preventDeadlock ? "Ordered Lock Prevention" : "Deadlock Resource Cycle",
    complexity: { time: "Resource Allocation Graph", space: "4 Coffman Conditions" },
    code: preventDeadlock
      ? [
          "// Safe: Global Lock Ordering (always lock A before B)",
          "lock(mutexA);",
          "lock(mutexB);",
          "// critical section runs safely -> unlock(B), unlock(A)",
        ]
      : [
          "// Thread 1: lock(A); lock(B);  // Opposite order!",
          "// Thread 2: lock(B); lock(A);",
          "// Cycle T1 -> B -> T2 -> A -> T1 stalls forever!",
        ],
    steps,
  };
}
