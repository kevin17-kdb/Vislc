"use client";

import React, { useEffect } from "react";
import {
  Code2,
  Compass,
  Eye,
  GitCompareArrows,
  HelpCircle,
  Lightbulb,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  LearningMode,
  VisualStep,
  VisualTrace,
  WorkspaceMode,
} from "@/lib/viz/types";
import { useVizStore } from "@/store/vizStore";
import { TraceMap } from "@/components/learn/TraceMap";
import { PlaybackBar } from "./PlaybackBar";
import { VariableInspector } from "./VariableInspector";
import { CodeSyncPanel } from "./CodeSyncPanel";
import { PredictionCard } from "./PredictionCard";

interface VizWorkspaceProps<TState> {
  title: string;
  subtitle: string;
  keyTakeaway: string;
  primaryTrace: VisualTrace<TState>;
  comparisonTrace?: VisualTrace<TState>;
  comparisonLabel?: string;
  controlsSlot?: React.ReactNode;
  renderCanvas: (
    step: VisualStep<TState>,
    zoom: number
  ) => React.ReactNode;
}

const WORKSPACE_MODES: {
  id: WorkspaceMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "understand", label: "Understand", icon: Eye },
  { id: "explore", label: "Explore", icon: SlidersHorizontal },
  { id: "code", label: "Code", icon: Code2 },
  { id: "practice", label: "Practice", icon: HelpCircle },
  { id: "compare", label: "Compare", icon: GitCompareArrows },
  { id: "focus", label: "Focus", icon: Maximize2 },
];

const DEPTH_LEVELS: { id: Exclude<LearningMode, "prediction">; label: string }[] = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

