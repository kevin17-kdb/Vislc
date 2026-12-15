import { PGlite } from "@electric-sql/pglite";

export const SQL_SEED_SCRIPT = `
CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY,
  dept_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  dept_id INTEGER REFERENCES departments(id),
  salary INTEGER NOT NULL,
  manager_id INTEGER
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  emp_id INTEGER REFERENCES employees(id),
  amount NUMERIC(10,2) NOT NULL,
  created_at DATE NOT NULL
);

TRUNCATE TABLE orders, employees, departments RESTART IDENTITY CASCADE;

INSERT INTO departments (id, dept_name) VALUES
  (10, 'Infra'),
  (20, 'ML'),
  (30, 'Security');

INSERT INTO employees (id, name, dept_id, salary, manager_id) VALUES
  (1, 'Alice', 10, 95000, NULL),
  (2, 'Bob', 20, 80000, 1),
  (3, 'Cara', 20, 95000, 1),
  (4, 'Dan', NULL, 65000, 2),
  (5, 'Eve', 10, 110000, 1);

INSERT INTO orders (id, emp_id, amount, created_at) VALUES
  (101, 1, 240.00, '2026-01-10'),
  (102, 2, 180.00, '2026-01-12'),
  (103, 1, 320.00, '2026-01-15'),
  (104, 3, 450.00, '2026-01-18');
`;

export interface SqlQueryOutput {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  durationMs: number;
  error?: string;
}

export async function createSeededPGlite(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(SQL_SEED_SCRIPT);
  return db;
}

export async function executeSqlQuery(
  db: PGlite,
  sql: string
): Promise<SqlQueryOutput> {
  const t0 = performance.now();
  try {
    const res = await db.query<Record<string, unknown>>(sql);
    const ms = Number((performance.now() - t0).toFixed(2));
    const columns = res.fields.map((f) => f.name);
    return {
      columns,
      rows: res.rows,
      rowCount: res.rows.length,
      durationMs: ms,
    };
  } catch (err) {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      durationMs: Number((performance.now() - t0).toFixed(2)),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
