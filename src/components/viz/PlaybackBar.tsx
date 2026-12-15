"use client";

import React, { useEffect } from "react";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useVizStore } from "@/store/vizStore";

const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 4];

export function PlaybackBar({ embedded = false }: { embedded?: boolean }) {
  const {
    currentStep,
    totalSteps,
    isPlaying,
    speed,
    isFullscreen,
    zoom,
    togglePlay,
    nextStep,
    prevStep,
    goToStep,
    resetPlayback,
    setSpeed,
    toggleFullscreen,
    setZoom,
    pause,
  } = useVizStore();

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.max(160, Math.round(1050 / speed));
    const timer = window.setInterval(() => {
      const state = useVizStore.getState();
      if (state.currentStep >= state.totalSteps - 1) {
        state.pause();
      } else {
        state.nextStep();
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, pause]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        nextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevStep();
      } else if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey) {
        resetPlayback();
      } else if (e.key.toLowerCase() === "f" && !e.metaKey && !e.ctrlKey) {
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, nextStep, prevStep, resetPlayback, toggleFullscreen]);

  return (
    <div
      className={cn(
        "space-y-2.5",
        embedded
          ? "border-t border-[var(--glass-border)] px-5 py-3.5 bg-black/15"
          : "glass-panel rounded-2xl p-3"
      )}
    >
      {/* Timeline Scrubber */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono text-[var(--accent-cyan)] shrink-0 min-w-[74px]">
          Step {currentStep + 1} / {totalSteps}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStep}
          onChange={(e) => goToStep(Number(e.target.value))}
          aria-label="Timeline Scrubber"
          className="w-full accent-sky-400 cursor-pointer h-1.5 rounded-lg bg-white/10"
        />
      </div>

      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resetPlayback}
            title="Restart (R)"
            aria-label="Restart visualization"
            className="p-2 rounded-xl glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep <= 0}
            title="Previous step (Left Arrow)"
            aria-label="Previous step"
            className="p-2 rounded-xl glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            title="Play / Pause (Space)"
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-400/20 border border-sky-400/40 text-[var(--accent-cyan)] hover:bg-sky-400/30 text-xs font-semibold transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" /> Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Play
              </>
            )}
          </button>
          <button
            type="button"
            onClick={nextStep}
            disabled={currentStep >= totalSteps - 1}
            title="Next step (Right Arrow)"
            aria-label="Next step"
            className="p-2 rounded-xl glass-chip text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Speed + Zoom + Focus */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-xl glass-chip"
            aria-label="Playback Speed"
          >
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={cn(
                  "px-2 py-1 rounded-lg text-[11px] font-mono transition-colors",
                  speed === s
                    ? "bg-white/[0.1] text-[var(--text-primary)] font-semibold"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                {s}x
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom(zoom - 0.1)}
              aria-label="Zoom out"
              className="p-1.5 rounded-lg glass-chip text-[var(--text-secondary)]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-[var(--text-muted)] w-9 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom(zoom + 0.1)}
              aria-label="Zoom in"
              className="p-1.5 rounded-lg glass-chip text-[var(--text-secondary)]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toggle Focus Mode (F)"
            aria-label={isFullscreen ? "Exit focus mode" : "Enter focus mode"}
            className="p-2 rounded-xl glass-chip text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
