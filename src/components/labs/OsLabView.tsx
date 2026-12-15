"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_PROCESSES,
  generateCpuSchedulingTrace,
  generateDeadlockTrace,
  generatePagingTrace,
  type CpuAlgo,
  type CpuProcessInput,
  type PagePolicy,
} from "@/lib/systems/osSimulators";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { MatrixGridRenderer } from "@/components/renderers/MatrixGridRenderer";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

type OsTab = "cpu" | "paging" | "deadlock";

export function OsLabView() {
  const [tab, setTab] = useState<OsTab>("cpu");

  // CPU Scheduling state
  const [algo, setAlgo] = useState<CpuAlgo>("RR");
  const [quantum, setQuantum] = useState(2);
  const [procs, setProcs] = useState<CpuProcessInput[]>(DEFAULT_PROCESSES);

  // Paging state
  const [pageRefsText, setPageRefsText] = useState("7, 0, 1, 2, 0, 3, 0, 4, 2, 3");
  const [frameCount, setFrameCount] = useState(3);
  const [pagePolicy, setPagePolicy] = useState<PagePolicy>("LRU");

  // Deadlock state
  const [preventDeadlock, setPreventDeadlock] = useState(false);

  const cpuTrace = useMemo(
    () => generateCpuSchedulingTrace(procs, algo, quantum),
    [procs, algo, quantum]
  );

  const pagingTrace = useMemo(() => {
    const refs = pageRefsText
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return generatePagingTrace(refs, frameCount, pagePolicy);
  }, [pageRefsText, frameCount, pagePolicy]);

  const deadlockTrace = useMemo(
    () => generateDeadlockTrace(preventDeadlock),
    [preventDeadlock]
  );

  const tabBar = (
    <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[var(--glass-border)]">
      {(
        [
          ["cpu", "CPU Scheduling (Gantt)"],
          ["paging", "Virtual Memory & TLB"],
          ["deadlock", "Deadlocks & Lock Ordering"],
        ] as [OsTab, string][]
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setTab(id)}
          className={cn(
            "px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors",
            tab === id
              ? "bg-cyan-400/20 border-cyan-400/45 text-[var(--accent-cyan)]"
              : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (tab === "cpu") {
    return (
      <VizWorkspace
        title="Operating Systems · CPU Scheduling Simulator"
        subtitle="Add/edit processes and watch FCFS, SJF, SRTF, Round Robin, Priority, and MLFQ execute tick-by-tick."
        keyTakeaway="Preemptive schedulers (SRTF, RR, MLFQ) improve interactive response time at the cost of context-switch overhead."
        primaryTrace={cpuTrace}
        renderCanvas={(step, zoom) => (
          <ArrayPointerRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-2">
              {(["FCFS", "SJF", "SRTF", "RR", "PRIORITY", "MLFQ"] as CpuAlgo[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAlgo(a)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-mono border",
                    algo === a
                      ? "bg-violet-400/25 border-violet-400/50 text-[var(--accent-violet)] font-semibold"
                      : "glass-chip text-[var(--text-secondary)]"
                  )}
                >
                  {a}
                </button>
              ))}
              {(algo === "RR" || algo === "MLFQ") && (
                <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)] ml-2">
                  Quantum:
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={quantum}
                    onChange={(e) => setQuantum(Number(e.target.value) || 2)}
                    className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-14 text-xs"
                  />
                </label>
              )}
            </div>

            {/* Process Editor */}
            <div className="flex flex-wrap items-center gap-2">
              {procs.map((p, idx) => (
                <div
                  key={p.pid}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-[11px] font-mono"
                >
                  <span className="text-[var(--accent-cyan)] font-bold">{p.pid}</span>
                  <label className="text-[var(--text-muted)]">
                    a:
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={p.arrival}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setProcs((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, arrival: val } : x))
                        );
                      }}
                      className="w-9 ml-1 bg-transparent border-b border-white/20 text-[var(--text-primary)]"
                    />
                  </label>
                  <label className="text-[var(--text-muted)]">
                    b:
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={p.burst}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 1;
                        setProcs((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, burst: val } : x))
                        );
                      }}
                      className="w-9 ml-1 bg-transparent border-b border-white/20 text-[var(--text-primary)]"
                    />
                  </label>
                  {procs.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setProcs((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[var(--accent-rose)] ml-1"
                      aria-label={`Remove ${p.pid}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              {procs.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    setProcs((prev) => [
                      ...prev,
                      {
                        pid: `P${prev.length + 1}`,
                        arrival: prev.length,
                        burst: 3,
                        priority: 2,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl glass-chip text-xs text-[var(--accent-emerald)]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Process
                </button>
              )}
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "paging") {
    return (
      <VizWorkspace
        title="Operating Systems · Virtual Memory, TLB & Page Replacement"
        subtitle="Compare FIFO, LRU, and Optimal page replacement on custom reference strings and physical frame counts."
        keyTakeaway="LRU approximates Optimal by exploiting temporal locality; Belady's Anomaly only happens in FIFO, never in LRU or Optimal."
        primaryTrace={pagingTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center p-0.5 rounded-xl glass-chip">
                {(["FIFO", "LRU", "OPTIMAL"] as PagePolicy[]).map((pol) => (
                  <button
                    key={pol}
                    type="button"
                    onClick={() => setPagePolicy(pol)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-mono",
                      pagePolicy === pol
                        ? "bg-violet-400/25 text-[var(--accent-violet)] font-semibold"
                        : "text-[var(--text-muted)]"
                    )}
                  >
                    {pol}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Pages:
                <input
                  type="text"
                  value={pageRefsText}
                  onChange={(e) => setPageRefsText(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-56"
                />
              </label>

              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Frames:
                <input
                  type="number"
                  min={2}
                  max={5}
                  value={frameCount}
                  onChange={(e) => setFrameCount(Number(e.target.value) || 3)}
                  className="px-2 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-14"
                />
              </label>
            </div>
          </div>
        }
      />
    );
  }

  return (
    <VizWorkspace
      title="Operating Systems · Concurrency & Deadlock Resource Graph"
      subtitle="Observe a circular wait deadlock between two threads and break it immediately using global lock ordering."
      keyTakeaway="Deadlock requires Mutual Exclusion, Hold-and-Wait, No Preemption, and Circular Wait — breaking any single condition prevents deadlock."
      primaryTrace={deadlockTrace}
      renderCanvas={(step, zoom) => (
        <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
      )}
      controlsSlot={
        <div className="space-y-3">
          {tabBar}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreventDeadlock(false)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-medium border",
                !preventDeadlock
                  ? "bg-rose-400/20 border-rose-400/45 text-[var(--accent-rose)]"
                  : "glass-chip text-[var(--text-secondary)]"
              )}
            >
              Simulate Deadlock (Opposite Lock Order)
            </button>
            <button
              type="button"
              onClick={() => setPreventDeadlock(true)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-medium border",
                preventDeadlock
                  ? "bg-emerald-400/20 border-emerald-400/45 text-[var(--accent-emerald)]"
                  : "glass-chip text-[var(--text-secondary)]"
              )}
            >
              Apply Lock Ordering Fix (A -&gt; B)
            </button>
          </div>
        </div>
      }
    />
  );
}
