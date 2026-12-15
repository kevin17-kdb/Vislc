"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  generateKafkaTrace,
  generateRestApiTrace,
  type RestRequestConfig,
} from "@/lib/systems/restKafkaSimulators";
import { SystemFlowRenderer } from "@/components/renderers/SystemFlowRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

export function BackendKafkaLabView() {
  const [tab, setTab] = useState<"rest" | "kafka">("kafka");

  // REST API playground state
  const [method, setMethod] = useState<RestRequestConfig["method"]>("GET");
  const [path, setPath] = useState("/orders/42");
  const [jwtValid, setJwtValid] = useState(true);
  const [rateTokens, setRateTokens] = useState(5);
  const [cacheHit, setCacheHit] = useState(true);

  // Kafka simulator state
  const [partitions, setPartitions] = useState(3);
  const [brokers, setBrokers] = useState(3);
  const [consumers, setConsumers] = useState(3);
  const [messageKey, setMessageKey] = useState("user-42");
  const [consumerPaused, setConsumerPaused] = useState(false);
  const [leaderDown, setLeaderDown] = useState(false);

  const restTrace = useMemo(
    () =>
      generateRestApiTrace({
        method,
        path,
        jwtValid,
        rateTokens,
        cacheHit,
      }),
    [method, path, jwtValid, rateTokens, cacheHit]
  );

  const kafkaTrace = useMemo(
    () =>
      generateKafkaTrace({
        partitions,
        brokers,
        consumers,
        messageKey,
        consumerPaused,
        leaderDown,
      }),
    [partitions, brokers, consumers, messageKey, consumerPaused, leaderDown]
  );

  const tabBar = (
    <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[var(--glass-border)]">
      <button
        type="button"
        onClick={() => setTab("kafka")}
        className={cn(
          "px-3 py-1.5 rounded-xl text-xs font-medium border",
          tab === "kafka"
            ? "bg-cyan-400/20 border-cyan-400/45 text-[var(--accent-cyan)]"
            : "glass-chip text-[var(--text-secondary)]"
        )}
      >
        Apache Kafka Cluster Simulator
      </button>
      <button
        type="button"
        onClick={() => setTab("rest")}
        className={cn(
          "px-3 py-1.5 rounded-xl text-xs font-medium border",
          tab === "rest"
            ? "bg-cyan-400/20 border-cyan-400/45 text-[var(--accent-cyan)]"
            : "glass-chip text-[var(--text-secondary)]"
        )}
      >
        REST API, Rate Limiter &amp; JWT Flow
      </button>
    </div>
  );

  if (tab === "rest") {
    return (
      <VizWorkspace
        title="Backend Engineering · REST API, Rate Limiter & JWT Playground"
        subtitle="Simulate DNS/TLS -> Token Bucket Rate Limiter -> Stateless JWT Verification -> Redis Cache -> Microservice -> PostgreSQL."
        keyTakeaway="Checking Rate Limits and JWT signatures at the API Gateway blocks abuse and unauthorized requests in <3ms before touching your backend or database."
        primaryTrace={restTrace}
        renderCanvas={(step) => (
          <SystemFlowRenderer state={step.state} highlights={step.highlights} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as RestRequestConfig["method"])}
                className="px-2.5 py-1.5 rounded-xl bg-black/30 border border-[var(--glass-border)] text-xs font-mono"
              >
                <option value="GET" className="bg-slate-900">GET</option>
                <option value="POST" className="bg-slate-900">POST</option>
                <option value="DELETE" className="bg-slate-900">DELETE</option>
              </select>
              <input
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-36"
              />
              <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
                Bucket Tokens:
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={rateTokens}
                  onChange={(e) => setRateTokens(Math.max(0, Number(e.target.value)))}
                  className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-14 text-xs"
                />
              </label>
              <button
                type="button"
                onClick={() => setJwtValid((v) => !v)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-mono border",
                  jwtValid
                    ? "bg-emerald-400/15 border-emerald-400/35 text-[var(--accent-emerald)]"
                    : "bg-rose-400/15 border-rose-400/35 text-[var(--accent-rose)]"
                )}
              >
                JWT: {jwtValid ? "Valid" : "Expired/Invalid"}
              </button>
              {method === "GET" && (
                <button
                  type="button"
                  onClick={() => setCacheHit((v) => !v)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-mono border",
                    cacheHit
                      ? "bg-cyan-400/15 border-cyan-400/35 text-[var(--accent-cyan)]"
                      : "bg-amber-400/15 border-amber-400/35 text-[var(--accent-amber)]"
                  )}
                >
                  Redis: {cacheHit ? "Warm (HIT)" : "Cold (MISS)"}
                </button>
              )}
            </div>
          </div>
        }
      />
    );
  }

  return (
    <VizWorkspace
      title="Distributed Systems · Apache Kafka Cluster Simulator"
      subtitle="Configure partitions, brokers, consumer groups, and message keys; inject consumer pauses and broker failures to watch lag & ISR leader election."
      keyTakeaway="Kafka scales reads by assigning at most 1 consumer per partition inside a Consumer Group, and guarantees per-key order via key-hash partitioning."
      primaryTrace={kafkaTrace}
      renderCanvas={(step) => (
        <SystemFlowRenderer state={step.state} highlights={step.highlights} />
      )}
      controlsSlot={
        <div className="space-y-3">
          {tabBar}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
              Key:
              <input
                type="text"
                value={messageKey}
                onChange={(e) => setMessageKey(e.target.value)}
                placeholder="blank = round-robin"
                className="px-2.5 py-1.5 rounded-xl bg-black/25 border border-[var(--glass-border)] text-xs font-mono w-32"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
              Partitions:
              <input
                type="number"
                min={2}
                max={4}
                value={partitions}
                onChange={(e) => setPartitions(Number(e.target.value) || 2)}
                className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-14 text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
              Brokers:
              <input
                type="number"
                min={2}
                max={3}
                value={brokers}
                onChange={(e) => setBrokers(Number(e.target.value) || 2)}
                className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-14 text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
              Consumers:
              <input
                type="number"
                min={1}
                max={4}
                value={consumers}
                onChange={(e) => setConsumers(Number(e.target.value) || 1)}
                className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-14 text-xs"
              />
            </label>
            <button
              type="button"
              onClick={() => setConsumerPaused((v) => !v)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-mono border",
                consumerPaused
                  ? "bg-amber-400/20 border-amber-400/45 text-[var(--accent-amber)]"
                  : "glass-chip text-[var(--text-secondary)]"
              )}
            >
              {consumerPaused ? "Consumer Paused (Lagging)" : "Pause Consumer"}
            </button>
            <button
              type="button"
              onClick={() => setLeaderDown((v) => !v)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-mono border",
                leaderDown
                  ? "bg-rose-400/20 border-rose-400/45 text-[var(--accent-rose)]"
                  : "glass-chip text-[var(--text-secondary)]"
              )}
            >
              {leaderDown ? "Broker 0 Down (Failover)" : "Kill Broker 0"}
            </button>
          </div>
        </div>
      }
    />
  );
}
