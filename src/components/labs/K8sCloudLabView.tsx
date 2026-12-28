"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  generateCloudArchTrace,
  generateDockerLayerTrace,
  generateKubernetesTrace,
} from "@/lib/systems/k8sCloudSimulators";
import { MatrixGridRenderer } from "@/components/renderers/MatrixGridRenderer";
import { SystemFlowRenderer } from "@/components/renderers/SystemFlowRenderer";
import { VizWorkspace } from "@/components/viz/VizWorkspace";

type CloudK8sTab = "k8s" | "docker" | "cloud";

export function K8sCloudLabView({initial="k8s"}:{initial?:CloudK8sTab}) {
  const [tab, setTab] = useState<CloudK8sTab>(initial);

  // Kubernetes state
  const [desiredReplicas, setDesiredReplicas] = useState(4);
  const [workerNodes, setWorkerNodes] = useState(3);
  const [podCrashed, setPodCrashed] = useState(false);
  const [nodeFailed, setNodeFailed] = useState(false);
  const [trafficSpike, setTrafficSpike] = useState(false);

  // Docker state
  const [changedFile, setChangedFile] = useState<"app-code" | "package-json">("app-code");

  // Cloud Sandbox state
  const [useCdn, setUseCdn] = useState(true);
  const [useCache, setUseCache] = useState(true);
  const [useQueue, setUseQueue] = useState(true);
  const [multiAzDb, setMultiAzDb] = useState(true);
  const [azOutage, setAzOutage] = useState(false);
  const [trafficRps, setTrafficRps] = useState(1800);

  const k8sTrace = useMemo(
    () =>
      generateKubernetesTrace({
        desiredReplicas,
        workerNodes,
        podCrashed,
        nodeFailed,
        trafficSpike,
      }),
    [desiredReplicas, workerNodes, podCrashed, nodeFailed, trafficSpike]
  );

  const dockerTrace = useMemo(
    () => generateDockerLayerTrace(changedFile),
    [changedFile]
  );

  const cloudTrace = useMemo(
    () =>
      generateCloudArchTrace({
        useCdn,
        useCache,
        useQueue,
        multiAzDb,
        azOutage,
        trafficRps,
      }),
    [useCdn, useCache, useQueue, multiAzDb, azOutage, trafficRps]
  );

  const tabBar = (
    <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[var(--glass-border)]">
      {(
        [
          ["k8s", "Kubernetes Cluster & HPA"],
          ["docker", "Docker Image Layer Cache"],
          ["cloud", "Cloud Architecture & Cost Sandbox"],
        ] as [CloudK8sTab, string][]
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setTab(id)}
          className={cn(
            "px-3 py-1.5 rounded-xl text-xs font-medium border",
            tab === id
              ? "bg-cyan-400/20 border-cyan-400/45 text-[var(--accent-cyan)]"
              : "glass-chip text-[var(--text-secondary)]"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (tab === "docker") {
    return (
      <VizWorkspace
        title="Docker · Multi-Layer Image Build Caching"
        subtitle="See why copying package.json & installing dependencies before `COPY . .` saves minutes on every code rebuild."
        keyTakeaway="Docker caches image layers top-down; once any instruction's input hash changes, all subsequent layers must rebuild."
        primaryTrace={dockerTrace}
        renderCanvas={(step, zoom) => (
          <MatrixGridRenderer state={step.state} highlights={step.highlights} zoom={zoom} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setChangedFile("app-code")}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-mono border",
                  changedFile === "app-code"
                    ? "bg-emerald-400/20 border-emerald-400/45 text-[var(--accent-emerald)]"
                    : "glass-chip text-[var(--text-secondary)]"
                )}
              >
                Edit src/app.ts (Fast Cache Hit)
              </button>
              <button
                type="button"
                onClick={() => setChangedFile("package-json")}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-mono border",
                  changedFile === "package-json"
                    ? "bg-amber-400/20 border-amber-400/45 text-[var(--accent-amber)]"
                    : "glass-chip text-[var(--text-secondary)]"
                )}
              >
                Edit package.json (Busts L3..L5)
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (tab === "cloud") {
    return (
      <VizWorkspace
        title="Cloud Computing & HLD · Traffic, Availability & Cost Simulator"
        subtitle="Toggle CDN, Redis Cache, Event Queue, Multi-AZ DB, and simulate traffic spikes or Availability Zone outages."
        keyTakeaway="CDN + Caching dramatically slash DB QPS and latency; Multi-AZ replication eliminates single-AZ database outages at higher infrastructure cost."
        primaryTrace={cloudTrace}
        renderCanvas={(step) => (
          <SystemFlowRenderer state={step.state} highlights={step.highlights} />
        )}
        controlsSlot={
          <div className="space-y-3">
            {tabBar}
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)] mr-2">
                Traffic: {trafficRps} req/s
                <input
                  type="range"
                  min={200}
                  max={5000}
                  step={200}
                  value={trafficRps}
                  onChange={(e) => setTrafficRps(Number(e.target.value))}
                  className="w-28 accent-cyan-400"
                />
              </label>
              {(
                [
                  ["CDN", useCdn, setUseCdn],
                  ["Redis Cache", useCache, setUseCache],
                  ["Message Queue", useQueue, setUseQueue],
                  ["Multi-AZ DB", multiAzDb, setMultiAzDb],
                ] as [string, boolean, React.Dispatch<React.SetStateAction<boolean>>][]
              ).map(([label, active, setter]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setter((v) => !v)}
                  className={cn(
                    "px-2.5 py-1.5 rounded-xl text-xs font-mono border",
                    active
                      ? "bg-emerald-400/15 border-emerald-400/35 text-[var(--accent-emerald)]"
                      : "glass-chip text-[var(--text-muted)]"
                  )}
                >
                  {label}: {active ? "ON" : "OFF"}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAzOutage((v) => !v)}
                className={cn(
                  "px-2.5 py-1.5 rounded-xl text-xs font-mono border",
                  azOutage
                    ? "bg-rose-400/20 border-rose-400/45 text-[var(--accent-rose)]"
                    : "glass-chip text-[var(--text-secondary)]"
                )}
              >
                {azOutage ? "AZ Outage Active!" : "Simulate AZ Outage"}
              </button>
            </div>
          </div>
        }
      />
    );
  }

  return (
    <VizWorkspace
      title="Kubernetes · Control Plane Reconciliation & Cluster Simulator"
      subtitle="Scale replicas, add worker nodes, trigger HPA traffic spikes, or inject pod/node failures to watch Kubernetes self-heal."
      keyTakeaway="Kubernetes is a declarative control loop: Controllers continuously compare etcd Desired State against Kubelet Actual State and reconcile any drift."
      primaryTrace={k8sTrace}
      renderCanvas={(step) => (
        <SystemFlowRenderer state={step.state} highlights={step.highlights} />
      )}
      controlsSlot={
        <div className="space-y-3">
          {tabBar}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
              Replicas:
              <input
                type="number"
                min={1}
                max={6}
                value={desiredReplicas}
                onChange={(e) => setDesiredReplicas(Number(e.target.value) || 1)}
                className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-14 text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
              Worker Nodes:
              <input
                type="number"
                min={2}
                max={3}
                value={workerNodes}
                onChange={(e) => setWorkerNodes(Number(e.target.value) || 2)}
                className="px-2 py-1 rounded-lg bg-black/25 border border-[var(--glass-border)] w-14 text-xs"
              />
            </label>
            <button
              type="button"
              onClick={() => setTrafficSpike((v) => !v)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-mono border",
                trafficSpike
                  ? "bg-violet-400/20 border-violet-400/45 text-[var(--accent-violet)]"
                  : "glass-chip text-[var(--text-secondary)]"
              )}
            >
              {trafficSpike ? "HPA Spike (+2 Pods)" : "Trigger HPA Spike"}
            </button>
            <button
              type="button"
              onClick={() => setPodCrashed((v) => !v)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-mono border",
                podCrashed
                  ? "bg-amber-400/20 border-amber-400/45 text-[var(--accent-amber)]"
                  : "glass-chip text-[var(--text-secondary)]"
              )}
            >
              {podCrashed ? "Pod Crash Injected" : "Crash 1 Pod"}
            </button>
            <button
              type="button"
              onClick={() => setNodeFailed((v) => !v)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-mono border",
                nodeFailed
                  ? "bg-rose-400/20 border-rose-400/45 text-[var(--accent-rose)]"
                  : "glass-chip text-[var(--text-secondary)]"
              )}
            >
              {nodeFailed ? `Node ${workerNodes} Offline` : `Fail Node ${workerNodes}`}
            </button>
          </div>
        </div>
      }
    />
  );
}
