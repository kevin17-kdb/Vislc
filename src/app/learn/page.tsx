import { Books } from "@/components/learn/Books";
import { courses } from "@/lib/learn/courses";
import { LessonBench } from "@/components/learn/LessonBench";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const CURRICULUM_TRACKS: {
  section: string;
  description: string;
  items: { title: string; summary: string; href: string; tag: string }[];
}[] = [
  {
    section: "Data Structures & Algorithms",
    description:
      "Core structures, interactive sorting mechanics, pattern intuition, and classic visual playgrounds.",
    items: [
      {
        title: "Data Structures & Sorting Lab",
        summary:
          "QuickSort partitioning, MergeSort splitting, Heaps, BST, Trie, Union-Find & Segment Trees.",
        href: "/fundamentals",
        tag: "Interactive Lab",
      },
      {
        title: "Sliding Window Maximum Sum",
        summary:
          "Watch a physical window glide across numbers, subtracting the element leaving and adding the new one.",
        href: "/labs/sliding-window",
        tag: "Reference Lesson",
      },
      {
        title: "Binary Search Space Halving",
        summary:
          "See why checking the middle lets us throw away half the numbers at once.",
        href: "/labs/binary-search",
        tag: "Reference Lesson",
      },
      {
        title: "BFS & DFS Graph Traversal",
        summary:
          "Compare level-by-level Queue waves against depth-first Stack exploration.",
        href: "/labs/bfs-vs-dfs",
        tag: "Reference Lesson",
      },
      {
        title: "2D Dynamic Programming Matrix",
        summary:
          "Connect subproblem dependencies visually across LCS & Knapsack tables.",
        href: "/labs/dp-2d-lcs",
        tag: "Reference Lesson",
      },
    ],
  },
  {
    section: "Languages, OOP & Databases",
    description:
      "Understand how objects live in memory, how PostgreSQL joins rows, and how OS schedulers allocate CPU time.",
    items: [
      {
        title: "OOP Objects, Memory & C# / .NET",
        summary:
          "Interactive Car objects on Heap, Aliasing, Encapsulation, Polymorphic VTables, LINQ & async/await.",
        href: "/oop-csharp",
        tag: "Interactive Objects",
      },
      {
        title: "SQL & PostgreSQL Visual Lab",
        summary:
          "Editable tables, real PGlite execution, animated JOIN row matching, Window frames & MVCC.",
        href: "/sql",
        tag: "Real Postgres",
      },
      {
        title: "Operating Systems Lab",
        summary:
          "CPU Gantt schedulers, virtual-to-physical TLB paging, and deadlock cycles.",
        href: "/os",
        tag: "Kernel Sim",
      },
    ],
  },
  {
    section: "Backend, Cloud & Artificial Intelligence",
    description:
      "See packets, partitions, pods, gradients, and attention heads move across live topologies.",
    items: [
      {
        title: "REST APIs & Apache Kafka",
        summary:
          "Request lifecycle through DNS/Middleware/DB plus Kafka partition offsets & rebalancing.",
        href: "/backend",
        tag: "Cluster Sim",
      },
      {
        title: "Docker, Kubernetes & Cloud",
        summary:
          "Container layers, Pod replica scheduling, rolling updates & multi-AZ traffic flow.",
        href: "/cloud-k8s",
        tag: "Cluster Sim",
      },
      {
        title: "AI Academy: ML, Deep Learning & GenAI",
        summary:
          "Interactive Linear Regression residuals, Forward Propagation, Self-Attention & RAG pipelines.",
        href: "/ai",
        tag: "Math & AI",
      },
    ],
  },
];

export default function LearnHubPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-12">
      <section className="study-intro">
        <div>
          <small>
            {courses.length} courses　/　
            {courses.reduce((n, c) => n + c.lessons.length, 0)} chapters
          </small>
          <h1>Learn at your pace</h1>
          <p>
            Start with the basics, work through examples and build a project.
            Your progress stays in this browser.
          </p>
          <div>
            <Link href="#experiments">Try a visual lab ↓</Link>
            <Link href="/roadmap">Roadmap →</Link>
          </div>
        </div>
        <div className="vista" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      </section>
      <Books
        catalog={courses.map(({ slug, title, group, summary, lessons }) => ({
          slug,
          title,
          group,
          summary,
          chapters: lessons.map((l) => l[0]),
        }))}
      />
      <div id="experiments" className="scroll-mt-20">
        <LessonBench />
      </div>
      <div className="space-y-10">
        {CURRICULUM_TRACKS.map((group) => (
          <section key={group.section} className="space-y-3">
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                {group.section}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                {group.description}
              </p>
            </div>

            <div className="divide-y divide-[var(--glass-border)] border-y border-[var(--glass-border)]">
              {group.items.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-4 px-2 hover:bg-white/[0.025] transition-colors"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                        {item.title}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {item.summary}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] group-hover:translate-x-0.5 transition-all" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
