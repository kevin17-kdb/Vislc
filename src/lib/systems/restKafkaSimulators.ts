import type {
  SystemFlowEdgeItem,
  SystemFlowNodeItem,
  SystemFlowState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

export interface RestRequestConfig {
  method: "GET" | "POST" | "DELETE";
  path: string;
  jwtValid: boolean;
  rateTokens: number;
  cacheHit: boolean;
}

export function generateRestApiTrace(
  cfg: RestRequestConfig
): VisualTrace<SystemFlowState> {
  const nodesBase = (
    gwStatus: SystemFlowNodeItem["status"],
    cacheStatus: SystemFlowNodeItem["status"],
    apiStatus: SystemFlowNodeItem["status"],
    dbStatus: SystemFlowNodeItem["status"],
    gwMetric: string,
    cacheMetric: string
  ): SystemFlowNodeItem[] => [
    { id: "client", label: "Browser / Client", subtitle: `${cfg.method} ${cfg.path}`, kind: "client", x: 20, y: 120, status: "healthy", metricLabel: "TLS 1.3" },
    { id: "gateway", label: "API Gateway", subtitle: "RateLimit + JWT", kind: "gateway", x: 210, y: 120, status: gwStatus, metricLabel: gwMetric },
    { id: "cache", label: "Redis Cache", subtitle: "TTL 60s", kind: "cache", x: 425, y: 40, status: cacheStatus, metricLabel: cacheMetric },
    { id: "service", label: "Orders Service", subtitle: "REST Controller", kind: "worker", x: 425, y: 195, status: apiStatus, metricLabel: "stateless" },
    { id: "db", label: "PostgreSQL", subtitle: "Primary", kind: "database", x: 645, y: 120, status: dbStatus, metricLabel: "ACID" },
  ];

  const steps: VisualStep<SystemFlowState>[] = [
    {
      stepIndex: 0,
      title: `1. DNS + TLS Handshake -> ${cfg.method} ${cfg.path}`,
      explanation: `Client resolves API domain via DNS, completes TLS 1.3 handshake, and sends ${cfg.method} ${cfg.path} with Authorization: Bearer <JWT>.`,
      activeCodeLines: [1, 2],
      state: {
        nodes: nodesBase("healthy", "healthy", "healthy", "healthy", `${cfg.rateTokens} tokens`, "ready"),
        edges: [
          { id: "e1", source: "client", target: "gateway", label: `${cfg.method} + JWT`, animated: true },
          { id: "e2", source: "gateway", target: "cache", label: "GET lookup" },
          { id: "e3", source: "gateway", target: "service", label: "Forward" },
          { id: "e4", source: "service", target: "db", label: "SQL" },
        ],
        throughputRps: 240,
        avgLatencyMs: 8,
      },
      highlights: [{ id: "client", role: "active", label: "SEND" }],
      variables: { method: cfg.method, path: cfg.path, rateTokens: cfg.rateTokens, jwtValid: cfg.jwtValid },
      metrics: { operations: 1 },
    },
  ];

  // Check rate limiter
  if (cfg.rateTokens <= 0) {
    steps.push({
      stepIndex: 1,
      title: "2. Rate Limiter Rejects -> HTTP 429 Too Many Requests",
      explanation: "Token Bucket has 0 tokens remaining! API Gateway short-circuits immediately with HTTP 429 + Retry-After header, protecting backend & DB.",
      activeCodeLines: [3],
      state: {
        nodes: nodesBase("down", "healthy", "healthy", "healthy", "0 tokens -> 429", "untouched"),
        edges: [
          { id: "e1", source: "client", target: "gateway", label: "429 Too Many Reqs", animated: true },
        ],
        throughputRps: 0,
        avgLatencyMs: 2,
      },
      highlights: [{ id: "gateway", role: "error", label: "429 BLOCKED" }],
      variables: { statusCode: 429, blockedAt: "Rate Limiter", backendHits: 0 },
      metrics: { operations: 2 },
    });
    return {
      id: "rest-429",
      label: "REST API Rate Limited (429)",
      complexity: { time: "Educational Simulation", space: "Token Bucket" },
      code: [
        `// ${cfg.method} ${cfg.path}`,
        "gateway.verifyTlsAndDns();",
        "if (!tokenBucket.consume()) return res.status(429).send('Rate limit exceeded');",
        "if (!jwt.verify(header)) return res.status(401).send('Unauthorized');",
        "return cache.lookupOrCallService();",
      ],
      steps,
    };
  }

  // Check JWT auth
  if (!cfg.jwtValid) {
    steps.push({
      stepIndex: 1,
      title: "2. Invalid / Expired JWT -> HTTP 401 Unauthorized",
      explanation: "Gateway verifies JWT HMAC/RSA signature locally without hitting the DB. Signature failed/expired -> returns HTTP 401 immediately.",
      activeCodeLines: [4],
      state: {
        nodes: nodesBase("down", "healthy", "healthy", "healthy", "JWT Invalid -> 401", "untouched"),
        edges: [
          { id: "e1", source: "client", target: "gateway", label: "401 Unauthorized", animated: true },
        ],
        throughputRps: 0,
        avgLatencyMs: 3,
      },
      highlights: [{ id: "gateway", role: "error", label: "401 UNAUTH" }],
      variables: { statusCode: 401, blockedAt: "JWT Signature Check", backendHits: 0 },
      metrics: { operations: 2 },
    });
    return {
      id: "rest-401",
      label: "REST API Auth Rejected (401)",
      complexity: { time: "Educational Simulation", space: "Stateless JWT" },
      code: [
        `// ${cfg.method} ${cfg.path}`,
        "gateway.verifyTlsAndDns();",
        "if (!tokenBucket.consume()) return res.status(429).send('Rate limit exceeded');",
        "if (!jwt.verify(header)) return res.status(401).send('Unauthorized');",
        "return cache.lookupOrCallService();",
      ],
      steps,
    };
  }

  // Authorized -> GET cache hit vs write/miss
  const useCacheHit = cfg.method === "GET" && cfg.cacheHit;
  if (useCacheHit) {
    steps.push({
      stepIndex: 1,
      title: "2. Redis Cache HIT -> HTTP 200 OK (4ms)",
      explanation: `JWT verified & token consumed (${cfg.rateTokens - 1} left). GET ${cfg.path} matches warm Redis key -> returns 200 OK in 4ms without touching PostgreSQL!`,
      activeCodeLines: [5],
      state: {
        nodes: nodesBase("healthy", "healthy", "healthy", "healthy", `tokens: ${cfg.rateTokens - 1}`, "HIT (1.8ms)"),
        edges: [
          { id: "e1", source: "client", target: "gateway", label: "200 OK", animated: true },
          { id: "e2", source: "gateway", target: "cache", label: "CACHE HIT", animated: true },
        ],
        throughputRps: 420,
        avgLatencyMs: 4,
      },
      highlights: [
        { id: "gateway", role: "success", label: "JWT OK" },
        { id: "cache", role: "success", label: "HIT" },
      ],
      variables: { statusCode: 200, cacheHit: true, dbQueried: false, latencyMs: 4 },
      metrics: { operations: 2 },
    });
  } else {
    const code = cfg.method === "POST" ? 201 : 200;
    steps.push({
      stepIndex: 1,
      title: `2. ${cfg.method === "GET" ? "Cache MISS" : "Write Request"} -> Service -> PostgreSQL (${code})`,
      explanation:
        cfg.method === "GET"
          ? `Redis missed for ${cfg.path}. Gateway forwards to Orders Service, which queries PostgreSQL and warms Redis for future reads.`
          : `${cfg.method} mutates state, so Service writes transactionally to PostgreSQL and invalidates stale Redis keys -> HTTP ${code}.`,
      activeCodeLines: [5],
      state: {
        nodes: nodesBase(
          "healthy",
          cfg.method === "GET" ? "degraded" : "busy",
          "healthy",
          "healthy",
          `tokens: ${cfg.rateTokens - 1}`,
          cfg.method === "GET" ? "MISS -> Warm" : "Invalidate"
        ),
        edges: [
          { id: "e1", source: "client", target: "gateway", label: `${code} OK`, animated: true },
          { id: "e2", source: "gateway", target: "cache", label: cfg.method === "GET" ? "MISS" : "DEL key" },
          { id: "e3", source: "gateway", target: "service", label: `${cfg.method} ${cfg.path}`, animated: true },
          { id: "e4", source: "service", target: "db", label: "ACID Query", animated: true },
        ],
        throughputRps: 180,
        avgLatencyMs: 24,
      },
      highlights: [
        { id: "service", role: "active", label: "EXEC" },
        { id: "db", role: "success", label: `HTTP ${code}` },
      ],
      variables: { statusCode: code, cacheHit: false, dbQueried: true, latencyMs: 24 },
      metrics: { operations: 2 },
    });
  }

  return {
    id: "rest-success",
    label: `REST API Lifecycle (${useCacheHit ? "Cache Hit" : "Service + DB"})`,
    complexity: { time: "Educational Simulation", space: "5 Tiers" },
    code: [
      `// ${cfg.method} ${cfg.path}`,
      "gateway.verifyTlsAndDns();",
      "if (!tokenBucket.consume()) return res.status(429).send('Rate limit exceeded');",
      "if (!jwt.verify(header)) return res.status(401).send('Unauthorized');",
      "return cache.lookupOrCallService();",
    ],
    steps,
  };
}

/* ---------------- APACHE KAFKA CLUSTER SIMULATOR ---------------- */

export interface KafkaSimConfig {
  partitions: number;
  brokers: number;
  consumers: number;
  messageKey: string;
  consumerPaused: boolean;
  leaderDown: boolean;
}

function simpleHash(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
}

export function generateKafkaTrace(cfg: KafkaSimConfig): VisualTrace<SystemFlowState> {
  const partCount = Math.max(2, Math.min(4, cfg.partitions));
  const brokerCount = Math.max(2, Math.min(3, cfg.brokers));
  const consumerCount = Math.max(1, Math.min(4, cfg.consumers));

  const trimmedKey = cfg.messageKey.trim();
  const targetPart = trimmedKey ? simpleHash(trimmedKey) % partCount : 0;
  const leaderBroker = targetPart % brokerCount;
  const electedLeader =
    cfg.leaderDown && leaderBroker === 0 ? (brokerCount > 1 ? 1 : 0) : leaderBroker;

  const makeNodes = (phase: "produce" | "rebalance" | "consume"): SystemFlowNodeItem[] => {
    const nodes: SystemFlowNodeItem[] = [
      {
        id: "producer",
        label: "Kafka Producer",
        subtitle: trimmedKey ? `key="${trimmedKey}"` : "round-robin",
        kind: "client",
        x: 20,
        y: 120,
        status: "healthy",
        metricLabel: "acks=all",
      },
    ];

    for (let p = 0; p < partCount; p++) {
      const assignedBroker = p % brokerCount;
      const isDownLeader = cfg.leaderDown && assignedBroker === 0;
      nodes.push({
        id: `part-${p}`,
        label: `Partition ${p}`,
        subtitle: isDownLeader
          ? `Broker 0 DOWN -> Leader B${electedLeader}`
          : `Leader: Broker ${assignedBroker}`,
        kind: "broker",
        x: 255,
        y: 25 + p * 86,
        status: isDownLeader ? "degraded" : p === targetPart ? "busy" : "healthy",
        metricLabel: p === targetPart ? "offset: 42 -> 43" : "offset: 42",
      });
    }

    for (let c = 0; c < consumerCount; c++) {
      const ownedParts = Array.from({ length: partCount }, (_, p) => p).filter(
        (p) => p % consumerCount === c
      );
      nodes.push({
        id: `cons-${c}`,
        label: `Consumer ${c}`,
        subtitle: `Group: billing-svc`,
        kind: "worker",
        x: 540,
        y: 35 + c * 92,
        status: cfg.consumerPaused ? "down" : "healthy",
        metricLabel:
          phase === "consume" && cfg.consumerPaused
            ? `PAUSED · Lag +1`
            : `owns P[${ownedParts.join(",") || "idle"}]`,
      });
    }
    return nodes;
  };

  const makeEdges = (phase: "produce" | "rebalance" | "consume"): SystemFlowEdgeItem[] => {
    const edges: SystemFlowEdgeItem[] = [
      {
        id: "e-prod",
        source: "producer",
        target: `part-${targetPart}`,
        label: trimmedKey ? `hash("${trimmedKey}") % ${partCount} = P${targetPart}` : `-> P${targetPart}`,
        animated: phase === "produce",
      },
    ];
    for (let p = 0; p < partCount; p++) {
      const cIdx = p % consumerCount;
      edges.push({
        id: `e-pc-${p}`,
        source: `part-${p}`,
        target: `cons-${cIdx}`,
        label: cfg.consumerPaused ? "lagging" : `poll P${p}`,
        animated: phase === "consume" && !cfg.consumerPaused && p === targetPart,
      });
    }
    return edges;
  };

  const steps: VisualStep<SystemFlowState>[] = [
    {
      stepIndex: 0,
      title: `1. Producer Routes Message to Partition ${targetPart}`,
      explanation: trimmedKey
        ? `Producer hashes key "${trimmedKey}" mod ${partCount} = Partition ${targetPart}. Keys guarantee strict per-key ordering inside that partition!`
        : `No message key provided, so Producer distributes events round-robin starting at Partition ${targetPart}.`,
      activeCodeLines: [1, 2],
      state: {
        nodes: makeNodes("produce"),
        edges: makeEdges("produce"),
        throughputRps: 1450,
        avgLatencyMs: 6,
      },
      highlights: [
        { id: "producer", role: "active", label: "SEND" },
        { id: `part-${targetPart}`, role: "mutate", label: "APPEND #43" },
      ],
      variables: {
        targetPartition: targetPart,
        partitions: partCount,
        brokers: brokerCount,
        newOffset: 43,
      },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 1,
      title: cfg.leaderDown
        ? `2. Broker 0 Failed! KRaft/ISR Elects Broker ${electedLeader} as Leader`
        : `2. Partition ${targetPart} Replicates to In-Sync Replicas (ISR)`,
      explanation: cfg.leaderDown
        ? `Broker 0 went offline! Because Partition ${targetPart} has ISR replicas on Broker ${electedLeader}, failover promotes Broker ${electedLeader} automatically with zero data loss (acks=all).`
        : `Leader appends record at offset 43 to immutable segment log and replicates to ${Math.max(0, brokerCount - 1)} follower broker(s) before acking.`,
      activeCodeLines: [3, 4],
      state: {
        nodes: makeNodes("rebalance"),
        edges: makeEdges("rebalance"),
        throughputRps: cfg.leaderDown ? 980 : 1450,
        avgLatencyMs: cfg.leaderDown ? 18 : 6,
      },
      highlights: [
        {
          id: `part-${targetPart}`,
          role: cfg.leaderDown ? "mutate" : "success",
          label: cfg.leaderDown ? `NEW LEADER B${electedLeader}` : "ISR ACK",
        },
      ],
      variables: {
        leaderBroker: electedLeader,
        leaderFailover: cfg.leaderDown,
        consumerGroupSize: consumerCount,
      },
      metrics: { operations: 2 },
    },
    {
      stepIndex: 2,
      title: cfg.consumerPaused
        ? "3. Consumer Paused -> Consumer Lag Growing!"
        : `3. Consumer ${targetPart % consumerCount} Polls Offset 43 & Commits`,
      explanation: cfg.consumerPaused
        ? `Kafka keeps offset 43 durably in Partition ${targetPart}'s log even while Consumer ${targetPart % consumerCount} is paused! Consumer lag = 1 (messages wait safely until resumed).`
        : `Each partition is owned by at most 1 consumer per group. Consumer ${targetPart % consumerCount} processes offset 43 and commits __consumer_offsets = 44.`,
      activeCodeLines: [5, 6],
      state: {
        nodes: makeNodes("consume"),
        edges: makeEdges("consume"),
        throughputRps: cfg.consumerPaused ? 0 : 1450,
        avgLatencyMs: cfg.consumerPaused ? 0 : 9,
      },
      highlights: [
        {
          id: `cons-${targetPart % consumerCount}`,
          role: cfg.consumerPaused ? "error" : "success",
          label: cfg.consumerPaused ? "LAG +1" : "COMMIT 44",
        },
      ],
      variables: {
        consumerLag: cfg.consumerPaused ? 1 : 0,
        committedOffset: cfg.consumerPaused ? 42 : 44,
        idleConsumers: Math.max(0, consumerCount - partCount),
      },
      metrics: { operations: 3 },
    },
  ];

  return {
    id: "kafka-cluster",
    label: "Apache Kafka Partition & Consumer Group Simulator",
    complexity: { time: "Educational Simulation", space: `${partCount} Partitions` },
    code: [
      `// Kafka Topic (${partCount} partitions, ${brokerCount} brokers)`,
      `const partition = key ? hash("${trimmedKey}") % ${partCount} : roundRobin();`,
      "leaderBroker.appendLog(offset = 43);",
      "isrFollowers.replicateAndAck(); // acks=all durability",
      `// Consumer Group (${consumerCount} instances): 1 consumer per partition`,
      "consumer.poll().commitOffset(44);",
    ],
    steps,
  };
}
