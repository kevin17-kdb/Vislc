"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw, Sparkles } from "lucide-react";
import type { PGlite } from "@electric-sql/pglite";
import { cn } from "@/lib/utils";
import {
  createSeededPGlite,
  executeSqlQuery,
  type SqlQueryOutput,
} from "@/lib/sql/pgliteRunner";
import { SQL_PRESETS } from "@/lib/sql/sqlChallenges";
import {
  generateBTreeIndexTrace,
  generateMvccTrace,
  generateSqlJoinTrace,
  generateSqlPipelineTrace,
  generateWindowFunctionTrace,
  type JoinKind,
} from "@/lib/sql/sqlVisualizers";
import { MatrixGridRenderer } from "@/components/renderers/MatrixGridRenderer";
import { TreeGraphRenderer } from "@/components/renderers/TreeGraphRenderer";
import { ResultChart } from "@/components/learn/ResultChart";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

type SqlTab =
  | "sandbox"
  | "joins"
  | "pipeline"
  | "windows"
  | "btree"
  | "mvcc";

const TABS: { id: SqlTab; label: string }[] = [
  { id: "sandbox", label: "Live PostgreSQL (PGlite)" },
  { id: "joins", label: "JOIN Animator" },
  { id: "pipeline", label: "Clause Execution Order" },
  { id: "windows", label: "Window Functions" },
  { id: "btree", label: "B-Tree Index" },
  { id: "mvcc", label: "PostgreSQL MVCC" },
];

