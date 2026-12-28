"use client";
import { SceneDiagram } from "./SceneDiagram";
import Link from "next/link";
import { useState, useEffect } from "react";
import { experiments } from "@/lib/learn/experiments";

export function LessonBench() {
  const [topic, select] = useState(0);
  return (
    <section className="bench" aria-label="Interactive lesson previews">
      <div className="bench-top">
        <strong>Try a lesson</strong>
        <span>Choose a topic, then change the input</span>
      </div>
      <div className="bench-tabs">
        {experiments.map((item, i) => (
          <button
            key={item.topic}
            aria-pressed={i === topic}
            onClick={() => select(i)}
          >
            {item.topic}
          </button>
        ))}
      </div>
      <Experiment key={topic} index={topic} />
    </section>
  );
}

export function Experiment({ index }: { index: number }) {
  const lesson = experiments[index];
  const [parameter, change] = useState(lesson.initial);
  const [step, seek] = useState(0);
  const [playing, play] = useState(false);
  const frames = lesson.run(parameter);
  const last = frames.length - 1;
  const scene = frames[step];
  const peak = Math.max(1, ...frames.flatMap((f) => f.bars.map((b) => b[1])));
  function go(i: number) {
    play(false);
    seek(i);
  }
  useEffect(() => {
    if (!playing || step >= last) return;
    const timer = setTimeout(() => {
      seek(step + 1);
      if (step + 1 === last) play(false);
    }, 1850);
    return () => clearTimeout(timer);
  }, [step, playing, last]);
  return (
    <>
      <div className="bench-title">
        <h2>{lesson.title}</h2>
        <Link href={lesson.href}>Open full lab ↗</Link>
      </div>
      <div className="bench-body">
        <div>
          <label className="bench-range">
            {lesson.parameter} <output>{parameter}</output>
            <input
              type="range"
              min={lesson.min}
              max={lesson.max}
              value={parameter}
              aria-label={lesson.parameter}
              onChange={(e) => {
                go(0);
                change(+e.target.value);
              }}
            />
          </label>
          <div className="bench-table">
            <table>
              <thead>
                <tr>
                  {scene.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {scene.rows.map((row, i) => (
                  <tr key={i} data-active={scene.focus.includes(i)}>
                    {row.map((v, j) => (
                      <td key={j}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="bench-graphic">
          <SceneDiagram
            topic={lesson.topic}
            scene={scene}
            parameter={parameter}
            step={step}
          />
          <div className="lesson-chart">
            <small>{scene.metric}</small>
            <div className="bench-bars">
              {scene.bars.map(([name, value], i) => (
                <div
                  key={name}
                  data-focus={
                    scene.focus.includes(i) &&
                    scene.rows.length === scene.bars.length
                  }
                >
                  <span>{name}</span>
                  <div>
                    <i style={{ width: (value / peak) * 100 + "%" }} />
                  </div>
                  <b>{value}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="bench-note" aria-live="polite">
        <strong>{scene.label}</strong>
        <p>{scene.why}</p>
      </div>
      <div className="bench-foot">
        <button
          onClick={() => {
            go(0);
            change(lesson.initial);
          }}
        >
          Reset
        </button>
        <button
          disabled={!step}
          aria-label="Previous lesson step"
          onClick={() => go(step - 1)}
        >
          ←
        </button>
        <button
          className="bench-play"
          onClick={() => {
            if (step === last) seek(0);
            play(!playing);
          }}
        >
          {playing ? "Pause" : step === last ? "Replay" : "▶ Play"}
        </button>
        <button
          disabled={step === last}
          aria-label="Next lesson step"
          onClick={() => go(step + 1)}
        >
          →
        </button>
        <input
          type="range"
          aria-label="Lesson progress"
          value={step}
          min={0}
          max={last}
          onChange={(e) => go(+e.target.value)}
        />
        <span>
          {step + 1} / {frames.length}
        </span>
      </div>
    </>
  );
}
