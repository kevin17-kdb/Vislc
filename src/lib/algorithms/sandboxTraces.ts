import type {
  LinkedStructureKind,
  LinkedStructureState,
  SystemFlowState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export type LinkedOp =
  | { type: "push"; value: string }
  | { type: "pop" };

export function generateLinkedStructureTrace(
  kind: LinkedStructureKind,
  initialValues: string[],
  ops: LinkedOp[]
): VisualTrace<LinkedStructureState> {
  let nodes = initialValues.map((v, idx) => ({
    id: `node-${idx}-${v}`,
    value: v,
    subLabel: `addr 0x${(100 + idx * 16).toString(16).toUpperCase()}`,
  }));

  const steps: VisualStep<LinkedStructureState>[] = [];
  let seq = initialValues.length;

  const makePointers = () => {
    if (nodes.length === 0) return [];
    if (kind === "stack") return [{ nodeId: nodes[nodes.length - 1].id, label: "TOP" }];
    if (kind === "queue" || kind === "deque") {
      return [
        { nodeId: nodes[0].id, label: "FRONT" },
        ...(nodes.length > 1 ? [{ nodeId: nodes[nodes.length - 1].id, label: "BACK" }] : []),
      ];
    }
    return [
      { nodeId: nodes[0].id, label: "HEAD" },
      ...(nodes.length > 1 ? [{ nodeId: nodes[nodes.length - 1].id, label: "TAIL" }] : []),
    ];
  };

  steps.push({
    stepIndex: 0,
    title: `Initial ${kind.toUpperCase()} State`,
    explanation: `Loaded ${nodes.length} node(s) into memory.`,
    activeCodeLines: [1],
    state: {
      kind,
      nodes: [...nodes],
      pointers: makePointers(),
      operationTag: "INIT",
    },
    highlights: [],
    variables: { size: nodes.length, kind },
    metrics: { operations: 0, memoryUnits: nodes.length },
  });

  ops.forEach((op, i) => {
    if (op.type === "push") {
      const newNode = {
        id: `node-${seq}-${op.value}`,
        value: op.value,
        subLabel: `addr 0x${(100 + seq * 16).toString(16).toUpperCase()}`,
      };
      seq++;
      nodes = [...nodes, newNode];
      steps.push({
        stepIndex: steps.length,
        title: kind === "queue" ? `Enqueue "${op.value}"` : `Push / Append "${op.value}"`,
        explanation:
          kind === "stack"
            ? `Allocate node "${op.value}" and move TOP pointer to the new node in O(1).`
            : `Allocate node "${op.value}" at tail and link previous tail's next pointer to it in O(1).`,
        activeCodeLines: [2, 3],
        state: {
          kind,
          nodes: [...nodes],
          pointers: makePointers(),
          operationTag: `PUSH(${op.value})`,
        },
        highlights: [{ id: newNode.id, role: "success", label: "NEW" }],
        variables: { op: `push(${op.value})`, size: nodes.length, step: i + 1 },
        metrics: { operations: i + 1, writes: 1, memoryUnits: nodes.length },
      });
    } else if (op.type === "pop" && nodes.length > 0) {
      const removed = kind === "queue" || kind === "linked-list" ? nodes[0] : nodes[nodes.length - 1];
      nodes = kind === "queue" || kind === "linked-list" ? nodes.slice(1) : nodes.slice(0, -1);
      steps.push({
        stepIndex: steps.length,
        title: kind === "queue" ? `Dequeue "${removed.value}"` : `Pop "${removed.value}"`,
        explanation:
          kind === "queue"
            ? `Remove front node "${removed.value}" (FIFO) and advance FRONT pointer.`
            : kind === "stack"
            ? `Pop TOP node "${removed.value}" (LIFO) and restore TOP to the element below.`
            : `Unlink HEAD node "${removed.value}" and advance HEAD to next.`,
        activeCodeLines: [4, 5],
        state: {
          kind,
          nodes: [...nodes],
          pointers: makePointers(),
          operationTag: `POP -> ${removed.value}`,
        },
        highlights: nodes.length > 0 ? [{ id: nodes[0].id, role: "active" }] : [],
        variables: { removed: removed.value, size: nodes.length, step: i + 1 },
        metrics: { operations: i + 1, writes: 1, memoryUnits: nodes.length },
      });
    }
  });

  return {
    id: `linked-${kind}`,
    label: `${kind.toUpperCase()} Live Memory Trace`,
    complexity: { time: "O(1) per op", space: "O(n)" },
    code: [
      `// ${kind.toUpperCase()} operations`,
      "allocateNode(value);",
      "linkPointer(tail, newNode); // O(1)",
      "const removed = unlinkTarget(); // O(1)",
      "updateBoundaryPointers();",
    ],
    steps,
  };
}

export function generateSystemFlowPreviewTrace(
  simulateOutage: boolean
): VisualTrace<SystemFlowState> {
  const baseNodes: SystemFlowState["nodes"] = [
    { id: "client", label: "Client App", subtitle: "HTTPS", kind: "client", x: 30, y: 120, status: "healthy", metricLabel: "120 req/s" },
    { id: "gateway", label: "API Gateway", subtitle: "Rate Limiter", kind: "gateway", x: 220, y: 120, status: "healthy", metricLabel: "JWT OK" },
    { id: "cache", label: "Redis Cache", subtitle: "In-Memory", kind: "cache", x: 430, y: 40, status: simulateOutage ? "degraded" : "healthy", metricLabel: simulateOutage ? "MISS" : "94% hit" },
    { id: "broker", label: "Kafka Broker", subtitle: "Topic: events", kind: "broker", x: 430, y: 205, status: "healthy", metricLabel: "offset 48" },
    { id: "db", label: "PostgreSQL", subtitle: "Primary DB", kind: "database", x: 650, y: 120, status: simulateOutage ? "busy" : "healthy", metricLabel: simulateOutage ? "high load" : "4ms p95" },
  ];

  const steps: VisualStep<SystemFlowState>[] = [
    {
      stepIndex: 0,
      title: "Client Sends REST Request",
      explanation: "User action triggers POST /orders through TLS to the API Gateway.",
      activeCodeLines: [1],
      state: {
        nodes: baseNodes,
        edges: [
          { id: "e1", source: "client", target: "gateway", label: "POST /orders", animated: true, packetText: "JWT" },
          { id: "e2", source: "gateway", target: "cache", label: "Lookup" },
          { id: "e3", source: "gateway", target: "broker", label: "Publish" },
          { id: "e4", source: "cache", target: "db", label: "Fallback" },
          { id: "e5", source: "broker", target: "db", label: "Persist" },
        ],
        throughputRps: 120,
        avgLatencyMs: 14,
      },
      highlights: [
        { id: "client", role: "active", label: "SEND" },
        { id: "gateway", role: "compare", label: "NEXT" },
      ],
      variables: { stage: "Ingress", cacheHit: !simulateOutage, latencyMs: 4 },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 1,
      title: simulateOutage ? "Cache Miss -> DB Fallback Spike" : "Gateway Checks Redis Cache (HIT)",
      explanation: simulateOutage
        ? "Redis cache degraded! Gateway falls back directly to PostgreSQL, raising DB load and p95 latency."
        : "API Gateway validates JWT & rate limit, then checks Redis Cache and finds warm session data in <2ms.",
      activeCodeLines: [2, 3],
      state: {
        nodes: baseNodes.map((n) =>
          n.id === "cache"
            ? { ...n, status: simulateOutage ? "down" : "healthy" }
            : n
        ),
        edges: [
          { id: "e1", source: "client", target: "gateway", label: "POST /orders" },
          { id: "e2", source: "gateway", target: "cache", label: simulateOutage ? "MISS!" : "HIT 1.2ms", animated: true },
          { id: "e3", source: "gateway", target: "broker", label: "Async Event", animated: true },
          { id: "e4", source: "cache", target: "db", label: "Fallback Query", animated: simulateOutage },
          { id: "e5", source: "broker", target: "db", label: "Consumer Write" },
        ],
        throughputRps: simulateOutage ? 75 : 120,
        avgLatencyMs: simulateOutage ? 68 : 11,
      },
      highlights: [
        { id: "gateway", role: "active" },
        { id: "cache", role: simulateOutage ? "error" : "success", label: simulateOutage ? "MISS" : "HIT" },
        { id: "broker", role: "mutate", label: "ENQUEUE" },
      ],
      variables: { stage: "Routing", cacheHit: !simulateOutage, latencyMs: simulateOutage ? 68 : 11 },
      metrics: { operations: 2 },
    },
    {
      stepIndex: 2,
      title: "Kafka Consumer Commits to PostgreSQL",
      explanation: "Event offset 49 is written durably to PostgreSQL and acknowledged back through the pipeline.",
      activeCodeLines: [4, 5],
      state: {
        nodes: baseNodes,
        edges: [
          { id: "e1", source: "client", target: "gateway", label: "201 Created" },
          { id: "e2", source: "gateway", target: "cache", label: "Warm" },
          { id: "e3", source: "gateway", target: "broker", label: "Offset 49" },
          { id: "e4", source: "cache", target: "db", label: "Synced" },
          { id: "e5", source: "broker", target: "db", label: "COMMIT", animated: true },
        ],
        throughputRps: simulateOutage ? 82 : 128,
        avgLatencyMs: simulateOutage ? 52 : 15,
      },
      highlights: [
        { id: "broker", role: "success", label: "ACK" },
        { id: "db", role: "success", label: "COMMIT" },
      ],
      variables: { stage: "Committed", kafkaOffset: 49, latencyMs: simulateOutage ? 52 : 15 },
      metrics: { operations: 3 },
    },
  ];

  return {
    id: "system-flow-preview",
    label: simulateOutage ? "Simulated Cache Outage Flow" : "Healthy Distributed Request Flow",
    complexity: { time: "Educational Simulation", space: "5 Nodes" },
    code: [
      "// Simulated distributed pipeline",
      "client.send('POST /orders', { jwt });",
      "gateway.rateLimitAndCheckCache();",
      "kafka.produce('orders', payload);",
      "postgres.commitTransaction(offset);",
    ],
    steps,
  };
}
