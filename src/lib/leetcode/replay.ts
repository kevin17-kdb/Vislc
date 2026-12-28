export type State = Record<string, unknown>;
export type Step = [number, string, number, State, string[], number?];
export type Recording = {
  lines: Record<string, string>;
  steps: Step[];
  answer: unknown;
  sampled?: boolean;
  sql?: boolean;
  source: "dataset" | "doocs" | "studio" | "observed";
};

export function frames(record: Recording) {
  let values: State = {};
  return record.steps.map(([line, scope, depth, delta, removed, skipped]) => {
    const before = values;
    values = { ...values, ...delta };
    for (const k of removed) delete values[k];
    return { line, scope, depth, before, values, skipped,
      code: record.lines[line] || "Read input", changed: Object.keys(delta) };
  });
}

export function display(x: unknown): string {
  return typeof x === "string" ? x || '""' : JSON.stringify(x) ?? "—";
}

export function same(a: unknown,b: unknown) {
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}

export function describe(run: ReturnType<typeof frames>, at: number, record: Recording) {
  const step = run[at];
  const next = run[at + 1];
  if (!next) return "The computed output matched the expected result for this example.";
  if (record.sql) {
    if (step.code.startsWith("Read")) return "Inspect the table columns and rows used by this query.";
    if (step.code.startsWith("Emit")) return "The next matching row joins the result table.";
    return "This is an operation in SQLite’s query plan. The rows follow the plan.";
  }
  if (!at) return "Start with these arguments. Predict the result before pressing Play.";
  if (step.skipped) return "Intermediate operations were skipped. Compare the highlighted values with the previous snapshot.";
  const changes = step.changed.map(name => {
    const from = step.before[name], to = step.values[name];
    if (Array.isArray(to) && Array.isArray(from)) {
      const i = to.findIndex((v,j) => !same(v,from[j]));
      if (to.length !== from.length) return name+" length "+from.length+" → "+to.length;
      if (i >= 0) return name+"["+i+"] updated";
    }
    if (Array.isArray(to) || (typeof to === "object" && to !== null))
      return name + (from === undefined ? " initialized" : " updated");
    return name+" "+(from===undefined?"":display(from)+" → ")+display(to);
  });
  if (changes.length) return changes.slice(0,4).join("   ·   ");
  if (next.depth > step.depth) return "Enter "+next.scope+" and follow its local variables.";
  if (next.depth < step.depth) return "Return to "+next.scope+" and resume the caller.";
  if (/^(if|elif|while|for)\b/.test(step.code))
    return "Follow the condition. Execution continues at trace line "+next.line+".";
  return "The visible values stay the same. Continue to trace line "+next.line+".";
}
