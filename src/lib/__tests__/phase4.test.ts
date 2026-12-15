import { describe, expect, it } from "vitest";
import { createSeededPGlite, executeSqlQuery } from "@/lib/sql/pgliteRunner";
import { SQL_PRESETS } from "@/lib/sql/sqlChallenges";
import {
  generateBTreeIndexTrace,
  generateMvccTrace,
  generateSqlJoinTrace,
  generateSqlPipelineTrace,
  generateWindowFunctionTrace,
  type JoinKind,
} from "@/lib/sql/sqlVisualizers";

describe("Phase 4 Real PGlite PostgreSQL Engine", () => {
  it("boots PGlite, seeds tables, and executes all 5 SQL presets accurately", async () => {
    const db = await createSeededPGlite();

    // 1. LEFT JOIN preserves Dan with null dept_name
    const joinRes = await executeSqlQuery(db, SQL_PRESETS[0].solutionSql);
    expect(joinRes.error).toBeUndefined();
    expect(joinRes.rowCount).toBe(5);
    const dan = joinRes.rows.find((r) => r.name === "Dan");
    expect(dan?.dept_name).toBeNull();

    // 2. DENSE_RANK window function keeps ties at rank 1
    const winRes = await executeSqlQuery(db, SQL_PRESETS[1].solutionSql);
    expect(winRes.error).toBeUndefined();
    expect(winRes.rowCount).toBe(4);
    const cara = winRes.rows.find((r) => r.name === "Cara");
    expect(Number(cara?.dept_rank)).toBe(1);

    // 3. GROUP BY + HAVING filters out ML (avg 87500 < 90000) and keeps Infra (avg 102500)
    const havingRes = await executeSqlQuery(db, SQL_PRESETS[2].solutionSql);
    expect(havingRes.error).toBeUndefined();
    expect(havingRes.rowCount).toBe(1);
    expect(havingRes.rows[0].dept_name).toBe("Infra");

    // 4. Self-join finds Cara (95k > Alice 95k? No, only Eve 110k > Alice 95k!)
    const selfRes = await executeSqlQuery(db, SQL_PRESETS[3].solutionSql);
    expect(selfRes.error).toBeUndefined();
    expect(selfRes.rows.map((r) => r.employee)).toEqual(["Eve"]);

    // 5. EXPLAIN ANALYZE returns PostgreSQL query plan lines
    const expRes = await executeSqlQuery(db, SQL_PRESETS[4].solutionSql);
    expect(expRes.error).toBeUndefined();
    expect(expRes.rowCount).toBeGreaterThan(0);

    await db.close();
  }, 20000);
});

describe("Phase 4 SQL & PostgreSQL Visualizers", () => {
  it("generates all 6 JOIN traces with expected final row counts", () => {
    const expected: Record<JoinKind, number> = {
      INNER: 3,
      LEFT: 4,
      RIGHT: 4,
      FULL: 5,
      CROSS: 12,
      SELF: 3,
    };

    (Object.keys(expected) as JoinKind[]).forEach((kind) => {
      const trace = generateSqlJoinTrace(kind);
      expect(trace.steps.length).toBeGreaterThan(0);
      const last = trace.steps[trace.steps.length - 1];
      expect(last.state.rowLabels.length).toBe(expected[kind]);
    });
  });

  it("generates pipeline, window, B-Tree, and MVCC traces cleanly", () => {
    const pipe = generateSqlPipelineTrace(75, 85);
    expect(pipe.steps.length).toBe(5);

    const win = generateWindowFunctionTrace();
    expect(win.steps.length).toBe(4);

    const btreeHit = generateBTreeIndexTrace(45);
    expect(btreeHit.steps[1].variables.found).toBe(true);

    const btreeMiss = generateBTreeIndexTrace(62);
    expect(btreeMiss.steps[1].variables.found).toBe(false);

    const mvcc = generateMvccTrace();
    expect(mvcc.steps.length).toBe(3);
    expect(mvcc.steps[2].variables.Tx101_sees).toBe(500);
    expect(mvcc.steps[2].variables.Tx103_sees).toBe(800);
  });
});
