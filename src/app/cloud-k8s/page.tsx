import { K8sCloudLabView } from "@/components/labs/K8sCloudLabView";

export default async function CloudK8sPage({
  searchParams,
}: {
  searchParams: Promise<{ lab?: string | string[] }>;
}) {
  const { lab } = await searchParams;
  const initial = lab === "docker" || lab === "cloud" ? lab : "k8s";
  return <K8sCloudLabView key={initial} initial={initial} />;
}
