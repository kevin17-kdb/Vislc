import { notFound } from "next/navigation";
import { PATTERN_CATALOG } from "@/lib/patterns/catalog";
import { PatternLabView } from "@/components/patterns/PatternLabView";

export function generateStaticParams() {
  return PATTERN_CATALOG.map((p) => ({ slug: p.slug }));
}

export default async function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pattern = PATTERN_CATALOG.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return <PatternLabView pattern={pattern} />;
}
