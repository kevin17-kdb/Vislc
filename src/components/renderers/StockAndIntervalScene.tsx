"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type {
  IntervalTimelineStepState,
  StockChartStepState,
} from "@/lib/algorithms/stockAndIntervals";

export function StockChartScene({
  state,
  zoom = 1,
}: {
  state: StockChartStepState;
  zoom?: number;
}) {
  const {
    prices,
    minBuyIndex,
    currentIndex,
    bestBuyIndex,
    bestSellIndex,
    bestProfit,
    currentProfit,
  } = state;

  const [manualPair, setManualPair] = useState<[number | null, number | null]>([
    null,
    null,
  ]);

  const svgW = 540;
  const svgH = 210;
  const padX = 36;
  const padY = 26;
  const maxP = Math.max(10, ...prices);
  const minP = Math.min(0, ...prices);
  const spanP = Math.max(1, maxP - minP);

  const xAt = (i: number) =>
    prices.length <= 1
      ? svgW / 2
      : padX + (i / (prices.length - 1)) * (svgW - padX * 2);
  const yAt = (p: number) =>
    svgH - padY - ((p - minP) / spanP) * (svgH - padY * 2);

  const polyPoints = prices.map((p, i) => `${xAt(i)},${yAt(p)}`).join(" ");
  const areaPath = `M ${xAt(0)},${svgH - padY} ${prices
    .map((p, i) => `L ${xAt(i)},${yAt(p)}`)
    .join(" ")} L ${xAt(prices.length - 1)},${svgH - padY} Z`;

  const clickDay = (idx: number) => {
    setManualPair(([a, b]) => {
      if (a === null || b !== null) return [idx, null];
      if (idx <= a) return [idx, null];
      return [a, idx];
    });
  };

  const manualDiff =
    manualPair[0] !== null && manualPair[1] !== null
      ? prices[manualPair[1]] - prices[manualPair[0]]
      : null;

  return (
    <div
      className="w-full flex flex-col items-center justify-center gap-5 py-3 px-2 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="glass-object px-5 py-2.5 rounded-2xl flex items-center gap-4 text-sm">
          <div>
            <span className="text-[var(--text-muted)]">Lowest Buy: </span>
            <strong className="font-mono text-[var(--accent-cyan)]">
              ${prices[minBuyIndex]} (Day {minBuyIndex})
            </strong>
          </div>
          <div className="pl-3 border-l border-[var(--glass-border)]">
            <span className="text-[var(--text-muted)]">Best Profit: </span>
            <strong className="font-mono text-lg text-[var(--accent-emerald)]">
              +${bestProfit}
            </strong>
          </div>
          {currentProfit > 0 && (
            <div className="pl-3 border-l border-[var(--glass-border)] font-mono text-[var(--accent-violet)]">
              Today: +${currentProfit}
            </div>
          )}
        </div>

        <div className="text-xs text-[var(--text-secondary)] glass-panel px-3.5 py-2 rounded-2xl">
          {manualDiff !== null
            ? `Manual Pick: Buy Day ${manualPair[0]} ($${prices[manualPair[0]!]}) -> Sell Day ${manualPair[1]} ($${prices[manualPair[1]!]}) = ${manualDiff >= 0 ? `+$${manualDiff}` : `-$${Math.abs(manualDiff)}`}`
            : "Tip: Click any earlier Buy day, then a later Sell day to test manually."}
        </div>
      </div>

      <div className="w-full max-w-2xl overflow-x-auto">
        <svg viewBox={`0 0 ${svgW} ${svgH + 22}`} className="w-full h-auto block">
          <defs>
            <linearGradient id="stockFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Best Transaction Bracket */}
          {bestProfit > 0 && (
            <line
              x1={xAt(bestBuyIndex)}
              y1={yAt(prices[bestBuyIndex])}
              x2={xAt(bestSellIndex)}
              y2={yAt(prices[bestSellIndex])}
              stroke="var(--accent-emerald)"
              strokeWidth={2}
              strokeDasharray="5 4"
            />
          )}

          {/* Shaded Area + Line Curve */}
          <path d={areaPath} fill="url(#stockFill)" />
          <polyline
            fill="none"
            stroke="var(--accent-cyan)"
            strokeWidth={2.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyPoints}
          />

          {/* Interactive Day Nodes */}
          {prices.map((p, idx) => {
            const cx = xAt(idx);
            const cy = yAt(p);
            const isMinBuy = idx === minBuyIndex;
            const isCurr = idx === currentIndex;
            const isManual = manualPair[0] === idx || manualPair[1] === idx;

            return (
              <g
                key={idx}
                onClick={() => clickDay(idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isCurr || isMinBuy || isManual ? 8 : 5.5}
                  fill={
                    isMinBuy
                      ? "var(--accent-emerald)"
                      : isCurr
                        ? "var(--accent-cyan)"
                        : "var(--bg-elevated)"
                  }
                  stroke={
                    isManual
                      ? "var(--accent-amber)"
                      : isMinBuy
                        ? "var(--accent-emerald)"
                        : "var(--accent-cyan)"
                  }
                  strokeWidth={2.5}
                />
                <text
                  x={cx}
                  y={cy - 13}
                  textAnchor="middle"
                  className="fill-[var(--text-primary)] font-mono text-[12px] font-semibold"
                >
                  ${p}
                </text>
                <text
                  x={cx}
                  y={svgH + 12}
                  textAnchor="middle"
                  className="fill-[var(--text-muted)] font-mono text-[11px]"
                >
                  D{idx}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function IntervalTimelineScene({
  state,
  zoom = 1,
}: {
  state: IntervalTimelineStepState;
  zoom?: number;
}) {
  const { source, merged, activeIdx, overlapRange, minBound, maxBound } = state;
  const span = Math.max(1, maxBound - minBound);
  const pct = (v: number) => `${((v - minBound) / span) * 100}%`;
  const widthPct = (a: number, b: number) =>
    `${Math.max(4, ((b - a) / span) * 100)}%`;

  return (
    <div
      className="w-full max-w-4xl flex flex-col gap-6 py-4 px-3 select-none"
      style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
    >
      {/* Sorted Input Intervals on Shared Number Line */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Sorted Input Intervals (Range {minBound}..{maxBound})</span>
          {overlapRange && (
            <span className="text-[var(--accent-amber)] font-mono font-semibold">
              Overlap zone: [{overlapRange[0]}..{overlapRange[1]}]
            </span>
          )}
        </div>

        <div className="space-y-2 rounded-2xl glass-surface-inset p-4">
          {source.map((iv, idx) => {
            const isActive = activeIdx === idx;
            return (
              <div key={iv.id} className="relative h-8 flex items-center">
                <motion.div
                  layout
                  style={{ left: pct(iv.start), width: widthPct(iv.start, iv.end) }}
                  className={cn(
                    "absolute h-7 rounded-xl glass-object flex items-center justify-center text-xs font-mono font-semibold px-2 whitespace-nowrap",
                    isActive
                      ? "border-amber-400/75 ring-1 ring-amber-400/40 text-[var(--accent-amber)]"
                      : idx < (activeIdx ?? 0)
                        ? "opacity-55"
                        : "text-[var(--text-primary)]"
                  )}
                >
                  [{iv.start}, {iv.end}]
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Output Merged Timeline */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-[var(--accent-emerald)]">
          Merged Output Intervals
        </div>
        <div className="relative h-12 rounded-2xl glass-panel p-2 flex items-center">
          {merged.map((m) => (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ left: pct(m.start), width: widthPct(m.start, m.end) }}
              className="absolute h-8 rounded-xl glass-object border-emerald-400/70 bg-emerald-400/15 flex items-center justify-center text-xs font-mono font-semibold text-[var(--accent-emerald)] whitespace-nowrap px-2"
            >
              [{m.start}, {m.end}]
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
