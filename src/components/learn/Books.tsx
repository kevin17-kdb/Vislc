"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Braces,
  Database,
  Boxes,
  Network,
  Workflow,
  Cpu,
  Globe,
  Radio,
  Container,
  Server,
  Cloud,
  ChartSpline,
  Brain,
  ArrowRight,
  Check,
  Search,
} from "lucide-react";
import type { Course } from "@/lib/learn/courses/types";

const icons = [
  Braces,
  Database,
  Boxes,
  Network,
  Workflow,
  Cpu,
  Globe,
  Radio,
  Container,
  Server,
  Cloud,
  ChartSpline,
  Brain,
];
type Index = Pick<Course, "title" | "slug" | "group" | "summary"> & {
  chapters: string[];
};
const event = "vislc-reading";
const fallback = new Map<string, string>();
function subscribe(fn: () => void) {
  window.addEventListener(event, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(event, fn);
    window.removeEventListener("storage", fn);
  };
}
function read(key: string) {
  try {
    return fallback.get(key) ?? localStorage.getItem(key) ?? "";
  } catch {
    return fallback.get(key) ?? "";
  }
}
function useProgress(slug: string) {
  const key = "vislc:read:" + slug;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "",
  );
  const done = new Set(raw.split(",").filter(Boolean).map(Number));
  function toggle(i: number) {
    const latest = new Set(read(key).split(",").filter(Boolean).map(Number));
    if (latest.has(i)) latest.delete(i);
    else latest.add(i);
    const str = [...latest].join(",");
    try {
      localStorage.setItem(key, str);
      fallback.delete(key);
    } catch {
      fallback.set(key, str);
    }
    window.dispatchEvent(new Event(event));
  }
  return { done, toggle };
}
const url = (slug: string, i: number) => "/learn/" + slug + "/" + (i + 1);
export function Books({ catalog }: { catalog: Index[] }) {
  const [filter, select] = useState("All subjects"),
    [query, search] = useState("");
  const q = query.trim().toLowerCase();
  const matches = catalog.filter(
    (c) =>
      (filter === "All subjects" || filter === c.group) &&
      [c.title, c.summary, ...c.chapters].some((x) =>
        x.toLowerCase().includes(q),
      ),
  );
  return (
    <section className="books">
      <div className="book-tools">
        <div className="lesson-buttons">
          {["All subjects", ...new Set(catalog.map((c) => c.group))].map(
            (group) => (
              <button
                key={group}
                onClick={() => select(group)}
                aria-pressed={filter === group}
              >
                {group}
              </button>
            ),
          )}
        </div>
        <label>
          <Search size={16} />
          <input
            type="search"
            placeholder="Find a chapter"
            aria-label="Find a chapter"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="book-grid">
        {matches.map((c) => (
          <Book key={c.slug} item={c} index={catalog.indexOf(c)} query={q} />
        ))}
      </div>
      {!matches.length && (
        <p>
          No matching chapters.{" "}
          <button
            onClick={() => {
              search("");
              select("All subjects");
            }}
          >
            Clear filters
          </button>
        </p>
      )}
    </section>
  );
}
function Book({
  item,
  index,
  query,
}: {
  item: Index;
  index: number;
  query: string;
}) {
  const { done } = useProgress(item.slug);
  const first = item.chapters.findIndex((_, i) => !done.has(i));
  const match = query
    ? item.chapters.findIndex((x) => x.toLowerCase().includes(query))
    : -1;
  const Icon = icons[index] ?? Braces;
  return (
    <Link
      className="book"
      href={url(item.slug, match >= 0 ? match : Math.max(0, first))}
      prefetch={false}
    >
      <div className="book-icon">
        <Icon size={23} />
        <span>{item.group}</span>
        <ArrowRight size={17} />
      </div>
      <h2>{item.title}</h2>
      <p>
        {match >= 0
          ? "Chapter " + (match + 1) + " · " + item.chapters[match]
          : item.summary}
      </p>
      <div className="book-foot">
        {done.size
          ? done.size + " / " + item.chapters.length + " complete"
          : item.chapters.length + " chapters"}
        <span>
          {match >= 0
            ? "Read"
            : first < 0
              ? "Review"
              : done.size
                ? "Continue"
                : "Start"}
        </span>
      </div>
      <progress
        value={done.size}
        max={item.chapters.length}
        aria-label={item.title + " progress"}
      />
    </Link>
  );
}
export function Contents({
  titles,
  slug,
  index,
}: {
  titles: string[];
  slug: string;
  index: number;
}) {
  const { done } = useProgress(slug);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const host = nav.current?.closest<HTMLElement>(".desktop-index");
    const active = nav.current?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (host && active)
      host.scrollTop = Math.max(
        0,
        active.getBoundingClientRect().top -
          host.getBoundingClientRect().top +
          host.scrollTop -
          host.clientHeight / 2,
      );
  }, [index]);
  return (
    <nav ref={nav} className="book-nav" aria-label="Course chapters">
      <strong>
        {done.size} of {titles.length} complete
      </strong>
      <progress
        max={titles.length}
        value={done.size}
        aria-label="Course progress"
      />
      {titles.map((title, i) => (
        <div key={title}>
          {i % (titles.length / 3) === 0 && (
            <small>
              {["Basics", "Intermediate", "Advanced"][(i * 3) / titles.length]}
            </small>
          )}
          <Link
            aria-current={i === index ? "page" : undefined}
            prefetch={false}
            href={url(slug, i)}
          >
            {done.has(i) ? (
              <Check aria-label="Completed" size={16} />
            ) : (
              <span>{i + 1}</span>
            )}
            {title}
          </Link>
        </div>
      ))}
    </nav>
  );
}
export function Mark({ slug, index }: { slug: string; index: number }) {
  const { done, toggle } = useProgress(slug);
  return (
    <button
      className="read-toggle"
      aria-pressed={done.has(index)}
      onClick={() => toggle(index)}
    >
      <Check size={16} />
      {done.has(index) ? "Completed" : "Mark complete"}
    </button>
  );
}
