import type {
  GraphEdgeItem,
  GraphNodeItem,
  MatrixCell,
  MatrixGridState,
  TreeGraphState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export type JoinKind = "INNER" | "LEFT" | "RIGHT" | "FULL" | "CROSS" | "SELF";

export interface SqlEmpRow {
  id: number;
  name: string;
  deptId: number | null;
  salary: number;
  managerId?: number | null;
}

export interface SqlDeptRow {
  id: number;
  deptName: string;
}

export const DEFAULT_EMP_ROWS: SqlEmpRow[] = [
  { id: 1, name: "Alice", deptId: 10, salary: 95, managerId: null },
  { id: 2, name: "Bob", deptId: 20, salary: 80, managerId: 1 },
  { id: 3, name: "Cara", deptId: 20, salary: 95, managerId: 1 },
  { id: 4, name: "Dan", deptId: null, salary: 65, managerId: 2 },
];

export const DEFAULT_DEPT_ROWS: SqlDeptRow[] = [
  { id: 10, deptName: "Infra" },
  { id: 20, deptName: "ML" },
  { id: 30, deptName: "Security" },
];

function makeTableMatrix(
  colLabels: string[],
  rows: (string | number | null)[][],
  summaryText: string,
  rowPrefix = "R"
): MatrixGridState {
  const rowLabels = rows.map((_, i) => `${rowPrefix}${i + 1}`);
  const cells: MatrixCell[] = [];
  rows.forEach((r, ri) => {
    r.forEach((val, ci) => {
      cells.push({
        id: `cell-${ri}-${ci}`,
        row: ri,
        col: ci,
        value: val === null ? "NULL" : val,
      });
    });
  });
  return { rowLabels, colLabels, cells, summaryText };
}

/* ---------------- 1. SQL LOGICAL EXECUTION PIPELINE ---------------- */

export function generateSqlPipelineTrace(
  minSalary = 75,
  havingAvg = 85
): VisualTrace<MatrixGridState> {
  const depts = new Map(DEFAULT_DEPT_ROWS.map((d) => [d.id, d.deptName]));
  const steps: VisualStep<MatrixGridState>[] = [];

  // Stage 1: FROM + JOIN
  const joined = DEFAULT_EMP_ROWS.map((e) => [
    e.id,
    e.name,
    e.deptId ? (depts.get(e.deptId) ?? "?") : null,
    e.salary,
  ]);
  steps.push({
    stepIndex: 0,
    title: "1. FROM & LEFT JOIN (Cartesian + Key Match)",
    explanation:
      "SQL starts at FROM/JOIN — NOT SELECT! It combines Employee and Department rows into a working virtual table first.",
    intuitionNote:
      "Because SELECT hasn't run yet, column aliases created in SELECT cannot be used in WHERE!",
    activeCodeLines: [2, 3],
    state: makeTableMatrix(
      ["id", "name", "dept", "salary"],
      joined,
      "Step 1: Virtual Table after FROM + LEFT JOIN"
    ),
    highlights: joined.map((_, r) => ({ id: `cell-${r}-0`, role: "active" })),
    variables: { clause: "FROM / JOIN", rows: joined.length },
    metrics: { operations: 1 },
  });

  // Stage 2: WHERE
  const whereRows = joined.filter((r) => Number(r[3]) >= minSalary);
  const droppedCount = joined.length - whereRows.length;
  steps.push({
    stepIndex: 1,
    title: `2. WHERE salary >= ${minSalary} (Row Filter)`,
    explanation: `WHERE evaluates row-by-row before grouping. Dropped ${droppedCount} row(s) below ${minSalary}; ${whereRows.length} remain.`,
    activeCodeLines: [4],
    state: makeTableMatrix(
      ["id", "name", "dept", "salary"],
      whereRows.length > 0 ? whereRows : [["-", "none", "-", 0]],
      `Step 2: ${whereRows.length} rows pass WHERE`
    ),
    highlights: whereRows.map((_, r) => ({ id: `cell-${r}-3`, role: "success", label: `≥${minSalary}` })),
    variables: { clause: "WHERE", minSalary, survivingRows: whereRows.length },
    metrics: { operations: 2 },
  });

  // Stage 3: GROUP BY
  const groups = new Map<string, number[]>();
  whereRows.forEach((r) => {
    const key = String(r[2] ?? "Unassigned");
    groups.set(key, [...(groups.get(key) ?? []), Number(r[3])]);
  });
  const groupedRows = Array.from(groups.entries()).map(([dept, sals]) => [
    dept,
    sals.length,
    Math.round(sals.reduce((a, b) => a + b, 0) / sals.length),
  ]);
  steps.push({
    stepIndex: 2,
    title: "3. GROUP BY dept (Collapse Buckets)",
    explanation: `Collapse individual rows into ${groupedRows.length} department bucket(s) and compute COUNT(*) and AVG(salary).`,
    activeCodeLines: [5],
    state: makeTableMatrix(
      ["dept", "emp_cnt", "avg_sal"],
      groupedRows.length > 0 ? groupedRows : [["none", 0, 0]],
      "Step 3: Grouped Buckets",
      "G"
    ),
    highlights: groupedRows.map((_, r) => ({ id: `cell-${r}-2`, role: "compare", label: "agg" })),
    variables: { clause: "GROUP BY", groups: groupedRows.length },
    metrics: { operations: 3 },
  });

  // Stage 4: HAVING
  const havingRows = groupedRows.filter((r) => Number(r[2]) >= havingAvg);
  steps.push({
    stepIndex: 3,
    title: `4. HAVING avg_sal >= ${havingAvg} (Group Filter)`,
    explanation: `HAVING filters entire groups AFTER aggregation (unlike WHERE). Kept ${havingRows.length} group(s).`,
    activeCodeLines: [6],
    state: makeTableMatrix(
      ["dept", "emp_cnt", "avg_sal"],
      havingRows.length > 0 ? havingRows : [["none", 0, 0]],
      `Step 4: HAVING avg ≥ ${havingAvg}`,
      "G"
    ),
    highlights: havingRows.map((_, r) => ({ id: `cell-${r}-2`, role: "success", label: "pass" })),
    variables: { clause: "HAVING", havingAvg, survivingGroups: havingRows.length },
    metrics: { operations: 4 },
  });

  // Stage 5: SELECT + ORDER BY + LIMIT
  const finalRows = [...havingRows].sort((a, b) => Number(b[2]) - Number(a[2])).slice(0, 2);
  steps.push({
    stepIndex: 4,
    title: "5. SELECT -> ORDER BY DESC -> LIMIT 2",
    explanation:
      "Only NOW does SELECT project final expressions/aliases, followed by ORDER BY sorting and LIMIT slicing!",
    activeCodeLines: [1, 7, 8],
    state: makeTableMatrix(
      ["dept", "emp_cnt", "avg_sal"],
      finalRows.length > 0 ? finalRows : [["none", 0, 0]],
      "Step 5: Final Projected & Sorted Output",
      "Out"
    ),
    highlights: finalRows.map((_, r) => ({ id: `cell-${r}-0`, role: "success", label: `#${r + 1}` })),
    variables: { clause: "SELECT / ORDER / LIMIT", finalRows: finalRows.length },
    metrics: { operations: 5 },
  });

  return {
    id: "sql-pipeline",
    label: "SQL Logical Evaluation Order",
    complexity: { time: "FROM -> WHERE -> GROUP -> HAVING -> SELECT -> ORDER", space: "Virtual Tables" },
    code: [
      "SELECT d.name AS dept, COUNT(*) AS emp_cnt, AVG(e.salary) AS avg_sal",
      "FROM Employee e",
      "LEFT JOIN Department d ON e.dept_id = d.id",
      `WHERE e.salary >= ${minSalary}`,
      "GROUP BY d.name",
      `HAVING AVG(e.salary) >= ${havingAvg}`,
      "ORDER BY avg_sal DESC",
      "LIMIT 2;",
    ],
    steps,
  };
}

/* ---------------- 2. SQL JOIN VISUALIZER ---------------- */

export function generateSqlJoinTrace(
  joinKind: JoinKind,
  emps: SqlEmpRow[] = DEFAULT_EMP_ROWS,
  depts: SqlDeptRow[] = DEFAULT_DEPT_ROWS
): VisualTrace<MatrixGridState> {
  const steps: VisualStep<MatrixGridState>[] = [];

  if (joinKind === "SELF") {
    const byId = new Map(emps.map((e) => [e.id, e]));
    const rows: (string | number | null)[][] = [];
    const highlights: VisualHighlight[] = [];
    emps.forEach((e) => {
      const mgr = e.managerId ? byId.get(e.managerId) : undefined;
      if (mgr) {
        const r = rows.length;
        rows.push([e.name, e.salary, mgr.name, mgr.salary]);
        highlights.push({
          id: `cell-${r}-2`,
          role: e.salary > mgr.salary ? "success" : "active",
          label: e.salary > mgr.salary ? "earns > mgr" : "mgr",
        });
      }
    });
    steps.push({
      stepIndex: 0,
      title: "SELF JOIN Employee e ON e.manager_id = m.id",
      explanation: "Alias the same Employee table twice (e and m) to compare each employee against their direct manager.",
      activeCodeLines: [1, 2, 3],
      state: makeTableMatrix(["emp", "emp_sal", "manager", "mgr_sal"], rows, "Self Join Pairs"),
      highlights,
      variables: { joinType: "SELF JOIN", matchedPairs: rows.length },
      metrics: { operations: emps.length },
    });
    return {
      id: "sql-join-self",
      label: "SELF JOIN",
      complexity: { time: "O(N)", space: "Hash Join" },
      code: [
        "SELECT e.name AS emp, e.salary, m.name AS manager, m.salary",
        "FROM Employee e",
        "JOIN Employee m ON e.manager_id = m.id;",
      ],
      steps,
    };
  }

  const resultRows: (string | number | null)[][] = [];
  const highlights: VisualHighlight[] = [];
  const matchedDeptIds = new Set<number>();

  steps.push({
    stepIndex: 0,
    title: `Initialize ${joinKind} JOIN`,
    explanation: `Left table: Employee (${emps.length} rows). Right table: Department (${depts.length} rows). Scanning join key e.dept_id = d.id.`,
    activeCodeLines: [1, 2],
    state: makeTableMatrix(
      ["e.id", "e.name", "e.dept_id", "d.id", "d.name"],
      emps.map((e) => [e.id, e.name, e.deptId, "?", "?"]),
      `Ready to match ${emps.length} left rows`
    ),
    highlights: [],
    variables: { joinKind, leftRows: emps.length, rightRows: depts.length },
    metrics: { operations: 0 },
  });

  emps.forEach((e, idx) => {
    if (joinKind === "CROSS") {
      depts.forEach((d) => {
        const r = resultRows.length;
        resultRows.push([e.id, e.name, e.deptId, d.id, d.deptName]);
        highlights.push({ id: `cell-${r}-3`, role: "compare", label: "×" });
      });
    } else {
      const matches = depts.filter((d) => d.id === e.deptId);
      if (matches.length > 0) {
        matches.forEach((d) => {
          matchedDeptIds.add(d.id);
          const r = resultRows.length;
          resultRows.push([e.id, e.name, e.deptId, d.id, d.deptName]);
          highlights.push({ id: `cell-${r}-3`, role: "success", label: "match" });
        });
      } else if (joinKind === "LEFT" || joinKind === "FULL") {
        const r = resultRows.length;
        resultRows.push([e.id, e.name, e.deptId, null, null]);
        highlights.push({ id: `cell-${r}-4`, role: "mutate", label: "NULL pad" });
      }
    }

    steps.push({
      stepIndex: steps.length,
      title: `Process Left Row ${e.name} (dept_id=${e.deptId ?? "NULL"})`,
      explanation:
        joinKind === "CROSS"
          ? `CROSS JOIN pairs ${e.name} with all ${depts.length} departments (Cartesian product).`
          : e.deptId && depts.some((d) => d.id === e.deptId)
          ? `Matched ${e.name}'s dept_id (${e.deptId}) with Department row.`
          : joinKind === "LEFT" || joinKind === "FULL"
          ? `${e.name} has no matching Department -> ${joinKind} JOIN emits row with NULL right columns.`
          : `${e.name} has no match -> ${joinKind} JOIN drops this unmatched left row.`,
      activeCodeLines: [3],
      state: makeTableMatrix(
        ["e.id", "e.name", "e.dept_id", "d.id", "d.name"],
        resultRows.length > 0 ? [...resultRows] : [["-", "no rows yet", "-", "-", "-"]],
        `${joinKind} JOIN output (${resultRows.length} rows)`
      ),
      highlights: [...highlights],
      variables: { row: idx + 1, employee: e.name, outputRows: resultRows.length },
      metrics: { operations: idx + 1 },
    });
  });

  if (joinKind === "RIGHT" || joinKind === "FULL") {
    depts
      .filter((d) => !matchedDeptIds.has(d.id))
      .forEach((d) => {
        const r = resultRows.length;
        resultRows.push([null, null, null, d.id, d.deptName]);
        highlights.push({ id: `cell-${r}-1`, role: "mutate", label: "NULL pad" });
      });
    steps.push({
      stepIndex: steps.length,
      title: `Emit Unmatched Right Rows (${joinKind} JOIN)`,
      explanation: `Security (id=30) had no employees, so ${joinKind} JOIN emits it with NULL left columns.`,
      activeCodeLines: [3],
      state: makeTableMatrix(
        ["e.id", "e.name", "e.dept_id", "d.id", "d.name"],
        resultRows,
        `Final ${joinKind} JOIN (${resultRows.length} rows)`
      ),
      highlights: [...highlights],
      variables: { outputRows: resultRows.length },
      metrics: { operations: steps.length },
    });
  }

  return {
    id: `sql-join-${joinKind.toLowerCase()}`,
    label: `${joinKind} JOIN`,
    complexity: { time: joinKind === "CROSS" ? "O(N · M)" : "O(N + M)", space: "Hash Join" },
    code: [
      "SELECT e.id, e.name, e.dept_id, d.id, d.dept_name",
      "FROM Employee e",
      joinKind === "CROSS"
        ? "CROSS JOIN Department d;"
        : `${joinKind} JOIN Department d ON e.dept_id = d.id;`,
    ],
    steps,
  };
}

/* ---------------- 3. WINDOW FUNCTIONS VISUALIZER ---------------- */

export function generateWindowFunctionTrace(
  emps: SqlEmpRow[] = DEFAULT_EMP_ROWS
): VisualTrace<MatrixGridState> {
  const rows = [...emps]
    .filter((e) => e.deptId !== null)
    .sort((a, b) => (a.deptId ?? 0) - (b.deptId ?? 0) || b.salary - a.salary);

  const steps: VisualStep<MatrixGridState>[] = [];
  const tableData: (string | number | null)[][] = rows.map((e) => [
    e.name,
    `Dept ${e.deptId}`,
    e.salary,
    "-",
    "-",
    "-",
  ]);

  steps.push({
    stepIndex: 0,
    title: "1. PARTITION BY dept_id ORDER BY salary DESC",
    explanation:
      "Unlike GROUP BY (which collapses rows), Window Functions keep EVERY row and group them visually into partitions sorted by salary.",
    activeCodeLines: [1, 2, 3],
    state: makeTableMatrix(
      ["name", "partition", "salary", "ROW_NUM", "RANK", "DENSE_RANK"],
      tableData.map((r) => [...r]),
      "Partitioned & Sorted Window Frames"
    ),
    highlights: [],
    variables: { rowsPreserved: rows.length },
    metrics: { operations: 0 },
  });

  let prevDept: number | null = null;
  let rowNum = 0;
  let rank = 0;
  let denseRank = 0;
  let prevSalary = -1;

  rows.forEach((e, i) => {
    if (e.deptId !== prevDept) {
      prevDept = e.deptId;
      rowNum = 0;
      rank = 0;
      denseRank = 0;
      prevSalary = -1;
    }
    rowNum++;
    if (e.salary !== prevSalary) {
      rank = rowNum;
      denseRank++;
      prevSalary = e.salary;
    }

    tableData[i][3] = rowNum;
    tableData[i][4] = rank;
    tableData[i][5] = denseRank;

    steps.push({
      stepIndex: steps.length,
      title: `Row ${e.name} (Dept ${e.deptId}, $${e.salary})`,
      explanation: `ROW_NUMBER=${rowNum}, RANK=${rank} (skips numbers after ties), DENSE_RANK=${denseRank} (never skips).`,
      activeCodeLines: [2, 3, 4],
      state: makeTableMatrix(
        ["name", "partition", "salary", "ROW_NUM", "RANK", "DENSE_RANK"],
        tableData.map((r) => [...r]),
        `Evaluated partition Dept ${e.deptId}`
      ),
      highlights: [
        { id: `cell-${i}-3`, role: "active", label: `rn=${rowNum}` },
        { id: `cell-${i}-4`, role: "compare", label: `rk=${rank}` },
        { id: `cell-${i}-5`, role: "success", label: `dr=${denseRank}` },
      ],
      variables: { emp: e.name, dept: e.deptId, rowNum, rank, denseRank },
      metrics: { operations: i + 1 },
    });
  });

  return {
    id: "sql-window-functions",
    label: "Window Functions (ROW_NUMBER vs RANK vs DENSE_RANK)",
    complexity: { time: "O(N log N) sort", space: "O(N) partition" },
    code: [
      "SELECT name, dept_id, salary,",
      "  ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC),",
      "  RANK()       OVER (PARTITION BY dept_id ORDER BY salary DESC),",
      "  DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)",
      "FROM Employee;",
    ],
    steps,
  };
}

/* ---------------- 4. B-TREE INDEX LOOKUP ---------------- */

export function generateBTreeIndexTrace(targetKey: number): VisualTrace<TreeGraphState> {
  const nodes: GraphNodeItem[] = [
    { id: "root", label: "[30 | 70]", x: 340, y: 55, distance: "Root Page" },
    { id: "leaf-1", label: "[10, 20]", x: 140, y: 205, distance: "< 30" },
    { id: "leaf-2", label: "[30, 45, 55]", x: 340, y: 205, distance: "30..69" },
    { id: "leaf-3", label: "[70, 85, 95]", x: 540, y: 205, distance: "≥ 70" },
  ];
  const edges: GraphEdgeItem[] = [
    { id: "e-r1", from: "root", to: "leaf-1" },
    { id: "e-r2", from: "root", to: "leaf-2" },
    { id: "e-r3", from: "root", to: "leaf-3" },
  ];

  const leafId = targetKey < 30 ? "leaf-1" : targetKey < 70 ? "leaf-2" : "leaf-3";
  const edgeId = targetKey < 30 ? "e-r1" : targetKey < 70 ? "e-r2" : "e-r3";
  const leafKeys =
    leafId === "leaf-1" ? [10, 20] : leafId === "leaf-2" ? [30, 45, 55] : [70, 85, 95];
  const hit = leafKeys.includes(targetKey);

  const steps: VisualStep<TreeGraphState>[] = [
    {
      stepIndex: 0,
      title: `Read B-Tree Root Page (Key = ${targetKey})`,
      explanation: `Instead of scanning all table pages (Seq Scan O(N)), PostgreSQL reads the single Root Page [30 | 70] in O(1) I/O.`,
      activeCodeLines: [1, 2],
      state: {
        nodes,
        edges,
        frontierTitle: "Pages Read (Disk I/O)",
        frontierItems: ["Root Page"],
        visitedOrder: ["Root"],
      },
      highlights: [{ id: "root", role: "active", label: `cmp ${targetKey}` }],
      variables: { targetKey, pagesRead: 1, scanType: "Index Scan" },
      metrics: { operations: 1, comparisons: 1 },
    },
    {
      stepIndex: 1,
      title: `Follow Child Pointer -> ${leafId}`,
      explanation: `${targetKey} falls in range ${
        targetKey < 30 ? "< 30" : targetKey < 70 ? "[30..69]" : "≥ 70"
      }. Jump directly to leaf page ${leafId} (skipping the other 2 leaf pages completely!).`,
      activeCodeLines: [3],
      state: {
        nodes,
        edges,
        activeEdgeIds: [edgeId],
        frontierTitle: "Pages Read (Disk I/O)",
        frontierItems: ["Root Page", leafId],
        visitedOrder: ["Root", leafId],
      },
      highlights: [
        { id: "root", role: "compare" },
        { id: leafId, role: hit ? "success" : "error", label: hit ? `HIT ${targetKey}` : `MISS ${targetKey}` },
      ],
      variables: { targetKey, leafKeys: `[${leafKeys.join(", ")}]`, found: hit, pagesRead: 2 },
      metrics: { operations: 2, comparisons: 2 },
    },
  ];

  return {
    id: "btree-index-lookup",
    label: "B-Tree Index Scan O(log N)",
    complexity: { time: "O(log_B N) — 2 page reads", space: "B-Tree Index" },
    code: [
      "CREATE INDEX idx_emp_id ON Employee(id);",
      `EXPLAIN ANALYZE SELECT * FROM Employee WHERE id = ${targetKey};`,
      "-- Index Scan using idx_emp_id (only 2 page reads vs full table scan!)",
    ],
    steps,
  };
}

/* ---------------- 5. POSTGRESQL MVCC SNAPSHOT ISOLATION ---------------- */

export function generateMvccTrace(): VisualTrace<MatrixGridState> {
  const cols = ["tuple_ver", "balance", "xmin (created)", "xmax (deleted)", "Tx101 sees?", "Tx103 sees?"];
  const steps: VisualStep<MatrixGridState>[] = [
    {
      stepIndex: 0,
      title: "Tx 101 Starts Snapshot (sees xid ≤ 101)",
      explanation:
        "PostgreSQL MVCC never blocks readers with writers! Tx 101 captures snapshot xmax_limit=101; only tuple v1 (xmin=100) exists.",
      activeCodeLines: [1, 2],
      state: makeTableMatrix(
        cols,
        [["v1", 500, 100, "∞", "YES (500)", "n/a yet"]],
        "Row Tuple Versions on Heap Page"
      ),
      highlights: [{ id: "cell-0-4", role: "success", label: "visible" }],
      variables: { Tx101_snapshot: "≤ 101", activeWriters: 0 },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 1,
      title: "Tx 102 Updates Balance 500 -> 800 (Commits)",
      explanation:
        "Postgres does NOT overwrite v1 in place! It sets v1.xmax = 102 and appends a brand-new tuple version v2 (xmin = 102).",
      activeCodeLines: [3, 4],
      state: makeTableMatrix(
        cols,
        [
          ["v1 (old)", 500, 100, 102, "YES (500)", "NO (expired@102)"],
          ["v2 (new)", 800, 102, "∞", "NO (future xid)", "YES (800)"],
        ],
        "MVCC Keeps Both Tuple Versions Simultaneously"
      ),
      highlights: [
        { id: "cell-0-3", role: "mutate", label: "xmax=102" },
        { id: "cell-1-2", role: "active", label: "xmin=102" },
        { id: "cell-0-4", role: "success", label: "Tx101=500" },
        { id: "cell-1-5", role: "success", label: "Tx103=800" },
      ],
      variables: { Tx101_sees: 500, Tx102_status: "COMMITTED", Tx103_sees: 800 },
      metrics: { operations: 2 },
    },
    {
      stepIndex: 2,
      title: "Concurrent Reads Succeed With Zero Read Locks!",
      explanation:
        "Tx 101 (REPEATABLE READ) consistently sees 500 from v1, while new Tx 103 sees 800 from v2. Dead tuple v1 is reclaimed later by VACUUM.",
      activeCodeLines: [5, 6],
      state: makeTableMatrix(
        cols,
        [
          ["v1 (old)", 500, 100, 102, "YES (500)", "NO"],
          ["v2 (new)", 800, 102, "∞", "NO", "YES (800)"],
        ],
        "Readers never block writers; writers never block readers"
      ),
      highlights: [
        { id: "cell-0-4", role: "success", label: "500" },
        { id: "cell-1-5", role: "success", label: "800" },
      ],
      variables: { Tx101_sees: 500, Tx103_sees: 800, locksHeldByReaders: 0 },
      metrics: { operations: 3 },
    },
  ];

  return {
    id: "postgres-mvcc",
    label: "PostgreSQL MVCC (xmin / xmax Tuple Visibility)",
    complexity: { time: "Lock-Free Reads", space: "Multi-Version Heap Tuples" },
    code: [
      "-- Session A (Tx 101): BEGIN ISOLATION LEVEL REPEATABLE READ;",
      "-- Snapshot captured: sees committed xid <= 101",
      "-- Session B (Tx 102): UPDATE accounts SET balance = 800; COMMIT;",
      "-- Heap keeps v1 (xmax=102) + appends v2 (xmin=102)",
      "-- Session A SELECT balance -> still reads 500 (no Non-Repeatable Read!)",
      "-- Session C (Tx 103) SELECT balance -> reads 800",
    ],
    steps,
  };
}
