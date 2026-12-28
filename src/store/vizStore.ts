import { create } from "zustand";
import { clamp } from "@/lib/utils";
import type { LearningMode, WorkspaceMode } from "@/lib/viz/types";

export type AppTheme =
  | "meadow"
  | "lagoon"
  | "dune"
  | "alpine"
  | "dark-glass"
  | "light-glass"
  | "midnight-glass"
  | "twilight-glass"
  | "forest-glass"
  | "sunset-glass"
  | "paper-glass"
  | "amoled-glass";

export interface RecentLesson {
  slug: string;
  title: string;
  href: string;
  subtitle?: string;
  stepIndex: number;
  timestamp: number;
}

export interface VizStoreState {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  learningMode: LearningMode;
  workspaceMode: WorkspaceMode;
  showComparison: boolean;
  isFullscreen: boolean;
  zoom: number;
  theme: AppTheme;
  sidebarCollapsed: boolean;
  commandOpen: boolean;
  predictionSelections: Record<number, number>;
  recentLesson: RecentLesson | null;

  setTotalSteps: (total: number, resetStep?: boolean) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  resetPlayback: () => void;
  setSpeed: (speed: number) => void;
  setLearningMode: (mode: LearningMode) => void;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  toggleComparison: () => void;
  setShowComparison: (value: boolean) => void;
  toggleFullscreen: () => void;
  setZoom: (zoom: number) => void;
  setTheme: (theme: AppTheme) => void;
  toggleSidebar: () => void;
  setCommandOpen: (open: boolean) => void;
  selectPrediction: (stepIndex: number, optionIndex: number) => void;
  recordRecentLesson: (lesson: Omit<RecentLesson, "timestamp">) => void;
}

export const useVizStore = create<VizStoreState>((set, get) => ({
  currentStep: 0,
  totalSteps: 1,
  isPlaying: false,
  speed: 1,
  learningMode: "beginner",
  workspaceMode: "understand",
  showComparison: false,
  isFullscreen: false,
  zoom: 1,
  theme: "dark-glass",
  sidebarCollapsed: false,
  commandOpen: false,
  predictionSelections: {},
  recentLesson: null,

  setTotalSteps: (total, resetStep = true) =>
    set((state) => ({
      totalSteps: Math.max(1, total),
      currentStep: resetStep ? 0 : clamp(state.currentStep, 0, Math.max(0, total - 1)),
      isPlaying: resetStep ? false : state.isPlaying,
      predictionSelections: resetStep ? {} : state.predictionSelections,
    })),

  play: () => {
    const { currentStep, totalSteps } = get();
    if (currentStep >= totalSteps - 1) {
      set({ currentStep: 0, isPlaying: true });
    } else {
      set({ isPlaying: true });
    }
  },

  pause: () => set({ isPlaying: false }),

  togglePlay: () => {
    const { isPlaying, play, pause } = get();
    if (isPlaying) pause();
    else play();
  },

  nextStep: () =>
    set((state) => {
      const next = Math.min(state.totalSteps - 1, state.currentStep + 1);
      return {
        currentStep: next,
        isPlaying: next >= state.totalSteps - 1 ? false : state.isPlaying,
      };
    }),

  prevStep: () =>
    set((state) => ({
      currentStep: Math.max(0, state.currentStep - 1),
      isPlaying: false,
    })),

  goToStep: (step) =>
    set((state) => ({
      currentStep: clamp(step, 0, Math.max(0, state.totalSteps - 1)),
      isPlaying: false,
    })),

  resetPlayback: () =>
    set({
      currentStep: 0,
      isPlaying: false,
      predictionSelections: {},
    }),

  setSpeed: (speed) => set({ speed: clamp(speed, 0.25, 4) }),

  setLearningMode: (learningMode) => set({ learningMode }),

  setWorkspaceMode: (workspaceMode) =>
    set({
      workspaceMode,
      showComparison: workspaceMode === "compare",
      isFullscreen: workspaceMode === "focus",
      learningMode:
        workspaceMode === "practice"
          ? "prediction"
          : get().learningMode === "prediction"
            ? "beginner"
            : get().learningMode,
    }),

  toggleComparison: () =>
    set((state) => ({ showComparison: !state.showComparison })),

  setShowComparison: (showComparison) => set({ showComparison }),

  toggleFullscreen: () =>
    set((state) => ({
      isFullscreen: !state.isFullscreen,
      workspaceMode: !state.isFullscreen
        ? "focus"
        : state.workspaceMode === "focus"
          ? "understand"
          : state.workspaceMode,
    })),

  setZoom: (zoom) => set({ zoom: clamp(zoom, 0.6, 1.6) }),

  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("vislc-theme", theme);
      } catch {
        // Ignore storage error
      }
    }
  },

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  setCommandOpen: (commandOpen) => set({ commandOpen }),

  selectPrediction: (stepIndex, optionIndex) =>
    set((state) => ({
      predictionSelections: {
        ...state.predictionSelections,
        [stepIndex]: optionIndex,
      },
    })),

  recordRecentLesson: (lesson) => {
    const entry: RecentLesson = { ...lesson, timestamp: Date.now() };
    set({ recentLesson: entry });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("vislc-recent-lesson", JSON.stringify(entry));
      } catch {
        // Ignore storage quota errors
      }
    }
  },
}));
