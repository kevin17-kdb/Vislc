import type { VisualStep, VisualTrace } from "@/lib/viz/types";

export type TwoSumPhase =
  | "manual-try"
  | "lift-and-calc"
  | "lookup-miss"
  | "insert-map"
  | "lookup-hit"
  | "connect-pair"
  | "extract-result"
  | "no-match";

export interface TwoSumMapEntry {
  value: number;
  index: number;
}

export interface TwoSumStepState {
  phase: TwoSumPhase;
  nums: number[];
  target: number;
  activeIndex: number | null;
  needValue: number | null;
  equationText: string | null;
  searchingMap: boolean;
  insertingEntry: TwoSumMapEntry | null;
  matchedMapKey: number | null;
  pairIndices: [number, number] | null;
  hashMap: TwoSumMapEntry[];
  outputIndices: number[] | null;
}

export const TWO_SUM_PRESETS: {
  label: string;
  nums: number[];
  target: number;
  note: string;
}[] = [
  { label: "Classic [2, 7, 11, 15] -> 9", nums: [2, 7, 11, 15], target: 9, note: "Standard pair" },
  { label: "Unsorted [3, 2, 4] -> 6", nums: [3, 2, 4], target: 6, note: "Skip self-pairing 3" },
  { label: "Duplicates [3, 3] -> 6", nums: [3, 3], target: 6, note: "Lookup before insert saves [0,1]" },
  { label: "Negatives [-3, 4, 3, 90] -> 0", nums: [-3, 4, 3, 90], target: 0, note: "Zero sum with negative" },
  { label: "No Match [1, 5, 8, 12] -> 25", nums: [1, 5, 8, 12], target: 25, note: "Extended: empty result" },
];

