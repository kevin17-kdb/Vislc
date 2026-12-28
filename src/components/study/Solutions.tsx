"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CodeXml, Copy, ChevronUp } from "lucide-react";
import { coreSolutions } from "@/lib/leetcode/coreSolutions";
import { readingNotes } from "@/lib/leetcode/readingNotes";
import windows from "@/lib/leetcode/windowSolutions.json";
import { library } from "@/lib/leetcode/library";
import { extraSolutions } from "@/lib/leetcode/extraSolutions";
import type { MultiLangSolution } from "@/lib/leetcode/types";

const labels = {
  sql: "SQL",
  cpp: "C++",
  python: "Python",
  java: "Java",
  ts: "TypeScript",
  js: "JavaScript",
  cs: "C#",
  bash: "Bash",
};
type Language = keyof typeof labels;
type Reference = {
  code: Partial<Record<Language, string>>;
  sources: Partial<Record<Language, string>>;
  path: string;
  approach?: Partial<Record<Language, string>>;
};
const key = "vislc:solution-language";
let current = "";
function subscribe(update: () => void) {
  window.addEventListener(key, update);
  return () => window.removeEventListener(key, update);
}
function preference() {
  try {
    return current || localStorage.getItem(key) || "";
  } catch {
    return current;
  }
}
function choose(language: Language) {
  current = language;
  try {
    localStorage.setItem(key, language);
  } catch {
    /* session only */
  }
  window.dispatchEvent(new Event(key));
}

export function Solutions({
  id,
  drawer = false,
  local,
}: {
  id: number;
  drawer?: boolean;
  local?: MultiLangSolution;
}) {
  const [data, setData] = useState<Reference>();
  const [retry, refresh] = useState(0);
  const [failed, fail] = useState(false);
  const [open, expand] = useState(true);
  const preferred = useSyncExternalStore(subscribe, preference, () => "");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/solutions/" + Math.floor(id / 50) + ".json", {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw Error();
        const item = (await response.json())[id];
        if (!item?.code) throw Error();
        if (!controller.signal.aborted) setData(item);
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [id, retry]);

  if (failed)
    return (
      <div className="solution-bar">
        Solutions unavailable
        <button
          onClick={() => {
            fail(false);
            refresh(retry + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  if (!data) return <div className="solution-bar">Loading solutions…</div>;
  const code = { ...extraSolutions[id], ...data.code };
  if (local && !code.sql) {
    if (/function |=>/.test(local.typescript)) code.ts = local.typescript;
    if (local.csharp.includes("{")) code.cs = local.csharp;
  }
  const lesson:
    | (Partial<Record<Language, string>> & {
        idea: string;
        space: string;
        time?: string;
      })
    | undefined =
    coreSolutions[id] ?? windows[String(id) as keyof typeof windows];
  const languages = (Object.keys(labels) as Language[]).filter(
    (lang) => code[lang],
  );
  const lang = languages.find((l) => l === preferred) ?? languages[0];
  if (!lang)
    return (
      <div className="solution-bar">
        Replay only
        <a
          href={`https://leetcode.com/problems/${library[id - 1].canonical}/solutions/`}
        >
          Community solutions ↗
        </a>
      </div>
    );
  const simple = lesson?.[lang];
  const source = data.sources[lang];
  const url = source
    ? "https://github.com/walkccc/LeetCode/blob/9b85aa15e086d0b5dc1ead7184bca547942e6ff6/" +
      source
    : "https://github.com/doocs/leetcode/blob/0514d2fde7c40a85e8023ec333046a32bdb9c8b5/" +
      data.path;
  return (
    <section className="solution" aria-label="Reference solutions">
      <div className="solution-bar">
        <strong>
          <CodeXml size={18} /> Solution
        </strong>
        <div role="group" aria-label="Solution language">
          {languages.map((l) => (
            <button
              key={l}
              aria-pressed={lang === l}
              aria-expanded={open && lang === l}
              onClick={(event) => {
                choose(l);
                expand(true);
                const panel = event.currentTarget.closest(".study-split");
                if (panel && window.matchMedia("(max-width:960px)").matches)
                  panel
                    .querySelector(".reference")
                    ?.scrollIntoView({ block: "start" });
              }}
            >
              {labels[l]}
            </button>
          ))}
        </div>
        {open && !drawer && (
          <button aria-label="Hide solution" onClick={() => expand(false)}>
            <ChevronUp size={18} />
          </button>
        )}
      </div>
      {open && (
        <div className="reference">
          {simple && lesson && (
            <div className="solution-idea">
              <strong>
                {lesson.time ??
                  ([76, 438, 567].includes(id) ? "O(n + m)" : "O(n)")}{" "}
                time · {lesson.space} extra space
              </strong>
              <p>{lesson.idea}</p>
            </div>
          )}
          {!simple && (readingNotes[id] || data.approach?.[lang]) && (
            <div className="solution-idea">
              <strong>{data.approach?.[lang] ?? "Key idea"}</strong>
              {readingNotes[id] && <p>{readingNotes[id]}</p>}
            </div>
          )}
          <Code
            language={labels[lang]}
            key={lang}
            text={simple ?? code[lang]!}
          />
          <div className="credit">
            {!simple && data.code[lang] ? (
              <>
                <a href={url}>
                  {source ? "Peng-Yu Chen · MIT" : "Doocs · CC BY-SA 4.0"}
                </a>{" "}
                · <a href="/solutions/NOTICE.txt">Credits</a>
              </>
            ) : (
              "Vislc"
            )}
            {" · The recording runs independently of this code."}
          </div>
        </div>
      )}
    </section>
  );
}

function Code({ text, language }: { text: string; language: string }) {
  const [status, setStatus] = useState("Copy");
  const [wrap, setWrap] = useState(true);
  const lines = text.split("\n");
  return (
    <>
      <div className="code-tools">
        <strong>{language} solution</strong>
        <button
          className="copy-code"
          aria-pressed={wrap}
          onClick={() => setWrap(!wrap)}
        >
          Wrap lines
        </button>
        <button
          className="copy-code"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setStatus("Copied");
            } catch {
              setStatus("Select code to copy");
            }
          }}
        >
          <Copy size={14} />
          {status}
        </button>
      </div>
      <pre data-wrap={wrap} tabIndex={0}>
        <code>
          {lines.map((line, i) => (
            <span key={i} data-number={i + 1}>
              {line
                .split(
                  /(\b(?:class|def|public|private|return|if|else|elif|while|for|in|int|void|bool|long|new|const|var|static|SELECT|FROM|WHERE|JOIN)\b)/g,
                )
                .map((token, j) => (j % 2 ? <b key={j}>{token}</b> : token))}
              {i < lines.length - 1 ? "\n" : ""}
            </span>
          ))}
        </code>
      </pre>
    </>
  );
}
