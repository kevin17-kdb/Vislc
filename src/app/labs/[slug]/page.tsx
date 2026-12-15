import { notFound } from "next/navigation";
import { SlidingWindowLab } from "@/components/labs/SlidingWindowLab";
import { BinarySearchLab } from "@/components/labs/BinarySearchLab";
import { BfsVsDfsLab } from "@/components/labs/BfsVsDfsLab";
import { Dp2dLab } from "@/components/labs/Dp2dLab";
import { RendererSandboxLab } from "@/components/labs/RendererSandboxLab";

const LAB_COMPONENTS: Record<string, React.ComponentType> = {
  "sliding-window": SlidingWindowLab,
  "binary-search": BinarySearchLab,
  "bfs-vs-dfs": BfsVsDfsLab,
  "dp-2d-lcs": Dp2dLab,
  "renderer-sandbox": RendererSandboxLab,
};

export function generateStaticParams() {
  return Object.keys(LAB_COMPONENTS).map((slug) => ({ slug }));
}

export default async function LabPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const LabComponent = LAB_COMPONENTS[slug];
  if (!LabComponent) {
    notFound();
  }
  return <LabComponent />;
}
