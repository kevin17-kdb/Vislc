"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useExplorerStore } from "@/store/explorerStore";
import { ProblemWorkspace } from "./ProblemWorkspace";

export function DynamicProblemResolver({ slug }: { slug: string }) {
  const imported = useExplorerStore((s) =>
    s.importedProblems.find((p) => p.slug === slug)
  );

  if (!imported) {
    return (
      <div className="max-w-xl mx-auto glass-panel-strong rounded-3xl p-8 text-center space-y-4 mt-8">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">
          Problem Not Found in Catalogue
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          <code className="font-mono text-[var(--accent-cyan)]">{slug}</code> is not in the built-in catalogue or your locally imported problems.
        </p>
        <Link
          href="/explorer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400/20 border border-cyan-400/40 text-xs font-semibold text-[var(--accent-cyan)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to LeetCode Explorer
        </Link>
      </div>
    );
  }

  return <ProblemWorkspace problem={imported} />;
}