export function SqlLabView() {
  const [tab, setTab] = useState<SqlTab>("sandbox");

  // PGlite live sandbox state
  const dbRef = useRef<PGlite | null>(null);
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [presetId, setPresetId] = useState(SQL_PRESETS[0].id);
  const [sqlText, setSqlText] = useState(SQL_PRESETS[0].starterSql);
  const [output, setOutput] = useState<SqlQueryOutput | null>(null);

  // Visualizer controls
  const [joinKind, setJoinKind] = useState<JoinKind>("LEFT");
  const [minSalary, setMinSalary] = useState(75);
  const [havingAvg, setHavingAvg] = useState(85);
  const [btreeKey, setBtreeKey] = useState(45);

  useEffect(() => {
    let active = true;
    createSeededPGlite()
      .then(async (db) => {
        if (!active) return;
        dbRef.current = db;
        setDbReady(true);
        const initialOut = await executeSqlQuery(db, SQL_PRESETS[0].starterSql);
        if (active) setOutput(initialOut);
      })
      .catch((err) => {
        if (active) {
          setDbError(err instanceof Error ? err.message : String(err));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const runSql = async (queryOverride?: string) => {
    if (!dbRef.current) return;
    const res = await executeSqlQuery(dbRef.current, queryOverride ?? sqlText);
    setOutput(res);
  };

  const resetDb = async () => {
    setDbReady(false);
    const db = await createSeededPGlite();
    dbRef.current = db;
    setDbReady(true);
    await runSql();
  };

  const selectPreset = async (id: string) => {
    const p = SQL_PRESETS.find((x) => x.id === id) ?? SQL_PRESETS[0];
    setPresetId(p.id);
    setSqlText(p.starterSql);
    if (dbRef.current) {
      const res = await executeSqlQuery(dbRef.current, p.starterSql);
      setOutput(res);
    }
  };

  const joinTrace = useMemo(() => generateSqlJoinTrace(joinKind), [joinKind]);
  const pipelineTrace = useMemo(
    () => generateSqlPipelineTrace(minSalary, havingAvg),
    [minSalary, havingAvg]
  );
  const windowTrace = useMemo(() => generateWindowFunctionTrace(), []);
  const btreeTrace = useMemo(() => generateBTreeIndexTrace(btreeKey), [btreeKey]);
  const mvccTrace = useMemo(() => generateMvccTrace(), []);

  const tabBar = (
    <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[var(--glass-border)]">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setTab(t.id)}
          className={cn(
            "px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors",
            tab === t.id
              ? "bg-cyan-400/20 border-cyan-400/45 text-[var(--accent-cyan)]"
              : "glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  if (tab === "sandbox") {
    const activePreset =
      SQL_PRESETS.find((p) => p.id === presetId) ?? SQL_PRESETS[0];

    return (
      <div className="max-w-7xl mx-auto space-y-6 pb-10">
        <header className="pb-4 border-b border-[var(--glass-border)] space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[var(--accent-cyan)]">
                Real In-Browser PostgreSQL Engine (PGlite Wasm)
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                SQL &amp; PostgreSQL Visual Laboratory
              </h1>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className={cn(
                  "px-3 py-1 rounded-full glass-chip",
                  dbReady
                    ? "text-[var(--accent-emerald)]"
                    : "text-[var(--accent-amber)]"
                )}
              >
                {dbError ? "Engine Error" : dbReady ? "PostgreSQL Ready" : "Booting PGlite..."}
              </span>
              <button
                type="button"
                onClick={resetDb}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full glass-chip text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Seed Tables
              </button>
            </div>
          </div>

          {tabBar}

          {/* Clean Schema Strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-mono text-[var(--text-secondary)]">
            <span>
              <strong className="text-[var(--accent-cyan)]">employees</strong>(id, name, dept_id, salary, manager_id)
            </span>
            <span>
              <strong className="text-[var(--accent-violet)]">departments</strong>(id, dept_name)
            </span>
            <span>
              <strong className="text-[var(--accent-emerald)]">orders</strong>(id, emp_id, amount, created_at)
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Presets */}
          <div className="lg:col-span-4 glass-panel rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              Interactive SQL Challenges
            </div>
            <div className="space-y-1.5">
              {SQL_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-xl border transition-colors space-y-1",
                    presetId === p.id
                      ? "bg-cyan-400/15 border-cyan-400/40"
                      : "glass-chip hover:bg-[var(--glass-bg-hover)]"
                  )}
                >
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    {p.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {p.topic}
                  </div>
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-black/25 border border-[var(--glass-border)] p-3 text-xs text-[var(--text-secondary)]">
              <span className="text-[var(--accent-violet)] font-semibold block mb-1">
                Goal:
              </span>
              {activePreset.prompt}
            </div>
          </div>

          {/* Right: SQL Editor + Live Output Table */}
          <div className="lg:col-span-8 space-y-4">
            <div className="glass-panel-strong rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                  PostgreSQL Query Editor
                </span>
                <button
                  type="button"
                  disabled={!dbReady}
                  onClick={() => runSql()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-400/20 border border-emerald-400/45 text-xs font-semibold text-[var(--accent-emerald)] hover:bg-emerald-400/30 disabled:opacity-40"
                >
                  <Play className="w-3.5 h-3.5" /> Run Query
                </button>
              </div>

              <textarea
                rows={6}
                value={sqlText}
                onChange={(e) => setSqlText(e.target.value)}
                spellCheck={false}
                className="w-full rounded-xl bg-black/35 border border-[var(--glass-border)] p-3 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-cyan-400/50"
              />

              {dbError && (
                <div className="rounded-xl bg-rose-400/15 border border-rose-400/40 p-3 text-xs font-mono text-[var(--accent-rose)]">
                  Failed to boot PGlite: {dbError}
                </div>
              )}

              {output && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                    <span>
                      {output.error
                        ? "Query Error"
                        : `${output.rowCount} row(s) returned`}
                    </span>
                    <span>{output.durationMs} ms</span>
                  </div>

                  <ResultChart result={output}/>
                  {output.error ? (
                    <div className="rounded-xl bg-rose-400/15 border border-rose-400/40 p-3 text-xs font-mono text-[var(--accent-rose)]">
                      {output.error}
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-[var(--glass-border)] bg-black/25">
                      <table className="w-full text-left border-collapse text-xs font-mono">
                        <thead>
                          <tr className="border-b border-[var(--glass-border)] text-[var(--accent-cyan)]">
                            {output.columns.map((col) => (
                              <th key={col} className="py-2 px-3">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--glass-border)]">
                          {output.rows.length === 0 ? (
                            <tr>
                              <td
                                colSpan={Math.max(1, output.columns.length)}
                                className="py-4 px-3 text-center text-[var(--text-muted)]"
                              >
                                0 rows returned
                              </td>
                            </tr>
                          ) : (
                            output.rows.map((row, ri) => (
                              <tr key={ri}>
                                {output.columns.map((col) => (
                                  <td
                                    key={col}
                                    className="py-2 px-3 text-[var(--text-primary)] whitespace-nowrap"
                                  >
                                    {row[col] === null ? (
                                      <span className="text-[var(--accent-amber)]">NULL</span>
                                    ) : (
                                      String(row[col])
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === "joins") {
    return (
      <VizWorkspace
        title="SQL Laboratory · Interactive JOIN Animator"
        subtitle="Watch how INNER, LEFT, RIGHT, FULL, CROSS, and SELF joins match keys and pad unmatched rows with NULL."
        keyTakeaway="INNER drops unmatched rows; LEFT keeps all left rows; RIGHT keeps all right rows; FULL keeps both; CROSS multiplies every pair."
        primaryTrace={joinTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-1.5">
              {(["INNER", "LEFT", "RIGHT", "FULL", "CROSS", "SELF"] as JoinKind[]).map((jk) => (
                <button
                  key={jk}
                  type="button"
                  onClick={() => setJoinKind(jk)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-mono border",
                    joinKind === jk
                      ? "bg-violet-400/25 border-violet-400/50 text-[var(--accent-violet)] font-semibold"
                      : "glass-chip text-[var(--text-secondary)]"
                  )}
                >
                  {jk} JOIN
                </button>
              ))}
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "pipeline") {
    return (
      <VizWorkspace
        title="SQL Laboratory · Logical Clause Execution Order"
        subtitle="See why WHERE runs before GROUP BY, why HAVING runs after GROUP BY, and why SELECT aliases aren't visible in WHERE."
        keyTakeaway="Logical order: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT."
        primaryTrace={pipelineTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                WHERE salary ≥
                <input
                  type="number"
                  value={minSalary}
                  onChange={(e) => setMinSalary(Number(e.target.value) || 0)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-20"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                HAVING avg ≥
                <input
                  type="number"
                  value={havingAvg}
                  onChange={(e) => setHavingAvg(Number(e.target.value) || 0)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-20"
                />
              </label>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "windows") {
    return (
      <VizWorkspace
        title="SQL Laboratory · Window Functions (ROW_NUMBER vs RANK vs DENSE_RANK)"
        subtitle="Partition rows by department without collapsing them, and compare how ties affect RANK vs DENSE_RANK."
        keyTakeaway="GROUP BY collapses N rows into 1 row per group; OVER (PARTITION BY ...) preserves all N rows and attaches window metrics."
        primaryTrace={windowTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={tabBar}
      />
    );
  }

  if (tab === "btree") {
    return (
      <VizWorkspace
        title="SQL Laboratory · B-Tree Index Scan vs Full Scan"
        subtitle="Follow balanced B-Tree root-to-leaf page pointers to locate a key in 2 disk I/Os instead of scanning every page."
        keyTakeaway="B-Trees keep shallow height (often 3–4 levels for millions of rows), turning O(N) table scans into O(log_B N) page lookups."
        primaryTrace={btreeTrace}
        renderCanvas={(step, zoom) => (
          <TreeGraphRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                Lookup Key:
                <input
                  type="number"
                  value={btreeKey}
                  onChange={(e) => setBtreeKey(Number(e.target.value) || 0)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-20"
                />
              </label>
              {[10, 45, 85, 62].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setBtreeKey(k)}
                  className="px-2.5 py-1 rounded-lg glass-chip text-[11px] font-mono text-[var(--accent-cyan)]"
                >
                  Test {k}
                </button>
              ))}
            </div>
          </div>
        }
      />
    );
  }

  return (
    <VizWorkspace
      title="SQL Laboratory · PostgreSQL MVCC & Tuple Visibility"
      subtitle="See how PostgreSQL stores xmin/xmax row versions so concurrent readers never block writers and never see dirty reads."
      keyTakeaway="MVCC creates new tuple versions instead of overwriting in place, enabling lock-free snapshot isolation."
      primaryTrace={mvccTrace}
      renderCanvas={(step, zoom) => (
        <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
      )}
      controlsSlot={tabBar}
    />
  );
}
