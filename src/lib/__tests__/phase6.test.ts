import { describe, expect, it } from "vitest";
import {
  generateKafkaTrace,
  generateRestApiTrace,
} from "@/lib/systems/restKafkaSimulators";
import {
  generateCloudArchTrace,
  generateDockerLayerTrace,
  generateKubernetesTrace,
} from "@/lib/systems/k8sCloudSimulators";

describe("Phase 6 REST API & Apache Kafka Simulators", () => {
  it("handles 429 rate-limit, 401 invalid JWT, 200 cache hit, and 201 POST DB write", () => {
    const t429 = generateRestApiTrace({
      method: "GET",
      path: "/orders",
      jwtValid: true,
      rateTokens: 0,
      cacheHit: true,
    });
    expect(t429.steps[1].variables.statusCode).toBe(429);

    const t401 = generateRestApiTrace({
      method: "GET",
      path: "/orders",
      jwtValid: false,
      rateTokens: 5,
      cacheHit: true,
    });
    expect(t401.steps[1].variables.statusCode).toBe(401);

    const t200 = generateRestApiTrace({
      method: "GET",
      path: "/orders",
      jwtValid: true,
      rateTokens: 5,
      cacheHit: true,
    });
    expect(t200.steps[1].variables.cacheHit).toBe(true);

    const t201 = generateRestApiTrace({
      method: "POST",
      path: "/orders",
      jwtValid: true,
      rateTokens: 5,
      cacheHit: true,
    });
    expect(t201.steps[1].variables.statusCode).toBe(201);
  });

  it("simulates Kafka partitioning, broker failover, and consumer lag", () => {
    const trace = generateKafkaTrace({
      partitions: 3,
      brokers: 3,
      consumers: 3,
      messageKey: "user-42",
      consumerPaused: true,
      leaderDown: true,
    });
    expect(trace.steps.length).toBe(3);
    expect(trace.steps[1].variables.leaderFailover).toBe(true);
    expect(trace.steps[2].variables.consumerLag).toBe(1);
  });
});

describe("Phase 6 Docker, Kubernetes & Cloud Simulators", () => {
  it("distinguishes Docker app-code cache hit from package.json cache bust", () => {
    const fast = generateDockerLayerTrace("app-code");
    const slow = generateDockerLayerTrace("package-json");
    expect(fast.steps[1].variables.cachedLayers).toBe(4);
    expect(slow.steps[1].variables.cachedLayers).toBe(2);
  });

  it("reconciles Kubernetes replicas after HPA spike and node failure", () => {
    const k8s = generateKubernetesTrace({
      desiredReplicas: 4,
      workerNodes: 3,
      podCrashed: false,
      nodeFailed: true,
      trafficSpike: true,
    });
    expect(k8s.steps[0].variables.healthyNodes).toBe(2);
    expect(k8s.steps[1].variables.actualRunning).toBe(6);
    expect(k8s.steps[1].variables.reconciled).toBe(true);
  });

  it("models Cloud AZ outage downtime on Single-AZ vs uptime on Multi-AZ", () => {
    const down = generateCloudArchTrace({
      useCdn: true,
      useCache: true,
      useQueue: true,
      multiAzDb: false,
      azOutage: true,
      trafficRps: 2000,
    });
    expect(down.steps[0].variables.estLatencyMs).toBe("TIMEOUT");

    const healthy = generateCloudArchTrace({
      useCdn: true,
      useCache: true,
      useQueue: true,
      multiAzDb: true,
      azOutage: true,
      trafficRps: 2000,
    });
    expect(typeof healthy.steps[0].variables.estLatencyMs).toBe("number");
  });
});
