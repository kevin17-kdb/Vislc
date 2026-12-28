"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { library, type Entry } from "@/lib/leetcode/library";
import { trace, presets } from "@/lib/leetcode/steps";
import { useExplorerStore } from "@/store/explorerStore";
import { PATTERN_CATALOG } from "@/lib/patterns/catalog";
import dynamic from "next/dynamic";
import { Primer } from "./Primer";
import { Execution, recordedIds } from "./Execution";


const PatternLab = dynamic(() =>
  import("@/components/patterns/PatternLabView").then((m) => m.PatternLabView),
);
function Player({ id, home = false }: { id: number; home?: boolean }) {
  const [pos, seek] = useState(home ? 5 : 0);
  const [playing, play] = useState(false);
  const [speed, setSpeed] = useState(1);
  const steps = trace(id);
  const last = steps.length - 1;
  const frame = steps[pos];
  function go(i: number) {
    play(false);
    seek(i);
  }
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (pos >= last) play(false);
      else seek(pos + 1);
    }, 1350 / speed);
    return () => clearTimeout(t);
  }, [playing, pos, last, speed]);
  return (
    <section className="vl-player">
      <div className="vl-row">
        <strong>
          <span className="vl-dot" /> Sliding window
        </strong>
        <small>
          STEP {pos + 1} / {steps.length}
        </small>
      </div>
      <div className="vl-board">
        <div className="vl-cells">
          {frame.values.map((x, i) => (
            <div
              key={i}
              className={i >= frame.left && i <= frame.right ? "lit" : ""}
            >
              <small>{i}</small>
              <b>{x}</b>
              <em>
                {i === frame.left && i === frame.right ? "L R" :
                  i === frame.left ? "L" : i === frame.right ? "R" : ""}
              </em>
            </div>
          ))}
        </div>
        <div className="window-stats">
          <span>Window length <b>{Math.max(0, frame.right-frame.left+1)}</b></span>
          {frame.state.split("    ").map(pair => <code key={pair}>{pair}</code>)}
        </div>
      </div>
      <div className="vl-caption" aria-live="polite">
        <strong>{frame.title}</strong>
        <p>{frame.why}</p>
      </div>
      <div className="vl-transport">
        <button aria-label="Restart" onClick={() => go(0)}>
          ↺
        </button>
        <button
          aria-label="Previous step"
          disabled={!pos}
          onClick={() => go(pos - 1)}
        >
          ‹
        </button>
        <button
          className="vl-primary"
          onClick={() => {
            if (pos === last) seek(0);
            play(!playing);
          }}
        >
          {playing ? "Ⅱ Pause" : pos === last ? "Replay" : "▶ Play"}
        </button>
        <button
          aria-label="Next step"
          disabled={pos === last}
          onClick={() => go(pos + 1)}
        >
          ›
        </button>
        <input
          type="range"
          aria-label="Step"
          min="0"
          max={last}
          value={pos}
          onChange={(e) => go(+e.target.value)}
        />
        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => setSpeed(+e.target.value)}
        >
          {[0.5, 1, 1.5, 2].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
const tracks = [
  ["Sliding window", [904, 3, 424, 567, 76]],
  ["Two pointers", [125, 167, 11, 15, 42]],
  ["Dynamic programming", [70, 198, 322, 300, 1143]],
  ["Graphs & grids", [200, 994, 133, 207, 210]],
] as const;
export function Home() {
  const [tab, select] = useState(0);
  const status = useExplorerStore((s) => s.statusBySlug);
  const solved = library.filter((p) => status[p.slug] === "solved").length;
  return (
    <div className="vl">
      <div className="vl-row vl-intro">
        <div>
          <small>VISLC / PRACTICE</small>
          <h1>Algorithm studio</h1>
          <p>{recordedIds.size.toLocaleString("en-US")} checked replays · Follow the code one step at a time.</p>
        </div>
        <form action="/explorer">
          <input
            aria-label="Search problems"
            name="q"
            placeholder="Search by title, topic or #ID"
          />
          <button aria-label="Search">⌕</button>
        </form>
      </div>
      <div className="vl-hero">
        <div>
          <small>FEATURED LESSON　 /　 #904</small>
          <h2>Fruit Into Baskets</h2>
          <p>
            Collect the longest run of fruit using two baskets. Watch what
            happens when a third type arrives.
          </p>
          <Link className="vl-primary" href="/explorer/fruit-into-baskets">
            Open lesson　↗
          </Link>
          <Link href="/demos">More demos →</Link>
        </div>
        <Player id={904} home />
      </div>
      <div className="vl-row">
        <h2>Practice by pattern</h2>
        <Link href="/explorer">
          All {library.length.toLocaleString("en-US")} problems →
        </Link>
      </div>
      <div className="vl-tabs">
        {tracks.map(([t], i) => (
          <button key={t} aria-pressed={tab === i} onClick={() => select(i)}>
            {t}
          </button>
        ))}
      </div>
      <div className="vl-list">
        {tracks[tab][1].map((id) => {
          const p = library[id - 1];
          return (
            <Link key={id} href={"/explorer/" + p.slug}>
              <code>{status[p.slug] === "solved" ? "✓" : "#" + id}</code>
              <strong>{p.title}</strong>
              <span className={p.difficulty}>{p.difficulty}</span>↗
            </Link>
          );
        })}
      </div>
      <div className="vl-row">
        <p>{solved} solved across the library</p>
        <Link href="/learn">Explore CS labs →</Link>
      </div>
    </div>
  );
}

export function Study({
  entry: p,
  extra = false,
}: {
  entry: Entry;
  extra?: boolean;
}) {
  const {
    statusBySlug,
    setProblemStatus,
    bookmarks,
    toggleBookmark,
    notesBySlug,
    setProblemNote,
  } = useExplorerStore();
  const pattern = PATTERN_CATALOG.find((t) => t.slug === p.patternSlug);
  const [open, expand] = useState(false);
  const next = library[p.id];
  const lesson = presets[p.id];
  return (
    <div className="vl">
      <div className="vl-row">
        <Link href="/explorer">← Problem library</Link>
        {next && (
          <Link href={"/explorer/" + next.slug}>Next · #{next.id} →</Link>
        )}
      </div>
      <div className="vl-row">
        <div>
          <small>
            #{p.id}　 /　 {p.difficulty} {p.paid ? "· Premium" : ""}
          </small>
          <h1>{p.title}</h1>
        </div>
        <a href={p.officialUrl} target="_blank" rel="noreferrer">
          LeetCode ↗
        </a>
      </div>
      <div className="vl-tabs">
        {p.tags.map((s) => (
          <Link key={s} href={"/explorer?q=" + encodeURIComponent(s)}>
            {s}
          </Link>
        ))}
      </div>
      {lesson && (
        <>
          <p>{lesson[1]}</p>
          <Player key={p.id} id={p.id} />
        </>
      )}
      {!extra && <Execution key={p.id} id={p.id}/>}

      {!lesson && !recordedIds.has(p.id) && (
        <section className="vl-list vl-guide">
          {pattern ? (
            <>
              <small>SHARED PATTERN DEMO</small>
              <h2>{pattern.title}</h2>
              <p>{pattern.invariant}</p>
              <button
                className="vl-primary"
                aria-expanded={open}
                onClick={() => expand(!open)}
              >
                {open ? "Close demo" : "Run shared demo"}
              </button>
              {open && <PatternLab key={p.slug} pattern={pattern} />}
              <Link href={"/patterns/" + pattern.slug}>
                Visualize the pattern →
              </Link>
            </>
          ) : (
            <>
              <Primer entry={p} key={p.id} />
              <Link href={p.category === "SQL" ? "/sql" : "/fundamentals"}>
                {p.category === "SQL"
                  ? "Open the SQL lab"
                  : "Open the data structures lab"}{" "}
                →
              </Link>
            </>
          )}
        </section>
      )}
      {!extra && (
        <>
          <div className="vl-tabs">
            <button
              aria-pressed={!!bookmarks[p.slug]}
              onClick={() => toggleBookmark(p.slug)}
            >
              {bookmarks[p.slug] ? "★ Saved" : "☆ Save"}
            </button>
            {(["todo", "revisit", "solved"] as const).map((s, i) => (
              <button
                key={s}
                aria-pressed={(statusBySlug[p.slug] ?? "todo") === s}
                onClick={() => setProblemStatus(p.slug, s)}
              >
                {["To do", "Revisit", "Solved"][i]}
              </button>
            ))}
          </div>
          <textarea
            aria-label="Study notes"
            placeholder="What stays true at each step? Save your notes here…"
            value={notesBySlug[p.slug] ?? ""}
            onChange={(e) => setProblemNote(p.slug, e.target.value)}
          />
        </>
      )}
    </div>
  );
}
