"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  ArrowRight,
  Map,
  FlaskConical,
  X,
} from "lucide-react";
import { CURRICULUM, FLAGSHIP_LABS } from "@/lib/curriculum";
import { PATTERN_CATALOG } from "@/lib/patterns/catalog";
import { library } from "@/lib/leetcode/library";
import { useVizStore } from "@/store/vizStore";

export function CommandPalette() {
  const router = useRouter();
  const { commandOpen, setCommandOpen } = useVizStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      } else if (e.key === "Escape" && commandOpen) {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, setCommandOpen]);

  const items = useMemo(() => {
    const labItems = FLAGSHIP_LABS.map((lab) => ({
      id: `lab-${lab.slug}`,
      title: lab.title,
      subtitle: `${lab.category} · ${lab.complexity.time}`,
      href: `/labs/${lab.slug}`,
      status: "implemented" as const,
    }));

    const patternItems = PATTERN_CATALOG.map((p) => ({
      id: `pat-${p.slug}`,
      title: p.title,
      subtitle: `Pattern · ${p.group} · ${p.complexity.time}`,
      href: `/patterns/${p.slug}`,
      status: "implemented" as const,
    }));

    const problemItems = library.map((lc) => ({
      id: `lc-${lc.id}`,
      title: `#${lc.id}. ${lc.title}`,
      subtitle: `LeetCode ${lc.category} · ${lc.difficulty} · ${lc.tags.join(" · ")}`,
      href: `/explorer/${lc.slug}`,
      status: "implemented" as const,
    }));

    const plannedItems = CURRICULUM.phases
      .filter(
        (p) =>
          ![
            "phase-1",
            "phase-2",
            "phase-3",
            "phase-4",
            "phase-5",
            "phase-6",
            "phase-7",
          ].includes(p.id),
      )
      .flatMap((phase) =>
        phase.modules.map((m) => ({
          id: `plan-${m.slug}`,
          title: m.title,
          subtitle: `${phase.title} (Planned)`,
          href: `/roadmap#${m.slug}`,
          status: "planned" as const,
        })),
      );

    const q = query.trim().toLowerCase();
    const all = [
      {
        id: "home",
        title: "Studio Overview & Command Center",
        subtitle: "Dashboard · Active Labs & Academies",
        href: "/",
        status: "implemented" as const,
      },
      {
        id: "explorer",
        title: `LeetCode Explorer (${library.length}+ Problems)`,
        subtitle: "Search by number, title or topic",
        href: "/explorer",
        status: "implemented" as const,
      },
      {
        id: "debugger",
        title: "Visual Buggy Debugger",
        subtitle: "Side-by-Side Buggy vs Fixed Algorithm Traces",
        href: "/explorer/debugger",
        status: "implemented" as const,
      },
      {
        id: "fundamentals",
        title: "DSA Fundamentals Lab",
        subtitle:
          "Sorting Arena, Min-Heap, BST, Hash Map, Trie, Union-Find, Segment Tree",
        href: "/fundamentals",
        status: "implemented" as const,
      },
      {
        id: "patterns",
        title: "All 21 DSA Patterns Academy & Decision Tree",
        subtitle: "Pattern Taxonomy, Signals, Invariants & Visualizers",
        href: "/patterns",
        status: "implemented" as const,
      },
      {
        id: "trainer",
        title: "Blind Pattern Recognition Trainer",
        subtitle: "Hidden-Pattern Drills & Signal Word Diagnostics",
        href: "/patterns/trainer",
        status: "implemented" as const,
      },
      {
        id: "sql",
        title: "SQL & PostgreSQL Visual Laboratory (PGlite)",
        subtitle:
          "Live PostgreSQL, JOIN Animator, Window Functions, B-Tree & MVCC",
        href: "/sql",
        status: "implemented" as const,
      },
      {
        id: "os",
        title: "Operating Systems Visual Laboratory",
        subtitle: "CPU Scheduling Gantt, Virtual Memory/TLB Paging & Deadlocks",
        href: "/os",
        status: "implemented" as const,
      },
      {
        id: "oop-csharp",
        title: "OOP & C# / .NET Visual Laboratory",
        subtitle:
          "Stack/Heap/Boxing, VTable Dispatch, LINQ Pipeline, async/await & DI",
        href: "/oop-csharp",
        status: "implemented" as const,
      },
      {
        id: "backend-kafka",
        title: "REST API, Rate Limiter, JWT & Apache Kafka Lab",
        subtitle:
          "API Gateway Lifecycle, Kafka Partitions, Consumer Lag & Broker Failover",
        href: "/backend",
        status: "implemented" as const,
      },
      {
        id: "cloud-k8s",
        title: "Docker, Kubernetes & Cloud Architecture Lab",
        subtitle:
          "Dockerfile Cache, K8s Control Plane/HPA/Failover & Cloud Cost Sandbox",
        href: "/cloud-k8s",
        status: "implemented" as const,
      },
      {
        id: "ai-academy",
        title: "AI Academy (ML, Deep Learning & Generative AI)",
        subtitle:
          "Gradient Descent, K-Means, Neural Net Backprop, Self-Attention, Sampling & RAG",
        href: "/ai",
        status: "implemented" as const,
      },
      {
        id: "revision-sm2",
        title: "SM-2 Spaced Repetition Revision Centre",
        subtitle:
          "Mixed-Pattern Recall Flashcards & Daily Study Session Tracker",
        href: "/revision",
        status: "implemented" as const,
      },
      {
        id: "roadmap",
        title: "Curriculum Coverage & Roadmap",
        subtitle: "Phases 1–7 · Completed vs Planned Tracker",
        href: "/roadmap",
        status: "implemented" as const,
      },
      ...labItems,
      ...problemItems,
      ...patternItems,
      ...plannedItems,
    ];

    if (!q) return all.slice(0, 40);
    if (/^(?:lc\s*)?#?\d+$/.test(q))
      return problemItems.filter((i) => i.id === "lc-" + q.replace(/\D/g, ""));
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 80);
  }, [query]);

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm pt-20 px-4"
      onClick={() => setCommandOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Search"
    >
      <div
        className="glass-panel-strong w-full max-w-2xl rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--glass-border)]">
          <Search className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a visual lab, algorithm, or roadmap topic..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--text-muted)]">
              No matching labs or curriculum modules found.
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCommandOpen(false);
                  setQuery("");
                  router.push(item.href);
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[var(--glass-bg-hover)] transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center shrink-0">
                    {item.status === "implemented" ? (
                      <FlaskConical className="w-4 h-4 text-[var(--accent-cyan)]" />
                    ) : (
                      <Map className="w-4 h-4 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                      item.status === "implemented"
                        ? "border-emerald-400/30 bg-emerald-400/10 text-[var(--accent-emerald)]"
                        : "border-white/10 bg-white/5 text-[var(--text-muted)]"
                    }`}
                  >
                    {item.status === "implemented" ? "Live" : "Planned"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] transition-colors" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--glass-border)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[var(--accent-violet)]" />
            VisLc Quick Jump
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
