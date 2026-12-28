import { getProblemBySlug, LEETCODE_PROBLEMS } from "@/lib/leetcode/problems";
import { findEntry } from "@/lib/leetcode/library";
import { presets } from "@/lib/leetcode/steps";
import { ProblemWorkspace } from "@/components/explorer/ProblemWorkspace";
import { DynamicProblemResolver } from "@/components/explorer/DynamicProblemResolver";
import { Study } from "@/components/study/Studio";
export function generateStaticParams() {
  return LEETCODE_PROBLEMS.map((p) => ({ slug: p.slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = findEntry(slug);
  if (!entry) return <DynamicProblemResolver slug={slug} />;
  const problem = getProblemBySlug(entry.slug);
  if (!problem) return <Study entry={entry} />;
  return (
    <>
      {presets[entry.id] && <Study entry={entry} extra />}
      <ProblemWorkspace problem={problem} />
    </>
  );
}
