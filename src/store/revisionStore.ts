import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LEETCODE_PROBLEMS } from "@/lib/leetcode/problems";
import {
  createInitialSm2Card,
  reviewSm2Card,
  type Sm2CardState,
  type Sm2Quality,
} from "@/lib/revision/sm2";

export type StudyMinutes = 15 | 30 | 45 | 60 | 120;

interface RevisionStoreState {
  cards: Record<string, Sm2CardState>;
  dailyGoalMinutes: StudyMinutes;
  reviewsCompletedToday: number;
  streakDays: number;
  clockMs: number;

  ensureSeededCards: () => void;
  rateCard: (cardId: string, quality: Sm2Quality) => void;
  setDailyGoalMinutes: (mins: StudyMinutes) => void;
  resetDeck: () => void;
}

function buildStarterDeck(nowMs = Date.now()): Record<string, Sm2CardState> {
  const deck: Record<string, Sm2CardState> = {};
  LEETCODE_PROBLEMS.slice(0, 15).forEach((p, idx) => {
    deck[p.slug] = createInitialSm2Card(
      p.slug,
      `#${p.id}. ${p.title}`,
      "problem",
      p.slug,
      p.patternSlug,
      nowMs - (15 - idx) * 60_000
    );
  });
  return deck;
}

export const useRevisionStore = create<RevisionStoreState>()(
  persist(
    (set, get) => ({
      cards: buildStarterDeck(),
      dailyGoalMinutes: 30,
      reviewsCompletedToday: 0,
      streakDays: 1,
      clockMs: Date.now(),

      ensureSeededCards: () => {
        const current = get().cards;
        if (Object.keys(current).length === 0) {
          set({ cards: buildStarterDeck(), clockMs: Date.now() });
        }
      },

      rateCard: (cardId, quality) =>
        set((state) => {
          const existing = state.cards[cardId];
          if (!existing) return state;
          const now = Date.now();
          return {
            cards: {
              ...state.cards,
              [cardId]: reviewSm2Card(existing, quality, now),
            },
            reviewsCompletedToday: state.reviewsCompletedToday + 1,
            clockMs: now,
          };
        }),

      setDailyGoalMinutes: (dailyGoalMinutes) => set({ dailyGoalMinutes }),

      resetDeck: () => {
        const now = Date.now();
        set({
          cards: buildStarterDeck(now),
          reviewsCompletedToday: 0,
          clockMs: now,
        });
      },
    }),
    {
      name: "vislc-sm2-revision",
    }
  )
);
