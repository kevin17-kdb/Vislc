import { expect, it } from "vitest";
import { courses, level } from "../learn/courses";
import { projects } from "../learn/courses/projects";
import { experiments } from "../learn/experiments";

it("provides independent routes and project walkthroughs for every course", () => {
  expect(new Set(courses.map((c) => c.slug)).size).toBe(courses.length);
  expect(courses.flatMap((c) => c.lessons)).toHaveLength(90);
  expect(courses.find((c) => c.slug === "javascript")?.lessons).toHaveLength(
    18,
  );
  const visuals = new Set([
    ...experiments.map((e) => e.topic),
    "refs",
    "loop",
    "closure",
    "gradient",
    "timing",
    "pipeline",
    "attention",
  ]);
  for (const c of courses) {
    expect(projects[c.slug].every(Boolean)).toBe(true);
    expect(
      new Set(c.lessons.map((_, i) => level(i, c.lessons.length))).size,
    ).toBe(3);
    expect(c.lessons.some((l) => l[6])).toBe(true);
    expect(new Set(c.lessons.map((l) => l[0])).size).toBe(c.lessons.length);
    for (const lesson of c.lessons) {
      expect(lesson.slice(0, 6).every((x) => x?.trim())).toBe(true);
      if (lesson[6]) expect(visuals.has(lesson[6])).toBe(true);
    }
  }
});
