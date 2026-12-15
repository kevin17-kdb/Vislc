"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import type {
  HighlightRole,
  MatrixGridState,
  VisualHighlight,
} from "@/lib/viz/types";

interface MatrixGridRendererProps {
  state: MatrixGridState;
  highlights: VisualHighlight[];
  zoom?: number;
}

const GAP = 8;
const LABEL_ROW_H = 34;

const ROLE_CELL: Record<HighlightRole, string> = {
  active:
    "border-cyan-400/75 bg-cyan-400/15 text-[var(--text-primary)] shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)]",
  compare:
    "border-violet-400/70 bg-violet-400/15 text-[var(--text-primary)]",
  success:
    "border-emerald-400/75 bg-emerald-400/15 text-[var(--accent-emerald)] shadow-[0_0_20px_-6px_rgba(52,211,153,0.5)]",
  mutate:
    "border-amber-400/75 bg-amber-400/15 text-[var(--accent-amber)]",
  error:
    "border-rose-400/75 bg-rose-400/15 text-[var(--accent-rose)]",
  dim: "border-white/5 bg-white/[0.02] text-[var(--text-muted)]",
};

export function MatrixGridRenderer({
  state,
  highlights,
  zoom = 1,
}: MatrixGridRendererProps) {
  const { rowLabels, colLabels, cells, dependencies = [], summaryText } = state;
  const rows = rowLabels.length;
  const cols = colLabels.length;

  const layout = useMemo(() => {
    const maxRowLabelLen = Math.max(2, ...rowLabels.map((l) => l.length));
    const labelColW = Math.min(130, Math.max(64, maxRowLabelLen * 8 + 20));

    const colWidths = colLabels.map((header, c) => {
      const colCells = cells.filter((cell) => cell.col === c);
      const maxLen = Math.max(
        header.length,
        ...colCells.map((cell) => String(cell.value).length)
      );
      // Adaptive column width: compact squares for DP matrices, generous fluid columns for SQL/Memory/MVCC tables
      return Math.min(220, Math.max(58, maxLen * 8.2 + 28));
    });

    const hasWideText = colWidths.some((w) => w > 78);

    const rowH = hasWideText ? 58 : 46;
    const colOffsets: number[] = [];
    let cursorX = labelColW + GAP;
    for (let c = 0; c < cols; c++) {
      colOffsets.push(cursorX);
      cursorX += colWidths[c] + GAP;
    }

    const totalWidth = cursorX;
    const totalHeight = LABEL_ROW_H + GAP + rows * (rowH + GAP);

    return { labelColW, colWidths, colOffsets, rowH, totalWidth, totalHeight, hasWideText };
  }, [rowLabels, colLabels, cells, rows, cols]);

  const cellCenter = (r: number, c: number) => ({
    x: (layout.colOffsets[c] ?? 0) + (layout.colWidths[c] ?? 58) / 2,
    y: LABEL_ROW_H + GAP + r * (layout.rowH + GAP) + layout.rowH / 2,
  });

  return (
    <div className="w-full flex flex-col items-center gap-4 py-4 px-2 overflow-x-auto">
      {summaryText && (
        <div className="px-4 py-1.5 rounded-full glass-chip text-xs font-mono text-[var(--accent-cyan)] text-center max-w-full">
          {summaryText}
        </div>
      )}

      <div
        className="relative origin-top-center transition-transform duration-200"
        style={{
          width: layout.totalWidth,
          height: layout.totalHeight,
          transform: `scale(${zoom})`,
        }}
      >
        {/* Column Headers */}
        {colLabels.map((label, c) => (
          <div
            key={`col-${c}`}
            style={{
              left: layout.colOffsets[c],
              top: 0,
              width: layout.colWidths[c],
              height: LABEL_ROW_H,
            }}
            className="absolute flex items-center justify-center px-1.5 text-[11px] font-mono font-semibold text-[var(--accent-violet)] text-center leading-tight"
            title={label}
          >
            {label}
          </div>
        ))}

        {/* Row Headers */}
        {rowLabels.map((label, r) => (
          <div
            key={`row-${r}`}
            style={{
              left: 0,
              top: LABEL_ROW_H + GAP + r * (layout.rowH + GAP),
              width: layout.labelColW,
              height: layout.rowH,
            }}
            className="absolute flex items-center justify-end pr-2.5 text-[11px] font-mono font-semibold text-[var(--accent-cyan)] truncate"
            title={label}
          >
            {label}
          </div>
        ))}

        {/* Matrix / Table Cells */}
        {cells.map((cell) => {
          const hl = highlights.find((h) => h.id === cell.id);
          const cellW = layout.colWidths[cell.col] ?? 58;
          return (
            <div
              key={cell.id}
              style={{
                left: layout.colOffsets[cell.col],
                top: LABEL_ROW_H + GAP + cell.row * (layout.rowH + GAP),
                width: cellW,
                height: layout.rowH,
              }}
              className={cn(
                "absolute rounded-xl border px-2.5 py-1 flex flex-col items-center justify-center font-mono transition-all duration-200 text-center overflow-hidden",
                hl
                  ? ROLE_CELL[hl.role]
                  : "border-[var(--glass-border)] bg-[var(--glass-bg)] text-[var(--text-primary)]"
              )}
              title={String(cell.value)}
            >
              <span
                className={cn(
                  "font-semibold leading-tight break-words line-clamp-2",
                  layout.hasWideText ? "text-xs" : "text-sm font-bold"
                )}
              >
                {cell.value}
              </span>
              {hl?.label && (
                <span className="text-[9px] leading-none mt-0.5 opacity-85 truncate max-w-full">
                  {hl.label}
                </span>
              )}
            </div>
          );
        })}

        {/* Dependency Arrows SVG Overlay */}
        {dependencies.length > 0 && (
          <svg
            width={layout.totalWidth}
            height={layout.totalHeight}
            className="absolute inset-0 pointer-events-none"
          >
            <defs>
              <marker
                id="dp-arrow"
                markerWidth="7"
                markerHeight="7"
                refX="6"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 7 3.5, 0 7" fill="#22d3ee" />
              </marker>
            </defs>
            {dependencies.map((dep, idx) => {
              const fromCell = cells.find((c) => c.id === dep.fromId);
              const toCell = cells.find((c) => c.id === dep.toId);
              if (!fromCell || !toCell) return null;
              const p1 = cellCenter(fromCell.row, fromCell.col);
              const p2 = cellCenter(toCell.row, toCell.col);
              const mx = (p1.x + p2.x) / 2;
              const my = (p1.y + p2.y) / 2;
              return (
                <g key={`${dep.fromId}-${dep.toId}-${idx}`}>
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#22d3ee"
                    strokeWidth="2"
                    strokeOpacity="0.85"
                    markerEnd="url(#dp-arrow)"
                  />
                  {dep.label && (
                    <text
                      x={mx}
                      y={my - 4}
                      textAnchor="middle"
                      fill="#a78bfa"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {dep.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}
