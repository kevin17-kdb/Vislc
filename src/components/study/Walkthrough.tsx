"use client";
import { useState, useEffect } from "react";
import type { Entry } from "@/lib/leetcode/library";

function source(p: Entry) {
  const start = Math.floor(p.id / 100) * 100;
  const pad = (n: number) => String(n).padStart(4, "0");
  return (
    "https://raw.githubusercontent.com/doocs/leetcode/main/solution/" +
    pad(start) +
    "-" +
    pad(start + 99) +
    "/" +
    pad(p.id) +
    "." +
    encodeURIComponent(p.title) +
    "/README_EN.md"
  );
}
function guide(line: string) {
  const s = line.trim();
  if (/^(while|for) /.test(s))
    return [
      "Loop",
      "Which values change each time? Find the stopping condition.",
    ];
  if (/^(if |else|elif )/.test(s))
    return [
      "Branch",
      "Predict which path the sample takes before reading the next line.",
    ];
  if (/^(return|yield)/.test(s))
    return ["Output", "Compare this value with the expected output."];
  if (/^(class |def )/.test(s))
    return ["Definition", "Identify the inputs and the expected return type."];
  if (/^(select|from|where|group by|join|order by)/i.test(s))
    return ["Query", "Which rows or columns survive this clause?"];
  if (s.includes("="))
    return [
      "Update",
      "Write the new value beside the old one. Which later line reads it?",
    ];
  return [
    "Operation",
    "Check which data structure this operation reads or changes.",
  ];
}
function parse(text: string) {
  const lines =
    text
      .match(
        /\x60{3}(?:python3?|mysql|sql|typescript|ts|javascript|java|cpp)\s*\n([\s\S]*?)\x60{3}/i,
      )?.[1]
      .split("\n")
      .filter((s) => s.trim() && !s.trim().startsWith("#"))
      .slice(0, 160) ?? [];
  const examples = Array.from(
    text.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/gi),
    (m) =>
      m[1]
        .replace(/<[^>]+>/g, "")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&quot;", '"')
        .trim(),
  )
    .filter((t) => /input/i.test(t) && /output/i.test(t))
    .slice(0, 5);
  return { lines, examples };
}
function Example({ text }: { text: string }) {
  const [input, output] = text.split(/output\s*:?/i);
  const tokens =
    input
      .replace(/^input\s*:?/i, "")
      .match(/"[^"]*"|-?\d+(?:\.\d+)?|null|true|false/g) ?? [];
  return (
    <div className="vl-example">
      <pre>{input.trim()}</pre>
      {tokens.length > 0 && tokens.length <= 64 && (
        <div className="vl-tokens">
          {tokens.map((t, i) => (
            <b key={i}>
              <small>{i}</small>
              {t}
            </b>
          ))}
        </div>
      )}
      <details>
        <summary>Predict the output, then reveal</summary>
        <pre>{output?.trim()}</pre>
      </details>
    </div>
  );
}
export function Walkthrough({ entry }: { entry: Entry }) {
  const [data, set] = useState<ReturnType<typeof parse> | null>(null);
  const [retry, refresh] = useState(0);
  const [idx, select] = useState(0);
  const [ex, choose] = useState(0);
  const url = source(entry);
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => c.abort(), 10000);
    let active = true;
    fetch(url, {
      signal: c.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const text = await res.text();
        if (!text.includes("leetcode.com/problems/" + entry.canonical))
          throw Error();
        if (active) set(parse(text));
      })
      .catch(() => {
        if (active) set({ lines: [], examples: [] });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      c.abort();
      clearTimeout(timer);
    };
  }, [url, entry.canonical, retry]);
  if (!data) return <p>Looking for a worked example…</p>;
  const { examples, lines } = data;
  if (!examples.length && !lines.length)
    return (
      <p>
        Online example unavailable.{" "}
        <button
          onClick={() => {
            set(null);
            refresh(retry + 1);
          }}
        >
          Retry
        </button>{" "}
        · <a href={entry.officialUrl}>View problem ↗</a>
      </p>
    );
  return (
    <section className="vl-guide vl-list">
      <small>WORKED EXAMPLE</small>
      {examples.length > 0 && (
        <>
          <div className="vl-tabs">
            {examples.map((_, i) => (
              <button key={i} aria-pressed={i === ex} onClick={() => choose(i)}>
                Example {i + 1}
              </button>
            ))}
          </div>
          <Example key={ex} text={examples[ex]} />
        </>
      )}
      {lines.length > 0 && (
        <>
          <h2>Solution map</h2>
          <p>
            Read in source order. Select a line to inspect its role. This view
            does not execute code.
          </p>
          <div className="vl-map">
            {lines.map((line, i) => (
              <button
                key={i}
                aria-pressed={idx === i}
                onClick={() => select(i)}
              >
                <small>
                  {i + 1} · {guide(line)[0]}
                </small>
                <code>{line}</code>
              </button>
            ))}
          </div>
          <div className="vl-row">
            <button disabled={!idx} onClick={() => select(idx - 1)}>
              ← Back
            </button>
            <strong>
              {guide(lines[idx])[0]} · {idx + 1}/{lines.length}
            </strong>
            <button
              disabled={idx === lines.length - 1}
              onClick={() => select(idx + 1)}
            >
              Next →
            </button>
          </div>
          <pre>{lines[idx].trim()}</pre>
          <p>{guide(lines[idx])[1]}</p>
        </>
      )}
      <p>
        Examples from <a href={entry.officialUrl}>LeetCode</a> · Solution
        adapted from{" "}
        <a
          href={url.replace(
            "raw.githubusercontent.com/doocs/leetcode/main",
            "github.com/doocs/leetcode/blob/main",
          )}
        >
          Doocs
        </a>{" "}
        ·{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
      </p>
    </section>
  );
}
