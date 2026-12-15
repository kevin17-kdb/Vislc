import type { VisualStep, VisualTrace } from "@/lib/viz/types";

export interface HistogramStepState {
  heights: number[];
  stack: number[];
  currentIndex: number;
  poppedBarIdx: number | null;
  candidateRange: [number, number] | null;
  candidateHeight: number;
  candidateArea: number;
  bestRange: [number, number] | null;
  bestArea: number;
  formulaText: string;
}

export interface LruOpStep {
  op: "put" | "get";
  key: number;
  val?: number;
}

export interface LruCacheStepState {
  capacity: number;
  entries: { key: number; val: number }[]; // ordered MRU (index 0) -> LRU (last)
  mapEntries: { key: number; ptrIndex: number }[];
  activeOp: string;
  evictedKey: number | null;
  hitKey: number | null;
  outputValue: number | null;
}

export function generateLargestRectangleTrace(
  rawHeights: number[]
): VisualTrace<HistogramStepState> {
  const heights = (
    rawHeights.length >= 2 ? rawHeights : [2, 1, 5, 6, 2, 3]
  )
    .map((h) => Math.max(0, Math.min(12, h)))
    .slice(0, 12);

  const steps: VisualStep<HistogramStepState>[] = [];
  const stack: number[] = [];
  let bestArea = 0;
  let bestRange: [number, number] | null = null;

  steps.push({
    stepIndex: 0,
    title: "Initialize Increasing Stack of Indices",
    explanation: `Scan bars left-to-right. Keep bar indices in an increasing stack; whenever a shorter bar arrives, popped taller bars can no longer extend rightward!`,
    beginnerText: `Think about stretching a wide rectangle across bars: a bar's rectangle stops as soon as it hits a shorter bar on the left or right. We push bars onto a stack until a shorter bar forces us to measure their max width!`,
    intermediateText: `Maintain monotonic strictly increasing stack of bar indices. Flush all remaining bars at sentinel i = n with height 0.`,
    advancedText: `For popped bar h = heights[idx], right smaller boundary is i and left smaller boundary is stack.top(), uniquely bounding maximal width i - left - 1.`,
    activeCodeLines: [1, 2],
    state: {
      heights,
      stack: [],
      currentIndex: 0,
      poppedBarIdx: null,
      candidateRange: null,
      candidateHeight: 0,
      candidateArea: 0,
      bestRange: null,
      bestArea: 0,
      formulaText: "stack = [] | bestArea = 0",
    },
    highlights: [],
    variables: { i: 0, stack: "[]", bestArea: 0 },
    metrics: { operations: 0 },
  });

  for (let i = 0; i <= heights.length; i++) {
    const cur = i === heights.length ? 0 : heights[i];

    while (stack.length > 0 && cur < heights[stack[stack.length - 1]]) {
      const idx = stack.pop()!;
      const h = heights[idx];
      const leftBound = stack.length === 0 ? 0 : stack[stack.length - 1] + 1;
      const rightBound = i - 1;
      const w = rightBound - leftBound + 1;
      const area = h * w;
      const improved = area > bestArea;
      if (improved) {
        bestArea = area;
        bestRange = [leftBound, rightBound];
      }

      steps.push({
        stepIndex: steps.length,
        title: improved
          ? `Pop bar ${idx} (h=${h}) -> New Max Rectangle ${area}!`
          : `Pop bar ${idx} (h=${h}) -> Area ${w} × ${h} = ${area}`,
        explanation: `Bar ${i < heights.length ? `${i} (h=${cur})` : "end sentinel (0)"} is shorter than popped bar ${idx} (h=${h}). It extends from index ${leftBound} to ${rightBound} (width ${w}) giving ${area}.`,
        beginnerText: `Bar ${idx} (height ${h}) got blocked! Its widest rectangle spans across bars [${leftBound}..${rightBound}] (width ${w}), giving area ${w} × ${h} = ${area}.`,
        intermediateText: `Pop idx=${idx}: h=${h}, left=${leftBound}, right=${rightBound}, area=${area}, best=${bestArea}.`,
        advancedText: `NSL(idx)=${stack.length === 0 ? -1 : stack[stack.length - 1]}, NSR(idx)=${i} => area = ${h} × (${rightBound} - ${leftBound} + 1) = ${area}.`,
        activeCodeLines: [4, 5, 6],
        state: {
          heights,
          stack: [...stack],
          currentIndex: i,
          poppedBarIdx: idx,
          candidateRange: [leftBound, rightBound],
          candidateHeight: h,
          candidateArea: area,
          bestRange: bestRange ? [...bestRange] : null,
          bestArea,
          formulaText: `width ${w} × height ${h} = ${area} (Best: ${bestArea})`,
        },
        highlights: [{ id: `bar-${idx}`, role: improved ? "success" : "mutate" }],
        variables: { i, popped: idx, height: h, width: w, area, bestArea },
        metrics: { operations: steps.length + 1 },
      });
    }

    if (i < heights.length) {
      stack.push(i);
      steps.push({
        stepIndex: steps.length,
        title: `Push bar ${i} (height ${cur})`,
        explanation: `Bar ${i} (height ${cur}) preserves increasing order on stack: [${stack.join(", ")}].`,
        beginnerText: `Place bar ${i} (height ${cur}) on our stack because it's taller than the bar currently below it.`,
        activeCodeLines: [8],
        state: {
          heights,
          stack: [...stack],
          currentIndex: i,
          poppedBarIdx: null,
          candidateRange: null,
          candidateHeight: 0,
          candidateArea: 0,
          bestRange: bestRange ? [...bestRange] : null,
          bestArea,
          formulaText: `pushed idx ${i} -> stack [${stack.join(", ")}]`,
        },
        highlights: [{ id: `bar-${i}`, role: "active" }],
        variables: { i, height: cur, stack: `[${stack.join(", ")}]`, bestArea },
        metrics: { operations: steps.length + 1 },
      });
    }
  }

  return {
    id: "largest-rectangle-histogram",
    label: "Monotonic Increasing Stack O(n)",
    complexity: { time: "O(n)", space: "O(n)" },
    code: [
      "const st = []; let best = 0;",
      "for (let i = 0; i <= heights.length; i++) {",
      "  const cur = i === heights.length ? 0 : heights[i];",
      "  while (st.length && cur < heights[st[st.length - 1]]) {",
      "    const h = heights[st.pop()];",
      "    const w = st.length ? i - st[st.length - 1] - 1 : i;",
      "    best = Math.max(best, h * w);",
      "  }",
      "  st.push(i);",
      "}",
    ],
    steps,
  };
}

