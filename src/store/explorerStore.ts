import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LeetCodeProblem } from "@/lib/leetcode/types";

export type ProblemProgressStatus = "todo" | "solved" | "revisit";

interface ExplorerStoreState {
  statusBySlug: Record<string, ProblemProgressStatus>;
  notesBySlug: Record<string, string>;
  bookmarks: Record<string, boolean>;
  importedProblems: LeetCodeProblem[];

  setProblemStatus: (slug: string, status: ProblemProgressStatus) => void;
  setProblemNote: (slug: string, note: string) => void;
  toggleBookmark: (slug: string) => void;
  addImportedProblems: (items: LeetCodeProblem[]) => void;
  clearImportedProblems: () => void;
}

export const useExplorerStore = create<ExplorerStoreState>()(
  persist(
    (set) => ({
      statusBySlug: {},
      notesBySlug: {},
      bookmarks: {},
      importedProblems: [],

      setProblemStatus: (slug, status) =>
        set((state) => ({
          statusBySlug: { ...state.statusBySlug, [slug]: status },
        })),

      setProblemNote: (slug, note) =>
        set((state) => ({
          notesBySlug: { ...state.notesBySlug, [slug]: note },
        })),

      toggleBookmark: (slug) =>
        set((state) => ({
          bookmarks: {
            ...state.bookmarks,
            [slug]: !state.bookmarks[slug],
          },
        })),

      addImportedProblems: (items) =>
        set((state) => {
          const map = new Map(state.importedProblems.map((p) => [p.slug, p]));
          items.forEach((p) => map.set(p.slug, p));
          return {
            importedProblems: Array.from(map.values()).sort((a, b) => a.id - b.id),
          };
        }),

      clearImportedProblems: () => set({ importedProblems: [] }),
    }),
    {
      name: "vislc-explorer-progress",
    }
  )
);
