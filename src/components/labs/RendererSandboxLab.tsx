"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  generateLinkedStructureTrace,
  generateSystemFlowPreviewTrace,
  type LinkedOp,
} from "@/lib/algorithms/sandboxTraces";
import type { LinkedStructureKind } from "@/lib/viz/types";
import { getLabMeta } from "@/lib/curriculum";
import { LinkedStructureRenderer } from "@/components/renderers/LinkedStructureRenderer";
import { SystemFlowRenderer } from "@/components/renderers/SystemFlowRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

export function RendererSandboxLab() {
  const meta = getLabMeta("renderer-sandbox")!;
  const [tab, setTab] = useState<"linked" | "system">("linked");
  const [kind, setKind] = useState<LinkedStructureKind>("linked-list");
  const [pushInput, setPushInput] = useState("42");
  const [ops, setOps] = useState<LinkedOp[]>([
    { type: "push", value: "24" },
    { type: "push", value: "36" },
    { type: "pop" },
  ]);
  const [simulateOutage, setSimulateOutage] = useState(false);

  const linkedTrace = useMemo(
    () => generateLinkedStructureTrace(kind, ["10", "18"], ops),
    [kind, ops]
  );

  const systemTrace = useMemo(
    () => generateSystemFlowPreviewTrace(simulateOutage),
    [simulateOutage]
  );

  const addPushOp = () => {
    const val = pushInput.trim() || String(Math.floor(Math.random() * 90) + 10);
    setOps((prev) => [...prev, { type: "push", value: val }]);
    setPushInput(String(Math.floor(Math.random() * 90) + 10));
  };

  const addPopOp = () => {
    setOps((prev) => [...prev, { type: "pop" }]);
  };

  if (tab === "system") {
    return (
      <VizWorkspace
        title={meta.title}
        subtitle={meta.subtitle}
        keyTakeaway={meta.keyTakeaway}
        primaryTrace={systemTrace}
        renderCanvas={(step) => (
          <SystemFlowRenderer state={step.state} highlights={step.highlights} />
        )}
        controlsSlot={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center p-0.5 rounded-xl glass-chip">
              <button
                type="button"
                onClick={() => setTab("linked")}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)]"
              >
                Linked Memory Structures
              </button>
              <button
                type="button"
                onClick={() => setTab("system")}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-400/20 text-[var(--accent-cyan)]"
              >
                Distributed System Flow
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSimulateOutage((v) => !v)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors",
                simulateOutage
                  ? "bg-rose-400/20 border-rose-400/45 text-[var(--accent-rose)]"
                  : "bg-emerald-400/15 border-emerald-400/35 text-[var(--accent-emerald)]"
              )}
            >
              {simulateOutage ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" /> Cache Outage Active (Click to Heal)
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Healthy Cache (Click to Simulate Failure)
                </>
              )}
            </button>
          </div>
        }
      />
    );
  }

  return (
    <VizWorkspace
      title={meta.title}
      subtitle={meta.subtitle}
      keyTakeaway={meta.keyTakeaway}
      primaryTrace={linkedTrace}
      renderCanvas={(step, zoom) => (
        <LinkedStructureRenderer
          state={step.state}
          highlights={step.highlights}
          zoom={zoom}
        />
      )}
      controlsSlot={
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-0.5 rounded-xl glass-chip">
            <button
              type="button"
              onClick={() => setTab("linked")}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-400/20 text-[var(--accent-cyan)]"
            >
              Linked Memory Structures
            </button>
            <button
              type="button"
              onClick={() => setTab("system")}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)]"
            >
              Distributed System Flow
            </button>
          </div>

          <div className="flex items-center p-0.5 rounded-xl glass-chip">
            {(["linked-list", "stack", "queue"] as LinkedStructureKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-mono uppercase",
                  kind === k
                    ? "bg-violet-400/25 text-[var(--accent-violet)]"
                    : "text-[var(--text-muted)]"
                )}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              maxLength={6}
              value={pushInput}
              onChange={(e) => setPushInput(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono text-[var(--text-primary)] w-16"
            />
            <button
              type="button"
              onClick={addPushOp}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-400/15 border border-emerald-400/35 text-xs font-mono text-[var(--accent-emerald)]"
            >
              <Plus className="w-3.5 h-3.5" /> Push
            </button>
            <button
              type="button"
              onClick={addPopOp}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-400/15 border border-rose-400/35 text-xs font-mono text-[var(--accent-rose)]"
            >
              <Trash2 className="w-3.5 h-3.5" /> Pop
            </button>
          </div>
        </div>
      }
    />
  );
}
