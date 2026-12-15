"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface CodeSyncPanelProps {
  code: string[];
  activeLines: number[];
  title?: string;
  complexity?: { time: string; space: string };
  embedded?: boolean;
}

export function CodeSyncPanel({
  code,
  activeLines,
  title = "Synchronized Execution",
  complexity,
  embedded = false,
}: CodeSyncPanelProps) {
  return (
    <div
      className={
        embedded
          ? "flex flex-col"
          : "glass-panel rounded-2xl overflow-hidden flex flex-col"
      }
    >
      <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
          {title}
        </span>
        {complexity && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="text-[var(--accent-emerald)] whitespace-nowrap">
              {complexity.time}
            </span>
            <span className="text-[var(--text-muted)] whitespace-nowrap">
              · {complexity.space}
            </span>
          </div>
        )}
      </div>

      <pre className="px-4 sm:px-5 pb-4 pt-1 text-xs font-mono leading-relaxed overflow-x-auto">
        {code.map((line, idx) => {
          const lineNumber = idx + 1;
          const isActive = activeLines.includes(lineNumber);
          return (
            <div
              key={lineNumber}
              className={cn(
                "flex items-start gap-3 px-2 py-0.5 rounded-md transition-colors",
                isActive
                  ? "bg-cyan-400/15 border-l-2 border-[var(--accent-cyan)] text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)]"
              )}
            >
              <span className="select-none w-5 text-right text-[var(--text-muted)] shrink-0">
                {lineNumber}
              </span>
              <code className="whitespace-pre">{line}</code>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