export function generateLruCacheTrace(
  capacity: number,
  opsInput?: LruOpStep[]
): VisualTrace<LruCacheStepState> {
  const cap = Math.max(1, Math.min(4, capacity || 2));
  const ops: LruOpStep[] =
    opsInput && opsInput.length > 0
      ? opsInput
      : [
          { op: "put", key: 1, val: 10 },
          { op: "put", key: 2, val: 20 },
          { op: "get", key: 1 },
          { op: "put", key: 3, val: 30 },
          { op: "get", key: 2 },
          { op: "put", key: 4, val: 40 },
          { op: "get", key: 3 },
        ];

  const entries: { key: number; val: number }[] = [];
  const steps: VisualStep<LruCacheStepState>[] = [];

  const buildMap = () => entries.map((e, idx) => ({ key: e.key, ptrIndex: idx }));

  steps.push({
    stepIndex: 0,
    title: `Initialize LRU Cache (Capacity = ${cap})`,
    explanation: `Combine a Hash Map (O(1) key lookup) with a Doubly Linked List ordered from Most Recently Used (front) to Least Recently Used (back).`,
    beginnerText: `Think of a small desk shelf holding at most ${cap} items: the item you touched most recently goes straight to the front, and whenever the desk overflows, the oldest forgotten item falls off the back!`,
    intermediateText: `HashMap stores key -> DLL node pointer; DLL head tracks MRU and tail tracks LRU for O(1) get/put and eviction.`,
    advancedText: `Invariant: size(H) = size(DLL) ≤ ${cap}; evict tail in O(1) strictly before exceeding capacity.`,
    activeCodeLines: [1, 2],
    state: {
      capacity: cap,
      entries: [],
      mapEntries: [],
      activeOp: `LRUCache(cap=${cap})`,
      evictedKey: null,
      hitKey: null,
      outputValue: null,
    },
    highlights: [],
    variables: { capacity: cap, size: 0 },
    metrics: { operations: 0 },
  });

  ops.forEach((stepOp, idx) => {
    if (stepOp.op === "get") {
      const foundIdx = entries.findIndex((e) => e.key === stepOp.key);
      if (foundIdx === -1) {
        steps.push({
          stepIndex: steps.length,
          title: `get(${stepOp.key}) -> Cache Miss (-1)`,
          explanation: `Hash Map has no entry for key ${stepOp.key} (either never inserted or already evicted). Return -1.`,
          beginnerText: `Looked up key ${stepOp.key} in the Hash Map — it isn't on our shelf anymore! Return -1.`,
          activeCodeLines: [4],
          state: {
            capacity: cap,
            entries: entries.map((e) => ({ ...e })),
            mapEntries: buildMap(),
            activeOp: `get(${stepOp.key}) -> -1`,
            evictedKey: null,
            hitKey: null,
            outputValue: -1,
          },
          highlights: [],
          variables: { op: `get(${stepOp.key})`, result: -1 },
          metrics: { operations: idx + 1 },
        });
      } else {
        const [item] = entries.splice(foundIdx, 1);
        entries.unshift(item);
        steps.push({
          stepIndex: steps.length,
          title: `get(${stepOp.key}) -> Hit (${item.val}), Move to Front`,
          explanation: `Found key ${stepOp.key} (${item.val}) in O(1). Move it directly to the front (MRU) so it stays protected from eviction.`,
          beginnerText: `Cache Hit! Found ${stepOp.key} = ${item.val}, and we immediately move it to the very front of the shelf since it's now the most recently used.`,
          activeCodeLines: [4, 5, 6],
          state: {
            capacity: cap,
            entries: entries.map((e) => ({ ...e })),
            mapEntries: buildMap(),
            activeOp: `get(${stepOp.key}) -> ${item.val} (moved to MRU)`,
            evictedKey: null,
            hitKey: item.key,
            outputValue: item.val,
          },
          highlights: [{ id: `lru-${item.key}`, role: "success" }],
          variables: { op: `get(${stepOp.key})`, returned: item.val, mruKey: item.key },
          metrics: { operations: idx + 1 },
        });
      }
    } else {
      const val = stepOp.val ?? stepOp.key * 10;
      const existingIdx = entries.findIndex((e) => e.key === stepOp.key);
      let evictedKey: number | null = null;
      if (existingIdx !== -1) {
        entries.splice(existingIdx, 1);
        entries.unshift({ key: stepOp.key, val });
      } else {
        entries.unshift({ key: stepOp.key, val });
        if (entries.length > cap) {
          evictedKey = entries.pop()!.key;
        }
      }

      steps.push({
        stepIndex: steps.length,
        title:
          evictedKey !== null
            ? `put(${stepOp.key}, ${val}) -> Evict Oldest Key ${evictedKey}`
            : `put(${stepOp.key}, ${val}) -> Insert at MRU Front`,
        explanation:
          evictedKey !== null
            ? `Inserted (${stepOp.key}: ${val}) at MRU front. Cache exceeded capacity ${cap}, so Least Recently Used key ${evictedKey} was evicted from tail and Hash Map!`
            : `Inserted (${stepOp.key}: ${val}) at MRU front and saved pointer in Hash Map.`,
        beginnerText:
          evictedKey !== null
            ? `Added (${stepOp.key}: ${val}) at the front, pushing the shelf past ${cap} items — so key ${evictedKey} at the dusty back end gets kicked out!`
            : `Placed (${stepOp.key}: ${val}) at the front of our shelf and bookmarked it in the Hash Map.`,
        activeCodeLines: [8, 9, 10],
        state: {
          capacity: cap,
          entries: entries.map((e) => ({ ...e })),
          mapEntries: buildMap(),
          activeOp: `put(${stepOp.key}, ${val})`,
          evictedKey,
          hitKey: stepOp.key,
          outputValue: null,
        },
        highlights: [{ id: `lru-${stepOp.key}`, role: "mutate" }],
        variables: {
          op: `put(${stepOp.key}, ${val})`,
          size: `${entries.length}/${cap}`,
          evicted: evictedKey ?? "none",
        },
        metrics: { operations: idx + 1 },
      });
    }
  });

  return {
    id: "lru-cache-sim",
    label: "Hash Map + Doubly Linked List O(1)",
    complexity: { time: "O(1) per op", space: "O(capacity)" },
    code: [
      "class LRUCache {",
      "  // map: key -> DLL Node; DLL: MRU head <-> LRU tail",
      "  get(key) {",
      "    if (!map.has(key)) return -1;",
      "    moveToFront(map.get(key));",
      "    return map.get(key).val;",
      "  }",
      "  put(key, val) {",
      "    upsertFront(key, val);",
      "    if (map.size > capacity) evictTail();",
      "  }",
      "}",
    ],
    steps,
  };
}
