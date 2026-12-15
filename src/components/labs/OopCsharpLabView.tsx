"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  generateCsharpAsyncDiTrace,
  generateLinqPipelineTrace,
  generateVTableDispatchTrace,
} from "@/lib/systems/oopCsharpSimulators";
import { ArrayPointerRenderer } from "@/components/renderers/ArrayPointerRenderer";
import { SystemFlowRenderer } from "@/components/renderers/SystemFlowRenderer";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";
import { OopObjectSandbox } from "./OopObjectSandbox";

type OopTab = "objects" | "vtable" | "linq" | "async" | "di";

export function OopCsharpLabView() {
  const [tab, setTab] = useState<OopTab>("objects");
  const [runtimeKind, setRuntimeKind] = useState<"Circle" | "Rectangle">("Circle");
  const [linqNumsText, setLinqNumsText] = useState("4, 15, 8, 22, 12, 30, 19");
  const [linqThreshold, setLinqThreshold] = useState(10);
  const [linqTake, setLinqTake] = useState(2);

  const vtableTrace = useMemo(
    () => generateVTableDispatchTrace(runtimeKind),
    [runtimeKind]
  );
  const linqTrace = useMemo(() => {
    const nums = linqNumsText
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return generateLinqPipelineTrace(nums, linqThreshold, linqTake);
  }, [linqNumsText, linqThreshold, linqTake]);
  const asyncTrace = useMemo(() => generateCsharpAsyncDiTrace("async"), []);
  const diTrace = useMemo(() => generateCsharpAsyncDiTrace("di"), []);

  const tabBar = (
    <div className="flex flex-wrap items-center gap-1.5 pb-2">
      {(
        [
          ["objects", "Interactive OOP & Memory"],
          ["vtable", "VTable Dynamic Dispatch"],
          ["linq", "C# LINQ Deferred Pipeline"],
          ["async", "C# async/await State Machine"],
          ["di", "ASP.NET Core DI Lifetimes"],
        ] as [OopTab, string][]
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setTab(id)}
          className={cn(
            "px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors",
            tab === id
              ? "bg-sky-400/20 border-sky-400/45 text-[var(--accent-cyan)]"
              : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (tab === "objects") {
    return (
      <div className="space-y-6">
        <div className="space-y-2 border-b border-[var(--glass-border)] pb-4">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            OOP, Memory &amp; C# / .NET Laboratory
          </h1>
          <p className="text-[16px] text-[var(--text-secondary)] max-w-3xl">
            Spawn live objects on the heap, call methods like <code className="font-mono text-[var(--accent-cyan)]">carA.accelerate()</code>, test encapsulation barriers, and compare C++ vs C# vs Python memory semantics.
          </p>
          <div className="pt-2">{tabBar}</div>
        </div>
        <OopObjectSandbox />
      </div>
    );
  }

  if (tab === "vtable") {
    return (
      <VizWorkspace
        title="OOP & C#/.NET · Polymorphism & VTable Dynamic Dispatch"
        subtitle="Watch how `Shape s = new Circle(); s.Area()` resolves at runtime through the object's MethodTable pointer."
        keyTakeaway="Virtual method dispatch enables Open/Closed extensibility: callers depend only on the base Shape contract while runtime VTables pick the concrete override."
        primaryTrace={vtableTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[var(--text-secondary)]">
                Runtime Instance:
              </span>
              {(["Circle", "Rectangle"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setRuntimeKind(k)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-mono border",
                    runtimeKind === k
                      ? "bg-violet-400/25 border-violet-400/50 text-[var(--accent-violet)]"
                      : "glass-chip text-[var(--text-secondary)]"
                  )}
                >
                  new {k}()
                </button>
              ))}
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "linq") {
    return (
      <VizWorkspace
        title="C# / .NET · LINQ Deferred Execution Pipeline"
        subtitle="Watch elements stream lazily through .Where().Select().Take() and short-circuit immediately once Take(k) finishes."
        keyTakeaway="LINQ queries compose iterators without allocating intermediate lists; execution starts only on materialization and stops early on Take(k) or First()."
        primaryTrace={linqTrace}
        renderCanvas={(step, zoom) => (
          <ArrayPointerRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Input:
                <input
                  type="text"
                  value={linqNumsText}
                  onChange={(e) => setLinqNumsText(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-48"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Where &gt;
                <input
                  type="number"
                  value={linqThreshold}
                  onChange={(e) => setLinqThreshold(Number(e.target.value) || 0)}
                  className="px-2 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-16"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Take:
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={linqTake}
                  onChange={(e) => setLinqTake(Number(e.target.value) || 1)}
                  className="px-2 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-14"
                />
              </label>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "async") {
    return (
      <VizWorkspace
        title="C# / .NET · async/await State Machine & ThreadPool"
        subtitle="See why `await` does NOT block a thread — freeing Thread #1 during I/O wait and resuming continuation on Thread #2."
        keyTakeaway="Async/await scales server throughput by releasing ThreadPool threads back during network/disk waits instead of parking them idle."
        primaryTrace={asyncTrace}
        renderCanvas={(step) => (
          <SystemFlowRenderer state={step.state} highlights={step.highlights} />
        )}
        controlsSlot={tabBar}
      />
    );
  }

  return (
    <VizWorkspace
      title="C# / .NET · ASP.NET Core Dependency Injection Lifetimes"
      subtitle="Trace how Transient, Scoped, and Singleton registrations share or recreate instances across concurrent HTTP requests."
      keyTakeaway="Never inject a Scoped service (like EF Core DbContext) directly into a Singleton — it causes captive dependency bugs!"
      primaryTrace={diTrace}
      renderCanvas={(step) => (
        <SystemFlowRenderer state={step.state} highlights={step.highlights} />
      )}
      controlsSlot={tabBar}
    />
  );
}
