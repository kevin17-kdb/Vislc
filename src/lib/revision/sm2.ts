export interface Sm2CardState {
  id: string;
  title: string;
  kind: "problem" | "pattern";
  slug: string;
  patternSlug: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: number;
  lastReviewedAt?: number;
  lapses: number;
}

export type Sm2Quality = 1 | 3 | 4 | 5;

const DAY_MS = 24 * 60 * 60 * 1000;

export function reviewSm2Card(
  card: Sm2CardState,
  quality: Sm2Quality,
  nowMs = Date.now()
): Sm2CardState {
  let { repetitions, intervalDays, easeFactor, lapses } = card;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  const nextEf =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Number(Math.max(1.3, nextEf).toFixed(2));

  return {
    ...card,
    repetitions,
    intervalDays,
    easeFactor,
    lapses,
    lastReviewedAt: nowMs,
    dueAt: nowMs + intervalDays * DAY_MS,
  };
}

export function createInitialSm2Card(
  id: string,
  title: string,
  kind: "problem" | "pattern",
  slug: string,
  patternSlug: string,
  nowMs = Date.now()
): Sm2CardState {
  return {
    id,
    title,
    kind,
    slug,
    patternSlug,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    dueAt: nowMs,
    lapses: 0,
  };
}
