import type { VisualStep, VisualTrace } from "@/lib/viz/types";

export interface StockChartStepState {
  kind: "stock";
  prices: number[];
  minBuyIndex: number;
  currentIndex: number;
  bestBuyIndex: number;
  bestSellIndex: number;
  bestProfit: number;
  currentProfit: number;
}

export interface IntervalItem {
  id: string;
  start: number;
  end: number;
}

export interface IntervalTimelineStepState {
  kind: "intervals";
  source: IntervalItem[];
  merged: IntervalItem[];
  activeIdx: number | null;
  overlapRange: [number, number] | null;
  minBound: number;
  maxBound: number;
}

export function generateStockProfitTrace(
  rawPrices: number[]
): VisualTrace<StockChartStepState> {
  const prices = (
    rawPrices.length >= 2 ? rawPrices : [7, 1, 5, 3, 6, 4]
  ).slice(0, 14);
  const steps: VisualStep<StockChartStepState>[] = [];

  let minBuyIndex = 0;
  let bestBuyIndex = 0;
  let bestSellIndex = 0;
  let bestProfit = 0;

  steps.push({
    stepIndex: 0,
    title: `Day 0: Start buying price at $${prices[0]}`,
    explanation: `We must buy BEFORE selling. Start tracking the lowest buying price seen so far ($${prices[0]} on day 0).`,
    beginnerText: `Imagine walking forward day-by-day on the stock graph. You can only sell AFTER a day you already bought! Today starts at $${prices[0]}.`,
    intermediateText: `Initialize minPrice = prices[0] = ${prices[0]}, maxProfit = 0.`,
    advancedText: `Single-pass prefix minimum invariant: after day i, bestBuy tracks argmin_{k <= i} prices[k].`,
    activeCodeLines: [1],
    state: {
      kind: "stock",
      prices,
      minBuyIndex: 0,
      currentIndex: 0,
      bestBuyIndex: 0,
      bestSellIndex: 0,
      bestProfit: 0,
      currentProfit: 0,
    },
    highlights: [{ id: "day-0", role: "active", label: "Buy" }],
    variables: { day: 0, price: prices[0], minBuy: prices[0], bestProfit: 0 },
    metrics: { operations: 0 },
  });

  for (let i = 1; i < prices.length; i++) {
    const p = prices[i];
    const minPrice = prices[minBuyIndex];

    if (p < minPrice) {
      minBuyIndex = i;
      steps.push({
        stepIndex: steps.length,
        title: `Day ${i}: Found cheaper buy price ($${p})`,
        explanation: `$${p} is cheaper than our old lowest price ($${minPrice}). Move our Buy pin to Day ${i}!`,
        beginnerText: `Wait — $${p} is cheaper than any price we've seen before! Move our Buy pin down to Day ${i} ($${p}) so any future sale earns more.`,
        intermediateText: `prices[${i}] = ${p} < minPrice (${minPrice}): update minPrice = ${p}.`,
        advancedText: `Lower prefix minimum discovered at i=${i}; previous buy points are dominated for all j > ${i}.`,
        activeCodeLines: [3],
        state: {
          kind: "stock",
          prices,
          minBuyIndex,
          currentIndex: i,
          bestBuyIndex,
          bestSellIndex,
          bestProfit,
          currentProfit: 0,
        },
        highlights: [{ id: `day-${i}`, role: "mutate", label: "New Min Buy" }],
        variables: { day: i, price: p, minBuy: prices[minBuyIndex], bestProfit },
        metrics: { operations: i },
      });
    } else {
      const profit = p - minPrice;
      const improved = profit > bestProfit;
      if (improved) {
        bestProfit = profit;
        bestBuyIndex = minBuyIndex;
        bestSellIndex = i;
      }
      steps.push({
        stepIndex: steps.length,
        title: improved
          ? `Day ${i}: New Best Profit +$${profit}!`
          : `Day ${i}: Sell for +$${profit} (Best stays $${bestProfit})`,
        explanation: `Selling on Day ${i} ($${p}) after buying on Day ${minBuyIndex} ($${minPrice}) earns $${p} - $${minPrice} = +$${profit}.`,
        beginnerText: improved
          ? `If we bought at the green valley ($${minPrice} on Day ${minBuyIndex}) and sold today ($${p}), we make $${p} − $${minPrice} = +$${profit} — our highest profit so far!`
          : `Selling today ($${p}) after buying at $${minPrice} would make +$${profit}, which is less than our saved best profit (+$${bestProfit}).`,
        intermediateText: `profit = ${p} - ${minPrice} = ${profit}; maxProfit = Math.max(${bestProfit}, ${profit}).`,
        advancedText: `Evaluate candidate pair (${minBuyIndex}, ${i}) -> profit ${profit} in O(1).`,
        activeCodeLines: [4],
        state: {
          kind: "stock",
          prices,
          minBuyIndex,
          currentIndex: i,
          bestBuyIndex,
          bestSellIndex,
          bestProfit,
          currentProfit: profit,
        },
        highlights: [
          { id: `day-${minBuyIndex}`, role: "active", label: "Buy" },
          { id: `day-${i}`, role: improved ? "success" : "compare", label: "Sell" },
        ],
        variables: { day: i, price: p, minBuy: minPrice, profit, bestProfit },
        metrics: { operations: i },
      });
    }
  }

  return {
    id: "best-time-stock",
    label: "Min-So-Far Profit Tracking O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let minBuy = prices[0], bestProfit = 0;",
      "for (let i = 1; i < prices.length; i++) {",
      "  if (prices[i] < minBuy) minBuy = prices[i];",
      "  else bestProfit = Math.max(bestProfit, prices[i] - minBuy);",
      "}",
    ],
    steps,
  };
}

