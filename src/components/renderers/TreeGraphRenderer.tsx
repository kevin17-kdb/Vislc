"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type {
  HighlightRole,
  TreeGraphState,
  VisualHighlight,
} from "@/lib/viz/types";

interface TreeGraphRendererProps {
  state: TreeGraphState;
  highlights: VisualHighlight[];
  zoom?: number;
}

const NODE_COLORS: Record<
  HighlightRole,
  { fill: string; stroke: string; text: string }
> = {
  active: {
    fill: "rgba(34,211,238,0.22)",
    stroke: "#22d3ee",
    text: "#f1f5f9",
  },
  compare: {
    fill: "rgba(167,139,250,0.24)",
    stroke: "#a78bfa",
    text: "#f1f5f9",
  },
  success: {
    fill: "rgba(52,211,153,0.22)",
    stroke: "#34d399",
    text: "#ecfdf5",
  },
  mutate: {
    fill: "rgba(251,191,36,0.22)",
    stroke: "#fbbf24",
    text: "#fffbeb",
  },
  error: {
    fill: "rgba(251,113,133,0.22)",
    stroke: "#fb7185",
    text: "#fff1f2",
  },
  dim: {
    fill: "rgba(255,255,255,0.05)",
    stroke: "rgba(148,163,184,0.35)",
    text: "#94a3b8",
  },
};

export function TreeGraphRenderer({
  state,
  highlights,
  zoom = 1,
}: TreeGraphRendererProps) {
  const {
    nodes,
    edges,
    activeEdgeIds = [],
    frontierTitle,
    frontierItems,
    visitedOrder,
  } = state;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="w-full flex flex-col gap-4 py-3 px-2">
      <div className="w-full overflow-x-auto flex justify-center">
        <svg
          viewBox="0 0 680 340"
          className="w-full max-w-[680px] h-[270px] sm:h-[310px] transition-transform origin-center"
          style={{ transform: `scale(${zoom})` }}
        >
          {/* Edges */}
          {edges.map((edge) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;
            const isActive = activeEdgeIds.includes(edge.id);

            return (
              <g key={edge.id}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isActive ? "#22d3ee" : "rgba(148,163,184,0.32)"}
                  strokeWidth={isActive ? 3.5 : 2}
                  strokeDasharray={isActive ? "6 4" : undefined}
                />
                {edge.weight !== undefined && (
                  <text
                    x={(from.x + to.x) / 2}
                    y={(from.y + to.y) / 2 - 6}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {edge.weight}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const hl = highlights.find((h) => h.id === node.id);
            const palette = hl ? NODE_COLORS[hl.role] : NODE_COLORS.dim;

            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={24}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={2.5}
                />
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  fill={palette.text}
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {node.label}
                </text>

                {node.orderBadge !== undefined && (
                  <g transform={`translate(${node.x + 17}, ${node.y - 18})`}>
                    <circle r={9} fill="#34d399" />
                    <text
                      y={3.5}
                      textAnchor="middle"
                      fill="#052e16"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {node.orderBadge}
                    </text>
                  </g>
                )}

                {node.distance !== undefined && (
                  <text
                    x={node.x}
                    y={node.y + 39}
                    textAnchor="middle"
                    fill="#22d3ee"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    d={node.distance}
                  </text>
                )}

                {hl?.label && (
                  <text
                    x={node.x}
                    y={node.y - 31}
                    textAnchor="middle"
                    fill={palette.stroke}
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    {hl.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Frontier (Queue / Stack) & Visited Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-black/20 border border-[var(--glass-border)] p-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-amber)] mb-2">
            {frontierTitle}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 min-h-[28px]">
            {frontierItems.length === 0 ? (
              <span className="text-xs font-mono text-[var(--text-muted)]">empty</span>
            ) : (
              frontierItems.map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-mono border",
                    idx === 0
                      ? "bg-cyan-400/15 border-cyan-400/40 text-[var(--accent-cyan)]"
                      : "bg-white/5 border-[var(--glass-border)] text-[var(--text-primary)]"
                  )}
                >
                  {item}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl bg-black/20 border border-[var(--glass-border)] p-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-emerald)] mb-2">
            Visited Order
          </div>
          <div className="flex flex-wrap items-center gap-1.5 min-h-[28px]">
            {visitedOrder.length === 0 ? (
              <span className="text-xs font-mono text-[var(--text-muted)]">none yet</span>
            ) : (
              visitedOrder.map((id, idx) => (
                <span
                  key={`${id}-${idx}`}
                  className="px-2 py-1 rounded-lg text-xs font-mono bg-emerald-400/15 border border-emerald-400/35 text-[var(--accent-emerald)]"
                >
                  {idx + 1}. {id}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