export function VizWorkspace<TState>({
  title,
  subtitle,
  keyTakeaway,
  primaryTrace,
  comparisonTrace,
  comparisonLabel = "Compare",
  controlsSlot,
  renderCanvas,
}: VizWorkspaceProps<TState>) {
  const {
    currentStep,
    goToStep,
    learningMode,
    workspaceMode,
    showComparison,
    isFullscreen,
    zoom,
    setTotalSteps,
    setLearningMode,
    setWorkspaceMode,
    toggleFullscreen,
  } = useVizStore();

  const maxSteps =
    showComparison && comparisonTrace
      ? Math.max(primaryTrace.steps.length, comparisonTrace.steps.length)
      : primaryTrace.steps.length;

  useEffect(() => {
    setTotalSteps(maxSteps, true);
  }, [maxSteps, primaryTrace.id, comparisonTrace?.id, setTotalSteps]);

  const activePrimaryStep =
    primaryTrace.steps[Math.min(currentStep, primaryTrace.steps.length - 1)];
  const activeCompStep = comparisonTrace
    ? comparisonTrace.steps[
        Math.min(currentStep, comparisonTrace.steps.length - 1)
      ]
    : undefined;

  // Pick explanation cleanly for current depth without restarting simulation
  const narrativeSentence = (() => {
    if (learningMode === "advanced") {
      return (
        activePrimaryStep.advancedText ??
        activePrimaryStep.advancedNote ??
        activePrimaryStep.explanation
      );
    }
    if (learningMode === "intermediate") {
      return (
        activePrimaryStep.intermediateText ??
        activePrimaryStep.intuitionNote ??
        activePrimaryStep.explanation
      );
    }
    return activePrimaryStep.beginnerText ?? activePrimaryStep.explanation;
  })();

  const showSideInspector = workspaceMode === "code";
  const showControlsDrawer =
    workspaceMode === "explore" ||
    Boolean(controlsSlot && workspaceMode === "understand");
  const effectiveDepth: Exclude<LearningMode, "prediction"> =
    learningMode === "prediction" ? "beginner" : learningMode;

  const availableModes = WORKSPACE_MODES.filter(
    (m) => m.id !== "compare" || Boolean(comparisonTrace)
  );

  return (
    <div
      className={cn(
        "w-full space-y-4",
        isFullscreen && "p-4 lg:p-6 min-h-screen flex flex-col justify-between"
      )}
    >
      {/* Compact Top Header + Mode Switcher (no stacked box border) */}
      <div className="pb-3.5 border-b border-[var(--glass-border)] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Learning Modes */}
            <div
              className="flex flex-wrap items-center gap-1 p-1 rounded-full glass-chip"
              role="tablist"
              aria-label="Workspace learning mode"
            >
              {availableModes.map((mode) => {
                const Icon = mode.icon;
                const active = workspaceMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setWorkspaceMode(mode.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors",
                      active
                        ? "bg-sky-400/20 text-[var(--accent-cyan)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{mode.id === "compare" && comparisonLabel ? comparisonLabel : mode.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Explanation Depth Switcher (Updates text live without resetting playback) */}
            <div
              className="flex items-center gap-0.5 p-1 rounded-full glass-chip"
              role="group"
              aria-label="Explanation Depth"
            >
              {DEPTH_LEVELS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setLearningMode(d.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs transition-colors",
                    effectiveDepth === d.id
                      ? "bg-white/[0.1] text-[var(--text-primary)] font-medium"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>

            {isFullscreen && (
              <button
                type="button"
                onClick={toggleFullscreen}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-chip text-xs text-[var(--accent-cyan)]"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                Exit Focus
              </button>
            )}
          </div>
        </div>

        {/* Custom Input / Simulation Parameters */}
        {controlsSlot && showControlsDrawer && (
          <div className="pt-1">{controlsSlot}</div>
        )}
      </div>

      {/* Main Layout: Full Continuous Stage by Default (70-85% visual focus), Code only on demand */}
      <div
        className={cn(
          "grid gap-5 items-start grid-cols-1",
          showSideInspector ? "xl:grid-cols-12" : "xl:grid-cols-1"
        )}
      >
        <div
          className={cn(
            "min-w-0",
            showSideInspector ? "xl:col-span-7 2xl:col-span-8" : "w-full"
          )}
        >
          <div className="glass-panel-strong rounded-3xl overflow-hidden flex flex-col">
            {/* Interactive Prediction Prompt when Practice Mode or prediction active */}
            {workspaceMode === "practice" &&
              activePrimaryStep.predictionPrompt && (
                <div className="px-5 sm:px-6 pt-5 pb-3 border-b border-[var(--glass-border)]">
                  <PredictionCard
                    stepIndex={activePrimaryStep.stepIndex}
                    prompt={activePrimaryStep.predictionPrompt}
                  />
                </div>
              )}

            {/* Continuous Large Interactive Canvas Stage */}
            <div className="min-h-[340px] sm:min-h-[410px] flex items-center justify-center px-4 sm:px-8 py-6 overflow-x-auto bg-[radial-gradient(ellipse_at_50%_0%,rgba(56,189,248,0.045),transparent_68%)]">
              {renderCanvas(activePrimaryStep, zoom)}
            </div>

            {/* Side-by-Side Comparison Strip when Compare Mode active */}
            {showComparison && comparisonTrace && activeCompStep && (
              <div className="px-5 sm:px-6 py-4 border-t border-[var(--glass-border)] space-y-2.5 bg-black/15">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--accent-amber)]">
                    {comparisonTrace.label} — {activeCompStep.title}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-secondary)]">
                    Steps compared: {activeCompStep.metrics.operations ?? 0} vs optimal{" "}
                    {activePrimaryStep.metrics.operations ?? 0}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  {activeCompStep.explanation}
                </p>
                <div className="min-h-[160px] flex items-center justify-center py-2 overflow-x-auto">
                  {renderCanvas(activeCompStep, Math.min(1, zoom))}
                </div>
              </div>
            )}

            {/* Bottom Single Plain-English Explanation Sentence */}
            <div className="px-5 sm:px-6 py-4 border-t border-[var(--glass-border)] bg-black/10 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-medium text-[var(--accent-cyan)]">
                  {activePrimaryStep.title}
                </span>
                <span className="inline-flex items-center gap-2 font-mono">
                  {primaryTrace.complexity.time} time · {primaryTrace.complexity.space} space
                </span>
              </div>
              <p className="text-[17px] sm:text-[18px] text-[var(--text-primary)] leading-relaxed">
                {narrativeSentence}
              </p>
            </div>

            {/* Docked Playback Controls */}
            <PlaybackBar embedded />
            {workspaceMode !== "focus" && workspaceMode !== "practice" && <TraceMap key={primaryTrace.id} trace={primaryTrace} position={currentStep} jump={goToStep}/>}
          </div>

          {/* Subtle Key Takeaway Line Below Stage (Only in Understand/Explore mode) */}
          {!showSideInspector && (
            <div className="mt-3 px-2 flex items-start gap-2 text-sm text-[var(--text-secondary)]">
              <Lightbulb className="w-4 h-4 shrink-0 text-[var(--accent-amber)] mt-0.5" />
              <span>
                <strong className="text-[var(--text-primary)] font-medium">Key idea: </strong>
                {keyTakeaway}
              </span>
            </div>
          )}
        </div>

        {/* Optional Code & State Inspector (Hidden by default in Understand Mode!) */}
        {showSideInspector && (
          <div className="xl:col-span-5 2xl:col-span-4 min-w-0">
            <div className="glass-panel rounded-3xl overflow-hidden divide-y divide-[var(--glass-border)]">
              <VariableInspector
                embedded
                variables={activePrimaryStep.variables}
                metrics={activePrimaryStep.metrics}
              />

              <CodeSyncPanel
                embedded
                code={primaryTrace.code}
                activeLines={activePrimaryStep.activeCodeLines}
              />

              <div className="p-4 sm:p-5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--accent-amber)]">
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>Core Mental Model</span>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {keyTakeaway}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
