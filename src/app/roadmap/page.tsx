import Link from "next/link";
import { CheckCircle2, Clock3, ArrowRight } from "lucide-react";
import { CURRICULUM } from "@/lib/curriculum";
import problemCoverage from "../../../PROBLEM_COVERAGE.json";

export default function RoadmapPage() {
  const b = problemCoverage.honestBaseline;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <header className="space-y-2 border-b border-[var(--glass-border)] pb-5">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
          Curriculum &amp; Problem Coverage
        </h1>
        <p className="text-[16px] text-[var(--text-secondary)] max-w-3xl">
          Honest verification status derived directly from tests, trace generators, and lesson files — never inflated counts.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-sm">
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-xs text-[var(--text-muted)]">Indexed Problems</div>
            <div className="text-2xl font-semibold font-mono text-[var(--text-primary)]">
              {b.problemsIndexed}
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-xs text-[var(--text-muted)]">Unit-Tested Solutions</div>
            <div className="text-2xl font-semibold font-mono text-[var(--accent-emerald)]">
              {b.problemsWithVitestVerifiedSolutions}
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-xs text-[var(--text-muted)]">Dedicated Visualizers</div>
            <div className="text-2xl font-semibold font-mono text-[var(--accent-cyan)]">
              {b.problemsWithDedicatedCustomVisualizations}
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="text-xs text-[var(--text-muted)]">Pattern Visualizers</div>
            <div className="text-2xl font-semibold font-mono text-[var(--accent-violet)]">
              {b.patternsWithDedicatedVisualizations}
            </div>
          </div>
        </div>
      </header>

      <div className="space-y-6">
        {CURRICULUM.phases.map((phase) => {
          const implementedCount = phase.modules.filter(
            (m) => m.status === "implemented"
          ).length;

          return (
            <section
              key={phase.id}
              className="glass-panel rounded-3xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-[var(--accent-violet)]">
                    {phase.id}
                  </span>
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                    {phase.title}
                  </h2>
                </div>
                <span className="text-xs font-mono text-[var(--accent-cyan)]">
                  {implementedCount} / {phase.modules.length} Active
                </span>
              </div>

              <div className="divide-y divide-[var(--glass-border)] border-t border-[var(--glass-border)]">
                {phase.modules.map((mod) => (
                  <div
                    key={mod.slug}
                    id={mod.slug}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        {mod.status === "implemented" ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
                        ) : (
                          <Clock3 className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        )}
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {mod.title}
                        </span>
                      </div>
                      {mod.features && (
                        <p className="text-xs text-[var(--text-secondary)] pl-6">
                          {mod.features.join(" · ")}
                        </p>
                      )}
                    </div>

                    {mod.route ? (
                      <Link
                        href={mod.route}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-cyan)] hover:underline shrink-0"
                      >
                        Open <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)] shrink-0">
                        Planned
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