export function generateTwoSumReferenceTrace(
  rawNums: number[],
  target: number
): VisualTrace<TwoSumStepState> {
  const nums = (rawNums.length >= 2 ? rawNums : [2, 7, 11, 15]).slice(0, 10);
  const steps: VisualStep<TwoSumStepState>[] = [];
  const mapEntries: TwoSumMapEntry[] = [];
  const mapLookup = new Map<number, number>();
  let ops = 0;

  const snapshotMap = () => mapEntries.map((e) => ({ ...e }));

  // Step 0: Understand the problem + interactive manual try
  steps.push({
    stepIndex: 0,
    title: "Understand the goal",
    explanation: `We need two different numbers from the list that add up to ${target}. Tap any two glass blocks below to test a pair yourself before stepping through the fast method.`,
    beginnerText: `We want to find two different positions whose numbers add up to ${target}. Notice our memory notebook (Hash Map) starts empty.`,
    intermediateText: `Naive brute force checks every pair (i, j). Instead of re-scanning earlier elements, we keep a Hash Map mapping each visited value to its index.`,
    advancedText: `Goal: find distinct indices i ≠ j with nums[i] + nums[j] = ${target}. Initialize empty hash table H : value → index for O(1) expected complement lookup.`,
    activeCodeLines: [1, 2],
    state: {
      phase: "manual-try",
      nums,
      target,
      activeIndex: null,
      needValue: null,
      equationText: null,
      searchingMap: false,
      insertingEntry: null,
      matchedMapKey: null,
      pairIndices: null,
      hashMap: [],
      outputIndices: null,
    },
    highlights: [],
    variables: { target, stored: 0 },
    metrics: { operations: 0, comparisons: 0 },
  });

  for (let i = 0; i < nums.length; i++) {
    const val = nums[i];
    const need = target - val;
    ops++;

    // Lift element + compute missing complement
    steps.push({
      stepIndex: steps.length,
      title: `Pick ${val} at index ${i}`,
      explanation: `If we already have ${val}, what partner number do we need to reach ${target}? Since ${target} - ${val} = ${need}, we need to find a ${need}.`,
      beginnerText: `Let's look at ${val} (at position ${i}). To make ${target}, we calculate ${target} − ${val} = ${need}. So we are looking for ${need}.`,
      intermediateText: `Inspect nums[${i}] = ${val}. Compute needed complement: target - nums[${i}] = ${need}.`,
      advancedText: `Iteration i=${i}: lift x = ${val}. Required complement c = ${target} - (${val}) = ${need}.`,
      calculation: `${target} - ${val} = ${need}`,
      activeCodeLines: [3, 4],
      state: {
        phase: "lift-and-calc",
        nums,
        target,
        activeIndex: i,
        needValue: need,
        equationText: `${target} - ${val} = ${need}`,
        searchingMap: false,
        insertingEntry: null,
        matchedMapKey: null,
        pairIndices: null,
        hashMap: snapshotMap(),
        outputIndices: null,
      },
      highlights: [{ id: `el-${i}`, role: "active", label: `i=${i}` }],
      variables: { i, "nums[i]": val, need, ops },
      metrics: { operations: ops, comparisons: ops },
      predictionPrompt:
        i === 0
          ? {
              question: `Right now we hold ${val} and need ${need}. Is ${need} already stored in our Hash Map?`,
              options: [
                `No — the Hash Map is still empty, so we store ${val} -> index 0 next`,
                `Yes — return [${i}] immediately`,
                `Compare ${val} against every number on the right`,
              ],
              correctIndex: 0,
              feedback: `Correct! Because lookup happens before storing ${val}, we check the empty map first and don't accidentally match ${val} with itself.`,
            }
          : mapLookup.has(need)
            ? {
                question: `We hold ${val} and need ${need}. What happens when we check the Hash Map now?`,
                options: [
                  `Hit! ${need} was already saved at index ${mapLookup.get(need)}, so we found [${mapLookup.get(need)}, ${i}]`,
                  `Miss — insert ${val} and keep moving`,
                ],
                correctIndex: 0,
                feedback: `Yes! ${need} is waiting in the Hash Map at index ${mapLookup.get(need)}, giving us ${need} + ${val} = ${target} in a single lookup.`,
              }
            : undefined,
    });

    if (mapLookup.has(need)) {
      const prevIdx = mapLookup.get(need)!;

      // Search & Hit inside Hash Map
      steps.push({
        stepIndex: steps.length,
        title: `Found ${need} in Hash Map`,
        explanation: `We check our memory notebook for ${need} — it is already there! We saved ${need} at index ${prevIdx} earlier.`,
        beginnerText: `We ask our Hash Map: "Have we seen ${need} before?" Yes! It remembers ${need} waiting at position ${prevIdx}.`,
        intermediateText: `Hash lookup seen.has(${need}) succeeds immediately in O(1) average time, returning stored index ${prevIdx}.`,
        advancedText: `Map probe H.find(${need}) hits entry (${need} → ${prevIdx}), satisfying i ≠ ${prevIdx} strictly because lookup precedes insertion.`,
        calculation: `seen[${need}] = index ${prevIdx}`,
        activeCodeLines: [5],
        state: {
          phase: "lookup-hit",
          nums,
          target,
          activeIndex: i,
          needValue: need,
          equationText: `${need} found at index ${prevIdx}`,
          searchingMap: true,
          insertingEntry: null,
          matchedMapKey: need,
          pairIndices: null,
          hashMap: snapshotMap(),
          outputIndices: null,
        },
        highlights: [
          { id: `el-${prevIdx}`, role: "compare", label: `j=${prevIdx}` },
          { id: `el-${i}`, role: "active", label: `i=${i}` },
        ],
        variables: { i, "nums[i]": val, need, foundIndex: prevIdx },
        metrics: { operations: ops, comparisons: ops },
      });

      // Connect matching pair visually
      steps.push({
        stepIndex: steps.length,
        title: `Connect ${nums[prevIdx]} + ${val} = ${target}`,
        explanation: `Our stored ${nums[prevIdx]} (at index ${prevIdx}) and current ${val} (at index ${i}) add up to ${target}.`,
        beginnerText: `Look at how the stored ${nums[prevIdx]} (index ${prevIdx}) connects back to our current ${val} (index ${i}). Together, ${nums[prevIdx]} + ${val} = ${target}!`,
        intermediateText: `Pair verified: nums[${prevIdx}] + nums[${i}] = ${nums[prevIdx]} + ${val} = ${target}.`,
        advancedText: `Invariant confirmed: nums[${prevIdx}] + nums[${i}] = ${target} with ${prevIdx} < ${i}.`,
        calculation: `${nums[prevIdx]} + ${val} = ${target}`,
        activeCodeLines: [5],
        state: {
          phase: "connect-pair",
          nums,
          target,
          activeIndex: i,
          needValue: need,
          equationText: `${nums[prevIdx]} + ${val} = ${target}`,
          searchingMap: false,
          insertingEntry: null,
          matchedMapKey: need,
          pairIndices: [prevIdx, i],
          hashMap: snapshotMap(),
          outputIndices: null,
        },
        highlights: [
          { id: `el-${prevIdx}`, role: "success", label: `index ${prevIdx}` },
          { id: `el-${i}`, role: "success", label: `index ${i}` },
        ],
        variables: { leftIndex: prevIdx, rightIndex: i, sum: target },
        metrics: { operations: ops, comparisons: ops },
      });

      // Extract indices to Output = [prevIdx, i]
      steps.push({
        stepIndex: steps.length,
        title: `Output [${prevIdx}, ${i}]`,
        explanation: `We extract the positions [${prevIdx}, ${i}] instead of the numbers themselves, because the problem asks where the two numbers live.`,
        beginnerText: `Done! We return the position numbers [${prevIdx}, ${i}] — the addresses of ${nums[prevIdx]} and ${val}.`,
        intermediateText: `Return [${prevIdx}, ${i}] in O(n) total time and O(n) auxiliary Hash Map space.`,
        advancedText: `Result extracted: [${prevIdx}, ${i}]. Total comparisons: ${ops}, avoiding quadratic nested scans.`,
        calculation: `Output = [${prevIdx}, ${i}]`,
        activeCodeLines: [5],
        state: {
          phase: "extract-result",
          nums,
          target,
          activeIndex: i,
          needValue: null,
          equationText: `${nums[prevIdx]} + ${val} = ${target}`,
          searchingMap: false,
          insertingEntry: null,
          matchedMapKey: need,
          pairIndices: [prevIdx, i],
          hashMap: snapshotMap(),
          outputIndices: [prevIdx, i],
        },
        highlights: [
          { id: `el-${prevIdx}`, role: "success", label: `${prevIdx}` },
          { id: `el-${i}`, role: "success", label: `${i}` },
        ],
        variables: { output: `[${prevIdx}, ${i}]`, totalOps: ops },
        metrics: { operations: ops, comparisons: ops },
      });

      return {
        id: "two-sum-reference",
        label: "One-Pass Hash Map O(n)",
        complexity: { time: "O(n)", space: "O(n)" },
        code: [
          "function twoSum(nums, target) {",
          "  const seen = new Map(); // value -> index",
          "  for (let i = 0; i < nums.length; i++) {",
          "    const need = target - nums[i];",
          "    if (seen.has(need)) return [seen.get(need), i];",
          "    seen.set(nums[i], i);",
          "  }",
          "  return [];",
          "}",
        ],
        steps,
      };
    }

    // Lookup miss in Hash Map
    steps.push({
      stepIndex: steps.length,
      title: `Search Hash Map for ${need}: not found`,
      explanation:
        mapEntries.length === 0
          ? `We look inside the Hash Map for ${need}, but the map is completely empty so far.`
          : `We search the Hash Map for ${need}, and none of our stored entries match ${need} yet.`,
      beginnerText:
        mapEntries.length === 0
          ? `Is ${need} inside our memory notebook yet? No — it's empty! We haven't walked past a ${need}.`
          : `We scan our memory notebook for ${need}, but only see ${mapEntries.map((e) => e.value).join(", ")}. Not a match yet.`,
      intermediateText: `seen.has(${need}) evaluates to false. Notice checking before inserting keeps duplicates like [3, 3] working safely.`,
      advancedText: `Probe H.has(${need}) misses (${mapEntries.length} keys currently indexed).`,
      calculation: `Need ${need} -> Miss`,
      activeCodeLines: [5],
      state: {
        phase: "lookup-miss",
        nums,
        target,
        activeIndex: i,
        needValue: need,
        equationText: `${target} - ${val} = ${need}`,
        searchingMap: true,
        insertingEntry: null,
        matchedMapKey: null,
        pairIndices: null,
        hashMap: snapshotMap(),
        outputIndices: null,
      },
      highlights: [{ id: `el-${i}`, role: "active", label: `i=${i}` }],
      variables: { i, "nums[i]": val, need, found: false },
      metrics: { operations: ops, comparisons: ops },
    });

    // Remember current value -> index inside Hash Map
    mapEntries.push({ value: val, index: i });
    mapLookup.set(val, i);

    steps.push({
      stepIndex: steps.length,
      title: `Remember ${val} -> index ${i}`,
      explanation: `Before moving on, store "${val} lives at index ${i}" inside the Hash Map so a future number can find it in one jump.`,
      beginnerText: `Let's write "${val} is at position ${i}" into our Hash Map notebook. If a future number asks for ${val}, we will know right where to grab it!`,
      intermediateText: `Insert seen.set(${val}, ${i}). Lookup happens before insertion so index ${i} never matches itself.`,
      advancedText: `Update H[${val}] = ${i}. Loop invariant restored for prefix 0..${i}.`,
      calculation: `Store ${val} → idx ${i}`,
      activeCodeLines: [6],
      state: {
        phase: "insert-map",
        nums,
        target,
        activeIndex: i,
        needValue: null,
        equationText: null,
        searchingMap: false,
        insertingEntry: { value: val, index: i },
        matchedMapKey: null,
        pairIndices: null,
        hashMap: snapshotMap(),
        outputIndices: null,
      },
      highlights: [{ id: `el-${i}`, role: "mutate", label: `save ${val}` }],
      variables: { storedKey: val, storedIndex: i, mapSize: mapEntries.length },
      metrics: { operations: ops, writes: mapEntries.length },
    });
  }

  // No valid pair extended case
  steps.push({
    stepIndex: steps.length,
    title: "No matching pair found",
    explanation: `Every number was checked once and remembered, and no two added up to ${target}. Return [].`,
    beginnerText: `We reached the end of the list and checked every number once without finding two that make ${target}, so there is no match.`,
    intermediateText: `All n elements processed in O(n) time with zero valid complement hits. Returning [].`,
    advancedText: `Exhausted all indices [0..${nums.length - 1}] with empty intersection. Output = [].`,
    activeCodeLines: [8],
    state: {
      phase: "no-match",
      nums,
      target,
      activeIndex: null,
      needValue: null,
      equationText: null,
      searchingMap: false,
      insertingEntry: null,
      matchedMapKey: null,
      pairIndices: null,
      hashMap: snapshotMap(),
      outputIndices: [],
    },
    highlights: nums.map((_, idx) => ({ id: `el-${idx}`, role: "dim" })),
    variables: { output: "[]", ops },
    metrics: { operations: ops },
  });

  return {
    id: "two-sum-reference",
    label: "One-Pass Hash Map O(n)",
    complexity: { time: "O(n)", space: "O(n)" },
    code: [
      "function twoSum(nums, target) {",
      "  const seen = new Map(); // value -> index",
      "  for (let i = 0; i < nums.length; i++) {",
      "    const need = target - nums[i];",
      "    if (seen.has(need)) return [seen.get(need), i];",
      "    seen.set(nums[i], i);",
      "  }",
      "  return [];",
      "}",
    ],
    steps,
  };
}
