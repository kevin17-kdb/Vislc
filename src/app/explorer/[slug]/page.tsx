import { getProblemBySlug, LEETCODE_PROBLEMS } from "@/lib/leetcode/problems";
import { ProblemWorkspace } from "@/components/explorer/ProblemWorkspace";
import { DynamicProblemResolver } from "@/components/explorer/DynamicProblemResolver";

export function generateStaticParams() {
  return LEETCODE_PROBLEMS.map((p) => ({ slug: p.slug }));
}

export default async function ExplorerProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = getProblemBySlug(slug);
  if (!problem) {
    return <DynamicProblemResolver slug={slug} />;
  }
  return <ProblemWorkspace problem={problem} />;
}
