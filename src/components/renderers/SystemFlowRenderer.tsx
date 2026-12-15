"use client";

import React, { useMemo } from "react";
import {
  Background,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { cn } from "@/lib/utils";
import type {
  SystemFlowNodeItem,
  SystemFlowState,
  VisualHighlight,
} from "@/lib/viz/types";

interface SystemFlowRendererProps {
  state: SystemFlowState;
  highlights: VisualHighlight[];
}

type GlassFlowNodeData = SystemFlowNodeItem & {
  highlightLabel?: string;
  [key: string]: unknown;
};

const STATUS_STYLE: Record<SystemFlowNodeItem["status"], string> = {
  healthy: "border-emerald-400/45 bg-emerald-400/10",
  busy: "border-amber-400/60 bg-amber-400/15",
  degraded: "border-amber-400/60 bg-amber-400/15",
  down: "border-rose-400/75 bg-rose-400/20",
};

const STATUS_DOT: Record<SystemFlowNodeItem["status"], string> = {
  healthy: "bg-emerald-400",
  busy: "bg-amber-400",
  degraded: "bg-amber-400",
  down: "bg-rose-400",
};

function GlassFlowNode({ data }: NodeProps<Node<GlassFlowNodeData>>) {
  return (
    <div
      className={cn(
        "rounded-xl border backdrop-blur-xl px-3.5 py-2.5 min-w-[145px] shadow-lg",
        STATUS_STYLE[data.status]
      )}
    >
      <Handle type="target" position={Position.Left} className="!bg-cyan-400" />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
          {data.kind}
        </span>
        <span className={cn("w-2 h-2 rounded-full", STATUS_DOT[data.status])} />
      </div>
      <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
        {data.label}
      </div>
      {data.subtitle && (
        <div className="text-[10px] text-[var(--text-secondary)]">
          {data.subtitle}
        </div>
      )}
      <div className="flex items-center justify-between gap-2 mt-1.5">
        {data.metricLabel && (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/30 text-[var(--accent-cyan)]">
            {data.metricLabel}
          </span>
        )}
        {data.highlightLabel && (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-400/25 text-[var(--accent-violet)] font-bold">
            {data.highlightLabel}
          </span>
        )}
      </div>
      <Handle type="source" position={Position.Right} className="!bg-cyan-400" />
    </div>
  );
}

const nodeTypes = { glassFlow: GlassFlowNode };

export function SystemFlowRenderer({
  state,
  highlights,
}: SystemFlowRendererProps) {
  const nodes: Node<GlassFlowNodeData>[] = useMemo(
    () =>
      state.nodes.map((n) => ({
        id: n.id,
        type: "glassFlow",
        position: { x: n.x, y: n.y },
        data: {
          ...n,
          highlightLabel: highlights.find((h) => h.id === n.id)?.label,
        },
        draggable: true,
      })),
    [state.nodes, highlights]
  );

  const edges: Edge[] = useMemo(
    () =>
      state.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: Boolean(e.animated),
        style: {
          stroke: e.animated ? "#22d3ee" : "rgba(148,163,184,0.45)",
          strokeWidth: e.animated ? 2.5 : 1.5,
        },
        labelStyle: {
          fill: "#e2e8f0",
          fontSize: 10,
          fontFamily: "monospace",
        },
        labelBgStyle: {
          fill: "#0f172a",
          fillOpacity: 0.85,
        },
      })),
    [state.edges]
  );

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-mono text-[var(--accent-amber)]">
          Educational Simulation · Drag nodes to inspect topology
        </span>
        <div className="flex items-center gap-2 text-[11px] font-mono">
          {state.throughputRps !== undefined && (
            <span className="px-2 py-0.5 rounded-md glass-chip text-[var(--accent-emerald)]">
              {state.throughputRps} req/s
            </span>
          )}
          {state.avgLatencyMs !== undefined && (
            <span className="px-2 py-0.5 rounded-md glass-chip text-[var(--accent-cyan)]">
              p95: {state.avgLatencyMs}ms
            </span>
          )}
        </div>
      </div>

      <div className="w-full h-[320px] rounded-xl overflow-hidden border border-[var(--glass-border)] bg-black/25">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background color="rgba(148,163,184,0.12)" gap={20} />
        </ReactFlow>
      </div>
    </div>
  );
}
