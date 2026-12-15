import type {
  MatrixCell,
  MatrixGridState,
  SystemFlowEdgeItem,
  SystemFlowNodeItem,
  SystemFlowState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

/* ---------------- 1. DOCKER IMAGE LAYER CACHING ---------------- */

export function generateDockerLayerTrace(
  changedFile: "app-code" | "package-json"
): VisualTrace<MatrixGridState> {
  const layers = [
    { step: "L1", instr: "FROM node:22-alpine", size: "52 MB", bustedOn: "never" },
    { step: "L2", instr: "WORKDIR /app", size: "0 MB", bustedOn: "never" },
    { step: "L3", instr: "COPY package*.json ./", size: "4 KB", bustedOn: "package-json" },
    { step: "L4", instr: "RUN npm ci --omit=dev", size: "145 MB", bustedOn: "package-json" },
    { step: "L5", instr: "COPY . . (app source)", size: "12 MB", bustedOn: "both" },
  ];

  let busted = false;
  const rows: (string | number)[][] = [];
  const highlights: VisualHighlight[] = [];
  let cachedCount = 0;

  layers.forEach((layer, idx) => {
    if (
      layer.bustedOn === "both" ||
      (layer.bustedOn === "package-json" && changedFile === "package-json")
    ) {
      busted = true;
    }
    if (!busted) cachedCount++;
    rows.push([
      layer.step,
      layer.instr,
      layer.size,
      busted ? "REBUILD (Miss)" : "CACHED (Hit)",
    ]);
    highlights.push({
      id: `cell-${idx}-3`,
      role: busted ? "mutate" : "success",
      label: busted ? "REBUILD" : "CACHED",
    });
  });

  const makeGrid = (visibleCount: number): MatrixGridState => {
    const slice = rows.slice(0, visibleCount);
    const cells: MatrixCell[] = [];
    slice.forEach((r, ri) =>
      r.forEach((v, ci) =>
        cells.push({ id: `cell-${ri}-${ci}`, row: ri, col: ci, value: v })
      )
    );
    return {
      rowLabels: slice.map((r) => String(r[0])),
      colLabels: ["Layer", "Dockerfile Instruction", "Size", "Cache Status"],
      cells,
      summaryText:
        changedFile === "app-code"
          ? `App code edit: ${cachedCount}/5 layers cached! Skipped slow npm ci!`
          : `package.json edit: Layer L3 busted cache -> L3..L5 must rebuild!`,
    };
  };

  const steps: VisualStep<MatrixGridState>[] = [
    {
      stepIndex: 0,
      title: `Docker Build Started (Changed: ${changedFile})`,
      explanation:
        changedFile === "app-code"
          ? "Only src/ changed. Because package*.json is copied & installed BEFORE `COPY . .`, layers L1–L4 match their hashes!"
          : "package.json changed! Once layer L3 changes, Docker invalidates cache for L3 AND every downstream layer (L4, L5).",
      activeCodeLines: [1, 2, 3],
      state: makeGrid(3),
      highlights: highlights.slice(0, 3),
      variables: { changedFile, cachedLayers: Math.min(cachedCount, 3) },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 1,
      title: `Final Image Built (${cachedCount}/5 Layers Reused)`,
      explanation:
        changedFile === "app-code"
          ? "Skipped reinstalling 145 MB node_modules! Only L5 (12 MB) rebuilt in <1s. OverlayFS stacks these read-only layers under a thin writable container layer."
          : "Rebuilt L3, L4 (145 MB npm ci), and L5. Total build slower, then saved to local layer cache for future builds.",
      activeCodeLines: [4, 5],
      state: makeGrid(5),
      highlights,
      variables: {
        changedFile,
        cachedLayers: cachedCount,
        rebuiltLayers: 5 - cachedCount,
        writableContainerLayer: "OverlayFS top RW",
      },
      metrics: { operations: 2 },
    },
  ];

  return {
    id: `docker-${changedFile}`,
    label: "Docker Multi-Layer Build Cache",
    complexity: { time: `${cachedCount}/5 Cached`, space: "OverlayFS Layers" },
    code: [
      "FROM node:22-alpine",
      "WORKDIR /app",
      "COPY package*.json ./   # Stable dependency manifest first",
      "RUN npm ci --omit=dev   # Cached unless package.json changes!",
      "COPY . .                # Fast-changing app code last",
    ],
    steps,
  };
}

/* ---------------- 2. KUBERNETES CLUSTER & RECONCILIATION ---------------- */

export interface K8sSimConfig {
  desiredReplicas: number;
  workerNodes: number;
  podCrashed: boolean;
  nodeFailed: boolean;
  trafficSpike: boolean;
}

export function generateKubernetesTrace(
  cfg: K8sSimConfig
): VisualTrace<SystemFlowState> {
  const baseReplicas = Math.max(1, Math.min(6, cfg.desiredReplicas));
  const targetReplicas = cfg.trafficSpike ? Math.min(6, baseReplicas + 2) : baseReplicas;
  const nodeCount = Math.max(2, Math.min(3, cfg.workerNodes));
  const healthyNodes = cfg.nodeFailed ? nodeCount - 1 : nodeCount;

  const makeCluster = (
    actualRunning: number,
    stageLabel: string,
    crashedVisible: boolean
  ): SystemFlowState => {
    const nodes: SystemFlowNodeItem[] = [
      {
        id: "apiserver",
        label: "API Server + etcd",
        subtitle: `Desired: ${targetReplicas} pods`,
        kind: "gateway",
        x: 25,
        y: 55,
        status: "healthy",
        metricLabel: cfg.trafficSpike ? "HPA Scaled!" : "Spec Saved",
      },
      {
        id: "ctrl",
        label: "Controller + Scheduler",
        subtitle: "Reconciliation Loop",
        kind: "broker",
        x: 25,
        y: 195,
        status: actualRunning < targetReplicas ? "busy" : "healthy",
        metricLabel: `${actualRunning}/${targetReplicas} Ready`,
      },
    ];

    const edges: SystemFlowEdgeItem[] = [
      { id: "e-cp", source: "apiserver", target: "ctrl", label: "Watch Spec", animated: true },
    ];

    for (let n = 0; n < nodeCount; n++) {
      const isFailed = cfg.nodeFailed && n === nodeCount - 1;
      const podsOnNode = isFailed
        ? 0
        : Math.floor(actualRunning / healthyNodes) +
          (n < actualRunning % healthyNodes ? 1 : 0);

      nodes.push({
        id: `node-${n}`,
        label: `Worker Node ${n + 1}`,
        subtitle: isFailed ? "NotReady (Offline)" : "kubelet + containerd",
        kind: "worker",
        x: 320,
        y: 25 + n * 100,
        status: isFailed ? "down" : "healthy",
        metricLabel: isFailed ? "0 pods (Evicted)" : `${podsOnNode} Pod(s) Running`,
      });

      edges.push({
        id: `e-sch-${n}`,
        source: "ctrl",
        target: `node-${n}`,
        label: isFailed ? "Node Lost" : `Schedule (${podsOnNode})`,
        animated: !isFailed && actualRunning === targetReplicas,
      });
    }

    nodes.push({
      id: "svc",
      label: "ClusterIP Service",
      subtitle: "kube-proxy L4 LB",
      kind: "cache",
      x: 610,
      y: 115,
      status: crashedVisible ? "degraded" : "healthy",
      metricLabel: stageLabel,
    });

    for (let n = 0; n < nodeCount; n++) {
      if (!(cfg.nodeFailed && n === nodeCount - 1)) {
        edges.push({
          id: `e-svc-${n}`,
          source: `node-${n}`,
          target: "svc",
          label: "Endpoints",
          animated: true,
        });
      }
    }

    return {
      nodes,
      edges,
      throughputRps: actualRunning * 180,
      avgLatencyMs: crashedVisible ? 42 : 12,
    };
  };

  const degradedCount = cfg.nodeFailed
    ? Math.max(0, baseReplicas - Math.ceil(baseReplicas / nodeCount))
    : cfg.podCrashed
    ? Math.max(0, baseReplicas - 1)
    : baseReplicas;

  const steps: VisualStep<SystemFlowState>[] = [
    {
      stepIndex: 0,
      title: cfg.nodeFailed
        ? `1. Worker Node ${nodeCount} Failed! Pods Marked Unknown`
        : cfg.podCrashed
        ? "1. Pod Liveness Probe Failed -> Container CrashLoop"
        : cfg.trafficSpike
        ? `1. CPU > 75% -> HPA Updates Desired Replicas ${baseReplicas} -> ${targetReplicas}`
        : `1. Desired Spec Committed to etcd (${targetReplicas} Replicas)`,
      explanation: cfg.nodeFailed
        ? `Node ${nodeCount} stopped sending heartbeats. ReplicaSet Controller observes actual (${degradedCount}) < desired (${targetReplicas}).`
        : cfg.podCrashed
        ? `A Pod crashed! Kubelet & Service immediately remove its IP from Service Endpoints so no user traffic hits the dead pod.`
        : cfg.trafficSpike
        ? `Horizontal Pod Autoscaler (HPA) sees high CPU utilization and patches Deployment replicas from ${baseReplicas} to ${targetReplicas}.`
        : `API Server validates Deployment YAML and persists desired replica count (${targetReplicas}) in etcd.`,
      activeCodeLines: [1, 2, 3],
      state: makeCluster(degradedCount, `${degradedCount} healthy endpoints`, cfg.podCrashed || cfg.nodeFailed),
      highlights: [
        { id: "ctrl", role: "mutate", label: `${degradedCount} != ${targetReplicas}` },
        ...(cfg.nodeFailed
          ? [{ id: `node-${nodeCount - 1}`, role: "error" as const, label: "NODE DOWN" }]
          : []),
      ],
      variables: {
        desiredReplicas: targetReplicas,
        actualRunning: degradedCount,
        healthyNodes,
      },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 1,
      title: `2. Control Plane Reconciled -> ${targetReplicas}/${targetReplicas} Pods Healthy`,
      explanation: `Scheduler binds missing pod(s) across the ${healthyNodes} healthy Worker Node(s) based on CPU/Memory requests. Service Endpoints update automatically!`,
      activeCodeLines: [4, 5],
      state: makeCluster(targetReplicas, `${targetReplicas} active endpoints`, false),
      highlights: [
        { id: "ctrl", role: "success", label: "RECONCILED" },
        { id: "svc", role: "success", label: "HEALTHY" },
      ],
      variables: {
        desiredReplicas: targetReplicas,
        actualRunning: targetReplicas,
        healthyNodes,
        reconciled: true,
      },
      metrics: { operations: 2 },
    },
  ];

  return {
    id: "k8s-reconcile",
    label: "Kubernetes Control Plane Reconciliation",
    complexity: { time: "Educational Simulation", space: `${healthyNodes} Healthy Nodes` },
    code: [
      "apiVersion: apps/v1",
      "kind: Deployment",
      `spec: { replicas: ${targetReplicas} } # Stored in etcd via API Server`,
      "// Controller Manager: while (actual !== desired) createOrEvictPod();",
      "// Scheduler assigns Pending pods -> healthy Worker Nodes (Kubelet)",
    ],
    steps,
  };
}

/* ---------------- 3. CLOUD COMPUTING & SYSTEM DESIGN SANDBOX ---------------- */

export interface CloudArchConfig {
  useCdn: boolean;
  useCache: boolean;
  useQueue: boolean;
  multiAzDb: boolean;
  azOutage: boolean;
  trafficRps: number;
}

export function generateCloudArchTrace(
  cfg: CloudArchConfig
): VisualTrace<SystemFlowState> {
  const rps = Math.max(100, Math.min(5000, cfg.trafficRps));
  const cdnOffload = cfg.useCdn ? 0.55 : 0;
  const originRps = Math.round(rps * (1 - cdnOffload));
  const cacheHitRatio = cfg.useCache ? 0.8 : 0;
  const dbRps = Math.round(originRps * (1 - cacheHitRatio));
  const dbOverloaded = dbRps > (cfg.multiAzDb ? 900 : 450);
  const outageImpact = cfg.azOutage && !cfg.multiAzDb;

  const estLatencyMs = outageImpact
    ? 999
    : Math.round(
        (cfg.useCdn ? 12 : 48) +
          (cfg.useCache ? 4 : 18) +
          (dbOverloaded ? 140 : 14)
      );

  // Illustrative educational monthly cost model (USD/mo, clearly stated assumptions)
  const estMonthlyUsd =
    (cfg.useCdn ? 35 : 0) +
    65 + // Multi-AZ LB + Compute base
    Math.round((originRps / 500) * 45) +
    (cfg.useCache ? 55 : 0) +
    (cfg.useQueue ? 20 : 0) +
    (cfg.multiAzDb ? 180 : 95);

  const nodes: SystemFlowNodeItem[] = [
    {
      id: "edge",
      label: cfg.useCdn ? "Global CDN Edge" : "Direct DNS (No CDN)",
      subtitle: cfg.useCdn ? "55% static/edge cache" : "100% hits origin",
      kind: "client",
      x: 20,
      y: 120,
      status: "healthy",
      metricLabel: `${rps} req/s in`,
    },
    {
      id: "lb",
      label: "Load Balancer + Compute",
      subtitle: "Auto-Scaling Pool",
      kind: "gateway",
      x: 245,
      y: 120,
      status: outageImpact ? "degraded" : "healthy",
      metricLabel: `${originRps} req/s`,
    },
    {
      id: "cache",
      label: cfg.useCache ? "Managed Redis" : "No Cache Layer",
      subtitle: cfg.useCache ? "80% Read Hit" : "Bypassed",
      kind: "cache",
      x: 465,
      y: 35,
      status: cfg.useCache ? "healthy" : "degraded",
      metricLabel: cfg.useCache ? `DB saved ${Math.round(originRps * 0.8)}/s` : "0% hit",
    },
    {
      id: "queue",
      label: cfg.useQueue ? "Event Queue (SQS/Kafka)" : "Sync Writes Only",
      subtitle: cfg.useQueue ? "Smooths write bursts" : "Direct DB pressure",
      kind: "broker",
      x: 465,
      y: 210,
      status: cfg.useQueue ? "healthy" : "busy",
      metricLabel: cfg.useQueue ? "Buffered" : "Unbuffered",
    },
    {
      id: "db",
      label: cfg.multiAzDb ? "Multi-AZ DB + Replica" : "Single-AZ Primary DB",
      subtitle: outageImpact
        ? "AZ OUTAGE -> DOWN!"
        : dbOverloaded
        ? "CPU 98% BOTTLENECK"
        : "Healthy",
      kind: "database",
      x: 690,
      y: 120,
      status: outageImpact ? "down" : dbOverloaded ? "degraded" : "healthy",
      metricLabel: `${dbRps} qps`,
    },
  ];

  const edges: SystemFlowEdgeItem[] = [
    { id: "e1", source: "edge", target: "lb", label: `${originRps} rps`, animated: true },
    { id: "e2", source: "lb", target: "cache", label: cfg.useCache ? "80% hit" : "skip", animated: cfg.useCache },
    { id: "e3", source: "lb", target: "queue", label: cfg.useQueue ? "async" : "sync", animated: true },
    { id: "e4", source: "cache", target: "db", label: `${dbRps} qps`, animated: !outageImpact },
    { id: "e5", source: "queue", target: "db", label: "drain", animated: !outageImpact },
  ];

  const statusSummary = outageImpact
    ? "OUTAGE: Single-AZ DB went down during AZ failure! Enable Multi-AZ for automatic standby failover."
    : dbOverloaded
    ? `BOTTLENECK: Database receiving ${dbRps} qps! Enable CDN and/or Redis Cache to shed read load.`
    : `HEALTHY: CDN + Cache + Multi-AZ absorb ${rps} req/s cleanly (${estLatencyMs}ms est. latency).`;

  return {
    id: "cloud-sandbox",
    label: "Cloud Architecture Traffic & Cost Simulator",
    complexity: {
      time: outageImpact ? "DOWN (AZ Fail)" : `~${estLatencyMs}ms est.`,
      space: `~$${estMonthlyUsd}/mo (illustrative)`,
    },
    code: [
      `// Illustrative Cloud Simulation (${rps} req/s)`,
      `const originRps = ${rps} * (1 - ${cdnOffload}); // CDN offload`,
      `const dbQps = originRps * (1 - ${cacheHitRatio}); // Cache offload`,
      `// Est. Cost ~$${estMonthlyUsd}/mo (Assumes $65 base + $45/500rps + $95-$180 DB)`,
      `// ${statusSummary}`,
    ],
    steps: [
      {
        stepIndex: 0,
        title: outageImpact
          ? "AZ Outage Caused Single-AZ Database Downtime!"
          : dbOverloaded
          ? `Database Bottleneck at ${dbRps} QPS`
          : `Architecture Handling ${rps} req/s Smoothly`,
        explanation: `${statusSummary} Note: Cost (~$${estMonthlyUsd}/mo) and latency (${estLatencyMs}ms) are educational approximations, not live cloud-provider measurements.`,
        activeCodeLines: [1, 2, 3, 4],
        state: {
          nodes,
          edges,
          throughputRps: outageImpact ? 0 : rps,
          avgLatencyMs: estLatencyMs,
        },
        highlights: [
          {
            id: "db",
            role: outageImpact ? "error" : dbOverloaded ? "mutate" : "success",
            label: outageImpact ? "DOWN" : dbOverloaded ? "BOTTLENECK" : "OK",
          },
        ],
        variables: {
          incomingRps: rps,
          originRps,
          dbQps: dbRps,
          estLatencyMs: outageImpact ? "TIMEOUT" : estLatencyMs,
          estMonthlyUsd: `$${estMonthlyUsd} (illustrative)`,
        },
        metrics: { operations: 1 },
      },
    ],
  };
}
