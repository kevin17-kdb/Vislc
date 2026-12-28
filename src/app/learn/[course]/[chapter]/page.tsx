import { projects } from "@/lib/learn/courses/projects";
import Link from "next/link";
import { notFound } from "next/navigation";
import { courses, level } from "@/lib/learn/courses";
import { Contents, Mark } from "@/components/learn/Books";
import { Interactive } from "@/components/learn/Interactive";

export function generateStaticParams() {
  return courses.flatMap((c) =>
    c.lessons.map((_, i) => ({ course: c.slug, chapter: String(i + 1) })),
  );
}
export default async function Reader({
  params,
}: {
  params: Promise<{ course: string; chapter: string }>;
}) {
  const { course, chapter } = await params;
  const c = courses.find((x) => x.slug === course);
  const i = Number(chapter) - 1;
  if (!c || !c.lessons[i] || String(i + 1) !== chapter) notFound();
  const [title, concept, example, walkthrough, question, answer, visual] =
    c.lessons[i];
  const [approach, model, review] = projects[course];
  const total = c.lessons.length;
  const titles = c.lessons.map((l) => l[0]);
  const path = "/learn/" + course + "/";
  return (
    <div className="reader">
      <div className="read-header">
        <Link href="/learn">← All courses</Link>
        <strong>{c.title}</strong>
        {c.lab && <Link href={c.lab}>Full lab ↗</Link>}
      </div>
      <div className="read-layout">
        <aside>
          <div className="desktop-index">
            <Contents titles={titles} index={i} slug={course} />
          </div>
          <details className="mobile-index" key={chapter}>
            <summary>
              Chapters · {i + 1} / {total}
            </summary>
            <Contents titles={titles} index={i} slug={course} />
          </details>
        </aside>
        <article className="chapter" key={chapter}>
          <small>
            {level(i, total)}　/　Chapter {i + 1} of {total}
          </small>
          <h1>{title}</h1>
          <p>{concept}</p>
          <h2>Worked example</h2>
          <pre tabIndex={0}>
            <code>{example}</code>
          </pre>
          <p>{walkthrough}</p>
          {visual && <Interactive name={visual} />}
          <section className="practice">
            <h2>Try it yourself</h2>
            <p>{question}</p>
            <details>
              <summary>Show reasoning</summary>
              <p>{answer}</p>
            </details>
          </section>
          {i === total - 1 && (
            <section className="practice capstone">
              <small>Course project</small>
              <h2>{c.project}</h2>
              <p>{c.brief}</p>
              <details>
                <summary>Check your work</summary>
                <p>{c.rubric}</p>
              </details>
              <details>
                <summary>Walk through one solution</summary>
                <p>{approach}</p>
                <pre tabIndex={0}>
                  <code>{model}</code>
                </pre>
                <p>{review}</p>
              </details>
            </section>
          )}
          <div className="read-actions">
            {i > 0 && <Link href={path + i}>← Previous</Link>}
            <Mark slug={course} index={i} />
            <Link href={i + 1 < total ? path + (i + 2) : "/learn"}>
              {i + 1 < total ? "Next chapter →" : "All courses →"}
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
