export interface SqlPresetChallenge {
  id: string;
  title: string;
  topic: string;
  prompt: string;
  starterSql: string;
  solutionSql: string;
}

export const SQL_PRESETS: SqlPresetChallenge[] = [
  {
    id: "left-join-unassigned",
    title: "1. Employees With Optional Department (LEFT JOIN)",
    topic: "Joins & NULLs",
    prompt: "List every employee's name, salary, and department name — keeping Dan even though his dept_id is NULL.",
    starterSql: `SELECT e.name, e.salary, d.dept_name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
ORDER BY e.id;`,
    solutionSql: `SELECT e.name, e.salary, d.dept_name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
ORDER BY e.id;`,
  },
  {
    id: "window-dense-rank",
    title: "2. Top Earners per Department (DENSE_RANK Window)",
    topic: "Window Functions",
    prompt: "Rank employees within each department by salary descending, keeping ties at the same rank without skipping numbers.",
    starterSql: `SELECT e.name, d.dept_name, e.salary,
  DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS dept_rank
FROM employees e
JOIN departments d ON e.dept_id = d.id;`,
    solutionSql: `SELECT e.name, d.dept_name, e.salary,
  DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS dept_rank
FROM employees e
JOIN departments d ON e.dept_id = d.id;`,
  },
  {
    id: "having-group-filter",
    title: "3. Departments With Avg Salary ≥ 90,000",
    topic: "GROUP BY + HAVING",
    prompt: "Compute employee count and rounded average salary per department, keeping only departments averaging ≥ 90,000.",
    starterSql: `SELECT d.dept_name, COUNT(*) AS headcount, ROUND(AVG(e.salary)) AS avg_salary
FROM employees e
JOIN departments d ON e.dept_id = d.id
GROUP BY d.dept_name
HAVING AVG(e.salary) >= 90000
ORDER BY avg_salary DESC;`,
    solutionSql: `SELECT d.dept_name, COUNT(*) AS headcount, ROUND(AVG(e.salary)) AS avg_salary
FROM employees e
JOIN departments d ON e.dept_id = d.id
GROUP BY d.dept_name
HAVING AVG(e.salary) >= 90000
ORDER BY avg_salary DESC;`,
  },
  {
    id: "self-join-managers",
    title: "4. Employees Earning More Than Their Manager",
    topic: "Self Join",
    prompt: "Find employees whose salary strictly exceeds their manager's salary.",
    starterSql: `SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS mgr_salary
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;`,
    solutionSql: `SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS mgr_salary
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;`,
  },
  {
    id: "explain-analyze",
    title: "5. PostgreSQL EXPLAIN ANALYZE Execution Plan",
    topic: "Query Planner",
    prompt: "Inspect PostgreSQL's real query planner cost, actual execution time, and scan strategy.",
    starterSql: `EXPLAIN ANALYZE
SELECT e.name, COALESCE(SUM(o.amount), 0) AS total_orders
FROM employees e
LEFT JOIN orders o ON e.id = o.emp_id
GROUP BY e.id, e.name
ORDER BY total_orders DESC;`,
    solutionSql: `EXPLAIN ANALYZE
SELECT e.name, COALESCE(SUM(o.amount), 0) AS total_orders
FROM employees e
LEFT JOIN orders o ON e.id = o.emp_id
GROUP BY e.id, e.name
ORDER BY total_orders DESC;`,
  },
];
