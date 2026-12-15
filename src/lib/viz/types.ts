export type HighlightRole =
  | "active"
  | "compare"
  | "success"
  | "mutate"
  | "error"
  | "dim";

export type LearningMode =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "prediction";

export type WorkspaceMode =
  | "understand"
  | "explore"
  | "code"
  | "practice"
  | "compare"
  | "focus";

export interface VisualHighlight {
  id: string;
  role: HighlightRole;
  label?: string;
}

export interface PredictionPrompt {
  question: string;
  options: string[];
  correctIndex: number;
  feedback: string;
}

export interface VisualMetrics {
  comparisons?: number;
  writes?: number;
  operations?: number;
  memoryUnits?: number;
}

export interface VisualStep<TState = unknown> {
  stepIndex: number;
  title: string;
  explanation: string;
  beginnerText?: string;
  intermediateText?: string;
  advancedText?: string;
  calculation?: string;
  reason?: string;
  intuitionNote?: string;
  advancedNote?: string;
  activeCodeLines: number[];
  state: TState;
  highlights: VisualHighlight[];
  variables: Record<string, string | number | boolean | null>;
  metrics: VisualMetrics;
  predictionPrompt?: PredictionPrompt;
}

export interface VisualTrace<TState = unknown> {
  id: string;
  label: string;
  complexity: {
    time: string;
    space: string;
  };
  code: string[];
  steps: VisualStep<TState>[];
}

export type RendererKind =
  | "array-pointer"
  | "matrix-grid"
  | "linked-structure"
  | "tree-graph"
  | "system-flow";

/* ---------- Shared State Shapes for the 5 Core Glass Renderers ---------- */

export interface ArrayElement {
  id: string;
  value: number | string;
  index: number;
}

export interface ArrayPointerState {
  elements: ArrayElement[];
  windowRange?: [number, number] | null;
  bestRange?: [number, number] | null;
  discardedRanges?: [number, number][];
  compareArc?: [number, number] | null;
  auxLabel?: string;
  barsMode?: boolean;
}

export interface MatrixCell {
  id: string;
  row: number;
  col: number;
  value: number | string;
}

export interface MatrixDependencyArrow {
  fromId: string;
  toId: string;
  label?: string;
}

export interface MatrixGridState {
  rowLabels: string[];
  colLabels: string[];
  cells: MatrixCell[];
  dependencies?: MatrixDependencyArrow[];
  optimalPathIds?: string[];
  summaryText?: string;
}

export type LinkedStructureKind = "linked-list" | "stack" | "queue" | "deque";

export interface LinkedNodeItem {
  id: string;
  value: string | number;
  subLabel?: string;
}

export interface LinkedStructureState {
  kind: LinkedStructureKind;
  nodes: LinkedNodeItem[];
  pointers?: { nodeId: string; label: string }[];
  linkDirections?: ("right" | "left" | "broken")[];
  showLeftNull?: boolean;
  operationTag?: string;
}

export interface GraphNodeItem {
  id: string;
  label: string;
  x: number;
  y: number;
  distance?: number | string;
  orderBadge?: number;
}

export interface GraphEdgeItem {
  id: string;
  from: string;
  to: string;
  weight?: number;
  directed?: boolean;
}

export interface TreeGraphState {
  nodes: GraphNodeItem[];
  edges: GraphEdgeItem[];
  activeEdgeIds?: string[];
  frontierTitle: string;
  frontierItems: string[];
  visitedOrder: string[];
  pathNodes?: string[];
}

export interface SystemFlowNodeItem {
  id: string;
  label: string;
  subtitle?: string;
  kind: "client" | "gateway" | "broker" | "worker" | "database" | "cache";
  x: number;
  y: number;
  status: "healthy" | "busy" | "degraded" | "down";
  metricLabel?: string;
}

export interface SystemFlowEdgeItem {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
  packetText?: string;
}

export interface SystemFlowState {
  nodes: SystemFlowNodeItem[];
  edges: SystemFlowEdgeItem[];
  throughputRps?: number;
  avgLatencyMs?: number;
}