export function generateMergeIntervalsTimelineTrace(
  rawInput: string
): VisualTrace<IntervalTimelineStepState> {
  const matches = Array.from(rawInput.matchAll(/(\d+)\s*[-,]\s*(\d+)/g));
  const parsed: IntervalItem[] =
    matches.length >= 2
      ? matches.slice(0, 8).map((m, idx) => {
          const a = Number(m[1]);
          const b = Number(m[2]);
          return {
            id: `iv-${idx}`,
            start: Math.min(a, b),
            end: Math.max(a, b),
          };
        })
      : [
          { id: "iv-0", start: 8, end: 10 },
          { id: "iv-1", start: 1, end: 3 },
          { id: "iv-2", start: 2, end: 6 },
          { id: "iv-3", start: 15, end: 18 },
        ];

  const sorted = [...parsed].sort((a, b) => a.start - b.start || a.end - b.end);
  const allNums = sorted.flatMap((x) => [x.start, x.end]);
  const minBound = Math.min(0, ...allNums);
  const maxBound = Math.max(10, ...allNums);
  const steps: VisualStep<IntervalTimelineStepState>[] = [];

  steps.push({
    stepIndex: 0,
    title: "Sort Intervals by Start Time",
    explanation: `Sort bars from earliest start to latest start so overlapping intervals always sit right next to each other.`,
    beginnerText: `First we line up all intervals from left to right by their starting number. Once sorted, any overlapping intervals must be neighbors!`,
    intermediateText: `Sort by interval[0] ascending in O(n log n) time.`,
    advancedText: `Order invariant: s_0 ≤ s_1 ≤ ... ≤ s_{n-1} collapses transitive overlap checks into sequential adjacent merges.`,
    activeCodeLines: [1],
    state: {
      kind: "intervals",
      source: sorted,
      merged: [{ ...sorted[0], id: "m-0" }],
      activeIdx: 0,
      overlapRange: null,
      minBound,
      maxBound,
    },
    highlights: [{ id: sorted[0].id, role: "active" }],
    variables: { sortedCount: sorted.length },
    metrics: { operations: 1 },
  });

  const merged: IntervalItem[] = [{ ...sorted[0], id: "m-0" }];

  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i];
    const last = merged[merged.length - 1];
    const overlaps = cur.start <= last.end;

    if (overlaps) {
      const ovStart = cur.start;
      const ovEnd = Math.min(last.end, cur.end);
      last.end = Math.max(last.end, cur.end);
      steps.push({
        stepIndex: steps.length,
        title: `Overlap [${ovStart}..${ovEnd}] -> Merge into [${last.start}, ${last.end}]`,
        explanation: `Because ${cur.start} ≤ ${ovEnd === last.end ? cur.end : last.end}, [${cur.start}, ${cur.end}] overlaps our open bar and stretches it to [${last.start}, ${last.end}].`,
        beginnerText: `[${cur.start}, ${cur.end}] overlaps with our current bar because ${cur.start} starts before the previous bar ends! We fuse them into one continuous bar [${last.start}, ${last.end}].`,
        intermediateText: `Overlap confirmed (${cur.start} ≤ previousEnd): extend merged tail end to Math.max(last.end, ${cur.end}) = ${last.end}.`,
        advancedText: `Union of overlapping intervals [${last.start}, prevEnd] ∪ [${cur.start}, ${cur.end}] = [${last.start}, ${last.end}].`,
        activeCodeLines: [4, 5],
        state: {
          kind: "intervals",
          source: sorted,
          merged: merged.map((m) => ({ ...m })),
          activeIdx: i,
          overlapRange: [ovStart, Math.max(ovStart, ovEnd)],
          minBound,
          maxBound,
        },
        highlights: [{ id: cur.id, role: "mutate" }],
        variables: { checking: `[${cur.start}, ${cur.end}]`, mergedTail: `[${last.start}, ${last.end}]` },
        metrics: { operations: i + 1 },
      });
    } else {
      merged.push({ ...cur, id: `m-${merged.length}` });
      steps.push({
        stepIndex: steps.length,
        title: `Gap Found -> Start New Bar [${cur.start}, ${cur.end}]`,
        explanation: `${cur.start} > ${last.end}, so there is empty space between them. Keep [${last.start}, ${last.end}] separate and start [${cur.start}, ${cur.end}].`,
        beginnerText: `Look at the gap! [${cur.start}, ${cur.end}] starts after ${last.end}, so these timelines never touch. Start a fresh merged bar.`,
        intermediateText: `${cur.start} > ${last.end}: disjoint interval appended cleanly.`,
        advancedText: `Disjointness preserved: previous merged intervals remain unreachable by any suffix interval with start ≥ ${cur.start}.`,
        activeCodeLines: [6],
        state: {
          kind: "intervals",
          source: sorted,
          merged: merged.map((m) => ({ ...m })),
          activeIdx: i,
          overlapRange: null,
          minBound,
          maxBound,
        },
        highlights: [{ id: cur.id, role: "success" }],
        variables: { checking: `[${cur.start}, ${cur.end}]`, mergedCount: merged.length },
        metrics: { operations: i + 1 },
      });
    }
  }

  return {
    id: "merge-intervals-timeline",
    label: "Sort & Sweep Timeline Merge O(n log n)",
    complexity: { time: "O(n log n)", space: "O(n)" },
    code: [
      "intervals.sort((a, b) => a[0] - b[0]);",
      "const merged = [intervals[0]];",
      "for (const [s, e] of intervals.slice(1)) {",
      "  const last = merged[merged.length - 1];",
      "  if (s <= last[1]) last[1] = Math.max(last[1], e);",
      "  else merged.push([s, e]);",
      "}",
    ],
    steps,
  };
}
