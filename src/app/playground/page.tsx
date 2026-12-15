import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SANDBOXES = [
  {
    title: "Two Sum Physics Benchmark",
    description:
      "Manipulate custom arrays & targets, pick numbers manually, and watch hash map lookups animate step-by-step.",
    href: "/explorer/two-sum",
    badge: "Reference Lab",
  },
  {
    title: "Visual Buggy Code Debugger",
    description:
      "Watch why off-by-one and infinite-loop bugs stall binary search, side by side with the fixed trace.",
    href: "/explorer/debugger",
    badge: "Side-by-Side",
  },
  {
    title: "Pattern Recognition Trainer",
    description:
      "Practice diagnosing which pattern fits an unseen problem before viewing any code.",
    href: "/patterns/trainer",
    badge: "Active Recall",
  },
  {
    title: "Live PostgreSQL Query Console (PGlite)",
    description:
      "Write real SQL queries against live relational tables inside your browser and inspect query plans.",
    href: "/sql",
    badge: "Real Postgres",
  },
  {
    title: "OOP Car & Heap Memory Sandbox",
    description:
      "Spawn live instances, trigger carA.accelerate(), test aliasing references, and watch runtime VTable dispatch.",
    href: "/oop-csharp",
    badge: "Live Memory",
  },
  {
    title: "Data Structures & System Flow Sandbox",
    description:
      "Push/pop Stack frames, mutate Linked Lists, and inspect distributed message pipelines.",
    href: "/labs/renderer-sandbox",
    badge: "Multi-Renderer",
  },
];

export default function PlaygroundPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <header className="space-y-2 border-b border-[var(--glass-border)] pb-6">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
          Interactive Playground
        </h1>
        <p className="text-[17px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Experiment freely with custom inputs, live objects, buggy traces, and PostgreSQL queries.
        </p>
      </header>

      <div className="divide-y divide-[var(--glass-border)] border-y border-[var(--glass-border)]">
        {SANDBOXES.map((box) => (
          <Link
            key={box.title}
            href={box.href}
            className="group flex items-center justify-between gap-4 py-5 px-2 hover:bg-white/[0.025] transition-colors"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-3">
                <span className="text-lg font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {box.title}
                </span>
                <span className="text-xs text-[var(--accent-cyan)]">{box.badge}</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{box.description}</p>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] group-hover:translate-x-0.5 transition-all" />
          </Link>
        ))}
      </div>
    </div>
  );
}
