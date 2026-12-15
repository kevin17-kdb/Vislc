import manifest from "../../CURRICULUM_MANIFEST.json";

export type ModuleStatus = "implemented" | "partial" | "planned";

export interface CurriculumModule {
  slug: string;
  title: string;
  category?: string;
  difficulty?: string;
  renderer?: string;
  status: ModuleStatus;
  route?: string;
  features?: string[];
}

export interface CurriculumPhase {
  id: string;
  title: string;
  status: "implemented" | "in_progress" | "planned";
  modules: CurriculumModule[];
}

export interface CurriculumManifest {
  version: string;
  project: string;
  lastUpdated: string;
  phases: CurriculumPhase[];
}

export const CURRICULUM: CurriculumManifest = manifest as CurriculumManifest;

export interface FlagshipLabMeta {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  difficulty: string;
  complexity: { time: string; space: string };
  rendererLabel: string;
  keyTakeaway: string;
}

export const FLAGSHIP_LABS: FlagshipLabMeta[] = [
  {
    slug: "sliding-window",
    title: "Sliding Window Laboratory",
    subtitle: "Fixed & variable window sum with Brute-Force O(n*k) vs Optimal O(n)",
    category: "DSA Patterns",
    difficulty: "Easy -> Medium",
    complexity: { time: "O(n)", space: "O(1)" },
    rendererLabel: "ArrayPointerRenderer",
    keyTakeaway:
      "Instead of recomputing every subarray from scratch, subtract the element leaving the window and add the element entering.",
  },
  {
    slug: "binary-search",
    title: "Binary Search Laboratory",
    subtitle: "Watch half the search space vanish on every single comparison",
    category: "Searching & Patterns",
    difficulty: "Easy",
    complexity: { time: "O(log n)", space: "O(1)" },
    rendererLabel: "ArrayPointerRenderer",
    keyTakeaway:
      "Comparing target against the midpoint eliminates half the remaining sorted elements in one step.",
  },
  {
    slug: "bfs-vs-dfs",
    title: "Graph Traversal: BFS vs DFS",
    subtitle: "Compare FIFO Queue level-order waves against LIFO Stack depth paths",
    category: "Graphs & Trees",
    difficulty: "Medium",
    complexity: { time: "O(V + E)", space: "O(V)" },
    rendererLabel: "TreeGraphRenderer",
    keyTakeaway:
      "BFS explores layer by layer (guaranteeing shortest unweighted path); DFS dives deep down one branch before backtracking.",
  },
  {
    slug: "dp-2d-lcs",
    title: "2D Dynamic Programming",
    subtitle: "Longest Common Subsequence & 0/1 Knapsack with cell dependency arrows",
    category: "Dynamic Programming",
    difficulty: "Medium",
    complexity: { time: "O(m * n)", space: "O(m * n)" },
    rendererLabel: "MatrixGridRenderer",
    keyTakeaway:
      "Each DP cell caches the optimal answer to a subproblem built directly from previously solved neighbor cells.",
  },
  {
    slug: "renderer-sandbox",
    title: "Structure & System Flow Sandbox",
    subtitle: "Interactive Stack, Queue, Linked List & Live Distributed Topology",
    category: "Engine Showcase",
    difficulty: "Foundation",
    complexity: { time: "Interactive", space: "Interactive" },
    rendererLabel: "LinkedStructure + SystemFlow",
    keyTakeaway:
      "The same VizEngine powers linear memory structures and distributed Kafka/K8s/Cloud pipelines.",
  },
];

export function getLabMeta(slug: string): FlagshipLabMeta | undefined {
  return FLAGSHIP_LABS.find((l) => l.slug === slug);
}
