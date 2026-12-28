"use client";
import { useState } from "react";
import type { Entry } from "@/lib/leetcode/library";

type Step = [string, string, string];
type Lesson = [string, Step[]];
function lesson(p: Entry): Lesson {
  const has = (t: string) => p.tags.includes(t);
  if (has("Database"))
    return [
      "Group rows and count",
      [
        [
          "Read rows",
          "A:5   B:3   A:7",
          "Two rows share the key A. Predict the number of output groups.",
        ],
        [
          "GROUP BY key",
          "A → [5,7]     B → [3]",
          "Matching keys collapse into a single group.",
        ],
        ["COUNT(*)", "A → 2     B → 1", "Count rows inside each group."],
        [
          "HAVING COUNT(*) > 1",
          "A → 2",
          "Filter after grouping. Only A survives.",
        ],
      ],
    ];
  if (has("Linked List"))
    return [
      "Reverse links",
      [
        [
          "Start",
          "∅  |  A → B → C",
          "Keep a separate pointer to the reversed prefix.",
        ],
        [
          "Save B, reverse A",
          "A → ∅  |  B → C",
          "Saving the next node first prevents losing the suffix.",
        ],
        [
          "Save C, reverse B",
          "B → A → ∅  |  C",
          "B now points to the previous head.",
        ],
        [
          "Reverse C",
          "C → B → A → ∅",
          "There is no remaining suffix. C is the new head.",
        ],
      ],
    ];
  if (has("Stack") || has("Recursion"))
    return [
      "Last in, first out",
      [
        ["Push A", "[ A ]", "Start a new operation."],
        ["Push B", "[ A, B ]", "Pause A while B completes."],
        ["Pop B", "[ A ]", "Remove the latest pending item first."],
        ["Pop A", "[ ]", "The stack is empty."],
      ],
    ];
  if (has("Matrix"))
    return [
      "Row-major traversal",
      Array.from({ length: 6 }, (_, i) => [
        "Cell (" + Math.floor(i / 3) + ", " + (i % 3) + ")",
        Array.from(
          { length: 6 },
          (_, j) =>
            (j === 3 ? "\n" : "") + (j === i ? "◉  " : j < i ? "✓  " : "○  "),
        ).join(""),
        "Flat index = row × 3 + column = " + i + ".",
      ]),
    ];
  if (has("Math") || has("Number Theory") || /divis|gcd|factor/i.test(p.title))
    return [
      "Find the greatest common divisor",
      [
        [
          "Divide",
          "48 = 1 × 30 + 18",
          "A common divisor of both numbers divides the remainder.",
        ],
        [
          "Replace the pair",
          "30 = 1 × 18 + 12",
          "Keep the smaller number and the remainder.",
        ],
        ["Repeat", "18 = 1 × 12 + 6", "The remainder decreases at every step."],
        ["Stop at zero", "12 = 2 × 6 + 0", "The last nonzero divisor is 6."],
      ],
    ];
  if (has("Sorting") || has("Ordered Set"))
    return [
      "Insert into a sorted prefix",
      [
        ["Start", "[4]  2  5  1", "A single value is always sorted."],
        ["Insert 2", "[2  4]  5  1", "Shift 4 one place right."],
        ["Insert 5", "[2  4  5]  1", "5 already belongs at the right edge."],
        [
          "Insert 1",
          "[1  2  4  5]",
          "Shift the entire prefix before placing 1.",
        ],
      ],
    ];
  if (
    has("Concurrency") ||
    /promise|async|timeout|sleep|debounce/i.test(p.title)
  )
    return [
      "Scheduling two tasks",
      [
        ["Enqueue", "ready [A, B]", "A starts first."],
        [
          "A waits for I/O",
          "ready [B]  waiting [A]",
          "B can run during the wait.",
        ],
        [
          "B completes",
          "done [B]  waiting [A]",
          "Completion order can differ from start order.",
        ],
        ["A resumes", "done [B, A]", "The result arrives and A finishes."],
      ],
    ];
  if (has("String") || has("Trie") || /string|letter|character/i.test(p.title))
    return [
      "Track character counts",
      Array.from("abaca", (_, i) => [
        "Read index " + i,
        "abaca".slice(0, i + 1) +
          "  →  " +
          [..."abc"]
            .map(
              (c) =>
                c +
                " × " +
                [..."abaca".slice(0, i + 1)].filter((x) => x === c).length,
            )
            .join("   "),
        "Only the count of " + "abaca"[i] + " changes.",
      ]),
    ];
  return [
    "Trace an accumulator",
    [2, 5, 1, 4].map((n, i, a) => [
      "Read index " + i,
      a.slice(0, i + 1).join(" + ") +
        " = " +
        a.slice(0, i + 1).reduce((x, y) => x + y, 0),
      "Add " +
        n +
        " to the previous total. The accumulator now represents the whole prefix.",
    ]),
  ];
}
export function Primer({ entry }: { entry: Entry }) {
  const [title, steps] = lesson(entry);
  const [i, go] = useState(0);
  return (
    <div className="vl-player">
      <div className="vl-row">
        <strong>{title}</strong>
        <small>
          SHARED EXERCISE · {i + 1}/{steps.length}
        </small>
      </div>
      <div className="vl-board">
        <pre>{steps[i][1]}</pre>
      </div>
      <div className="vl-caption" aria-live="polite">
        <strong>{steps[i][0]}</strong>
        <p>{steps[i][2]}</p>
      </div>
      <div className="vl-row">
        <button disabled={!i} onClick={() => go(i - 1)}>
          ← Previous
        </button>
        <button
          className="vl-primary"
          onClick={() => go((i + 1) % steps.length)}
        >
          {i === steps.length - 1 ? "Restart" : "Next step →"}
        </button>
      </div>
    </div>
  );
}
