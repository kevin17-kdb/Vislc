"use client";
import { useState } from "react";
import { experiments } from "@/lib/learn/experiments";
import { Experiment } from "./LessonBench";

export function Interactive({ name }: { name: string }) {
  const i = experiments.findIndex((x) => x.topic === name);
  if (i >= 0)
    return (
      <section className="bench" aria-label="Interactive example">
        <Experiment index={i} />
      </section>
    );
  return (
    <section className="live-example">
      {name === "pipeline" ? (
        <Pipeline />
      ) : name === "timing" ? (
        <Timing />
      ) : name === "attention" ? (
        <Attention />
      ) : name === "closure" ? (
        <Counters />
      ) : name === "loop" ? (
        <Queue />
      ) : name === "refs" ? (
        <References />
      ) : name === "gradient" ? (
        <Gradient />
      ) : null}
    </section>
  );
}
function Counters() {
  const [a, setA] = useState(0),
    [b, setB] = useState(0);
  return (
    <>
      <h3>Two calls to counter()</h3>
      <p>
        Call each function. The same function body reads a different saved
        variable.
      </p>
      <div className="live-pair">
        {[a, b].map((value, i) => (
          <div key={i}>
            <span>Environment {i ? "B" : "A"}</span>
            <output>n = {value}</output>
            <button onClick={() => (i ? setB(b + 1) : setA(a + 1))}>
              Call {i ? "b" : "a"}()
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() => {
          setA(0);
          setB(0);
        }}
      >
        Reset both
      </button>
    </>
  );
}
function References() {
  const [split, copy] = useState(false),
    [n, set] = useState(1);
  return (
    <>
      <h3>Follow the nested reference</h3>
      <p>Choose how to construct b. Increment its score and watch a.</p>
      <div className="lesson-buttons">
        {["Shallow spread", "Copy nested user"].map((s, i) => (
          <button
            key={s}
            aria-pressed={split === Boolean(i)}
            onClick={() => {
              copy(Boolean(i));
              set(1);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <pre>
        {split
          ? "const b = { ...a, user: { ...a.user } };"
          : "const b = { ...a };"}
      </pre>
      <div className="live-pair">
        {["a", "b"].map((k, i) => (
          <div key={k}>
            <span>
              {k}.user → {i && split ? "object 2" : "object 1"}
            </span>
            <output>score = {!i && split ? 1 : n}</output>
          </div>
        ))}
      </div>
      <button onClick={() => set(n + 1)}>Run b.user.score++</button>
    </>
  );
}
function Queue() {
  const [at, go] = useState(0);
  const states = [
    ["Enter the script", "script", "", "", ""],
    ["Log A", "script", "", "", "A"],
    ["Register the timer", "script", "", "B", "A"],
    ["Queue promise reaction", "script", "C", "B", "A"],
    ["Log D and finish script", "", "C", "B", "A D"],
    ["Drain the microtask queue", "C", "", "B", "A D C"],
    ["Run the timer when eligible", "B", "", "", "A D C B"],
    ["Finish the callback", "", "", "", "A D C B"],
  ];
  return (
    <>
      <h3>Where does each callback wait?</h3>
      <div className="queue-view">
        {["Stack", "Microtasks", "Timer", "Console"].map((s, i) => (
          <div key={s}>
            {s}
            <output>{states[at][i + 1] || "—"}</output>
          </div>
        ))}
      </div>
      <p aria-live="polite">
        {at + 1} / {states.length} · {states[at][0]}
      </p>
      <div className="lesson-buttons">
        <button disabled={!at} onClick={() => go(at - 1)}>
          Previous
        </button>
        <button onClick={() => go((at + 1) % states.length)}>
          {at === states.length - 1 ? "Restart" : "Next step"}
        </button>
      </div>
    </>
  );
}
function Gradient() {
  const [rate, change] = useState(0.1);
  const w = 1 + 8 * rate,
    loss = (2 * w - 6) ** 2 / 2;
  const x = (v: number) => 30 + v * 32,
    y = (v: number) => 155 - v * 1.75;
  return (
    <>
      <h3>Take one gradient step</h3>
      <p>
        Start at w = 1 for the model ŷ = 2w with target 6. The bottom of the
        curve is w = 3.
      </p>
      <svg
        viewBox="0 0 360 184"
        role="img"
        aria-label={"Loss after one step " + loss.toFixed(2)}
      >
        <path
          d="M30 8V155H345"
          stroke="currentColor"
          opacity=".4"
          fill="none"
        />
        <polyline
          fill="none"
          stroke="var(--accent-cyan)"
          strokeWidth="2.5"
          points={Array.from(
            { length: 93 },
            (_, i) => x(i / 10) + "," + y(2 * (i / 10 - 3) ** 2),
          ).join(" ")}
        />
        {[1, 3, 5, 7, 9].map((i) => (
          <text
            key={i}
            x={x(i)}
            y="174"
            textAnchor="middle"
            fontSize="11"
            fill="currentColor"
          >
            {i}
          </text>
        ))}
        <circle cx={x(1)} cy={y(8)} r="5" fill="var(--accent-violet)" />
        <circle cx={x(w)} cy={y(loss)} r="6" fill="var(--accent-emerald)" />
      </svg>
      <label>
        Learning rate {rate.toFixed(2)}
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={rate}
          onChange={(e) => change(+e.target.value)}
        />
      </label>
      <p aria-live="polite">
        w = {w.toFixed(2)} · Loss 8 → {loss.toFixed(2)} ·{" "}
        {loss > 8
          ? "Overshot the minimum"
          : loss === 0
            ? "At the minimum"
            : loss === 8
              ? "No improvement"
              : "Lower loss"}
      </p>
    </>
  );
}
function Timing() {
  const [duration, change] = useState(150);
  const [parallel, setParallel] = useState(true);
  const end = 20 + (parallel ? Math.max(duration, 80) : 80 + duration);
  const stages: [string, number, number][] = [
    ["Parse", 0, 20],
    ["Read A", 20, 80],
    ["Read B", parallel ? 20 : 100, duration],
    ["Encode", end, 30],
  ];
  return (
    <>
      <h3>Find the critical path</h3>
      <div className="lesson-buttons">
        {["Parallel", "Sequential"].map((s, i) => (
          <button
            key={s}
            aria-pressed={parallel === (i === 0)}
            onClick={() => setParallel(i === 0)}
          >
            {s}
          </button>
        ))}
      </div>
      <label>
        Read B · {duration} ms
        <input
          type="range"
          min={20}
          max={260}
          step={10}
          value={duration}
          onChange={(e) => change(+e.target.value)}
        />
      </label>
      {stages.map(([name, start, len]) => (
        <div className="time-row" key={name}>
          <span>{name}</span>
          <div>
            <i style={{ marginLeft: start / 4 + "%", width: len / 4 + "%" }} />
          </div>
          <span>{len} ms</span>
        </div>
      ))}
      <output>
        {end + 30} ms total · {end + 30 <= 300 ? "within" : "over"} budget
      </output>
    </>
  );
}
function Pipeline() {
  const [min, setMin] = useState(20);
  const source = [10, 20, 30],
    filtered = source.filter((n) => n >= min),
    mapped = filtered.map((n) => n * 0.9);
  return (
    <>
      <h3>Follow the array</h3>
      <label>
        Keep prices at least {min}
        <input
          type="range"
          min="0"
          max="40"
          value={min}
          step="5"
          onChange={(e) => setMin(+e.target.value)}
        />
      </label>
      {[source, filtered, mapped, [mapped.reduce((a, b) => a + b, 0)]].map(
        (row, i) => (
          <div className="array-stage" key={i}>
            <code>{["input", "filter", "map", "reduce"][i]}</code>
            {row.length ? row.map((x, j) => <span key={j}>{x}</span>) : "[]"}
          </div>
        ),
      )}
    </>
  );
}
function Attention() {
  const [ratio, set] = useState(3);
  const [mask, toggle] = useState(false);
  const weights = mask ? [1, 0] : [1 / (1 + ratio), ratio / (1 + ratio)];
  return (
    <>
      <h3>Combine two values</h3>
      <label>
        Relative weight of the second token · {ratio}×
        <input
          type="range"
          min="1"
          max="9"
          value={ratio}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <button aria-pressed={mask} onClick={() => toggle(!mask)}>
        {mask ? "Unmask second token" : "Mask second token"}
      </button>
      {weights.map((w, i) => (
        <div className="time-row" key={i}>
          <span>Value {i ? 6 : 2}</span>
          <div>
            <i style={{ width: w * 100 + "%" }} />
          </div>
          <span>{(100 * w).toFixed(1)}%</span>
        </div>
      ))}
      <output>Output = {(2 * weights[0] + 6 * weights[1]).toFixed(2)}</output>
    </>
  );
}
