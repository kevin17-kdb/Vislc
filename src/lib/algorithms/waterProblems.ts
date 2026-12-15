import type { VisualStep, VisualTrace } from "@/lib/viz/types";

export interface WaterElevationStepState {
  variant: "container" | "rain-trap";
  heights: number[];
  left: number;
  right: number;
  leftMax?: number;
  rightMax?: number;
  waterLevels: number[];
  trappedPerBar: number[];
  containerRange?: [number, number] | null;
  containerWaterHeight?: number;
  bestRange?: [number, number] | null;
  bestWater?: number;
  currentValue: number;
  formulaText: string;
}

export function generateContainerWaterTrace(
  rawHeights: number[]
): VisualTrace<WaterElevationStepState> {
  const heights = (
    rawHeights.length >= 2 ? rawHeights : [1, 8, 6, 2, 5, 4, 8, 3, 7]
  )
    .map((h) => Math.max(0, Math.min(20, h)))
    .slice(0, 14);

  const steps: VisualStep<WaterElevationStepState>[] = [];
  let l = 0;
  let r = heights.length - 1;
  let bestArea = 0;
  let bestRange: [number, number] = [l, r];
  let stepOps = 0;

  while (l < r) {
    stepOps++;
    const width = r - l;
    const minH = Math.min(heights[l], heights[r]);
    const area = width * minH;
    const improved = area > bestArea;
    if (improved) {
      bestArea = area;
      bestRange = [l, r];
    }

    const moveLeft = heights[l] <= heights[r];
    steps.push({
      stepIndex: steps.length,
      title: improved
        ? `New Best Water Area: ${area}`
        : `Check Walls [${l}..${r}] -> Area ${area}`,
      explanation: `Width is ${width} and shorter wall height is min(${heights[l]}, ${heights[r]}) = ${minH}, holding ${area} units of water. Next, move the ${moveLeft ? "shorter left" : "shorter right"} wall inward.`,
      beginnerText: `Water stops at the shorter wall (${minH}), just like a leaky bucket! Across a width of ${width}, that holds ${width} × ${minH} = ${area} units. Since moving the taller wall can only shrink width without raising height, we move the shorter ${moveLeft ? "left" : "right"} wall inward.`,
      intermediateText: `area = (${r} - ${l}) × min(${heights[l]}, ${heights[r]}) = ${area}. Advancing ${moveLeft ? "left" : "right"} safely discards narrower pairs capped by height ${minH}.`,
      advancedText: `Greedy exchange argument: at [L=${l}, R=${r}], any smaller window sharing the shorter endpoint min(${heights[l]},${heights[r]})=${minH} yields strictly < ${area}.`,
      activeCodeLines: [3, 4, moveLeft ? 5 : 6],
      state: {
        variant: "container",
        heights,
        left: l,
        right: r,
        waterLevels: heights.map(() => 0),
        trappedPerBar: heights.map(() => 0),
        containerRange: [l, r],
        containerWaterHeight: minH,
        bestRange: [...bestRange],
        bestWater: bestArea,
        currentValue: area,
        formulaText: `width ${width} × min(${heights[l]}, ${heights[r]}) = ${area}`,
      },
      highlights: [
        { id: `bar-${l}`, role: moveLeft ? "mutate" : "active", label: "L" },
        { id: `bar-${r}`, role: !moveLeft ? "mutate" : "active", label: "R" },
      ],
      variables: { left: l, right: r, width, minH, area, bestArea },
      metrics: { operations: stepOps, comparisons: stepOps },
    });

    if (moveLeft) l++;
    else r--;
  }

  return {
    id: "container-with-most-water",
    label: "Two-Pointer Wall Squeeze O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let l = 0, r = height.length - 1, best = 0;",
      "while (l < r) {",
      "  const area = (r - l) * Math.min(height[l], height[r]);",
      "  best = Math.max(best, area);",
      "  if (height[l] < height[r]) l++;",
      "  else r--;",
      "}",
    ],
    steps,
  };
}

export function generateTrappingRainWaterTrace(
  rawHeights: number[]
): VisualTrace<WaterElevationStepState> {
  const heights = (
    rawHeights.length >= 3 ? rawHeights : [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]
  )
    .map((h) => Math.max(0, Math.min(12, h)))
    .slice(0, 14);

  const trappedPerBar = heights.map(() => 0);
  const waterLevels = heights.map((h) => h);
  const steps: VisualStep<WaterElevationStepState>[] = [];

  let l = 0;
  let r = heights.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let totalWater = 0;
  let ops = 0;

  steps.push({
    stepIndex: 0,
    title: "Survey the Elevation Landscape",
    explanation: `Rain collects in dips locked between taller left and right peaks. Start pointers at both ends and track tallest walls seen from left (${leftMax}) and right (${rightMax}).`,
    beginnerText: `Look at the stone terrain. Water stays trapped above any bar when there is higher ground on BOTH sides. We walk inward from both edges tracking the tallest peak on each side.`,
    intermediateText: `water[i] = max(0, min(leftMax, rightMax) - height[i]). Because the lower boundary side limits the water level, we always advance the smaller side cleanly.`,
    advancedText: `Two-pointer invariant: when height[L] ≤ height[R], leftMax ≤ rightMax holds cleanly or right wall >= height[L], determining exact water above L in O(1) space.`,
    activeCodeLines: [1, 2],
    state: {
      variant: "rain-trap",
      heights,
      left: l,
      right: r,
      leftMax,
      rightMax,
      waterLevels: [...waterLevels],
      trappedPerBar: [...trappedPerBar],
      currentValue: 0,
      formulaText: `total rainwater = 0`,
    },
    highlights: [
      { id: `bar-${l}`, role: "active", label: "L" },
      { id: `bar-${r}`, role: "active", label: "R" },
    ],
    variables: { l, r, leftMax, rightMax, totalWater: 0 },
    metrics: { operations: 0 },
  });

  while (l < r) {
    ops++;
    if (heights[l] <= heights[r]) {
      const idx = l;
      leftMax = Math.max(leftMax, heights[idx]);
      const add = Math.max(0, leftMax - heights[idx]);
      trappedPerBar[idx] = add;
      waterLevels[idx] = heights[idx] + add;
      totalWater += add;
      steps.push({
        stepIndex: steps.length,
        title:
          add > 0
            ? `Trap +${add} unit${add > 1 ? "s" : ""} at index ${idx}`
            : `Raise Left Peak to ${leftMax} at index ${idx}`,
        explanation:
          add > 0
            ? `Left wall ceiling is ${leftMax} and right wall (${heights[r]}) is at least as tall, so bar ${idx} (height ${heights[idx]}) traps ${leftMax} - ${heights[idx]} = ${add} water!`
            : `Bar ${idx} has height ${heights[idx]}, updating leftMax to ${leftMax}. No water sits on top of a new peak.`,
        beginnerText:
          add > 0
            ? `At position ${idx}, the ground is ${heights[idx]} high, while the tallest wall behind us on the left is ${leftMax} (and the right side is ≥ ${heights[r]}). So ${leftMax} − ${heights[idx]} = ${add} rainwater fills this gap!`
            : `Bar ${idx} reaches ${heights[idx]}, so it becomes our highest left wall so far (${leftMax}) instead of holding water.`,
        intermediateText: `height[${idx}] ≤ height[${r}]: leftMax = ${leftMax}, trapped[${idx}] = ${leftMax} - ${heights[idx]} = ${add}. Total = ${totalWater}.`,
        advancedText: `Process L=${idx}: since h[L] ≤ h[R], true min(lMax, rMax) = lMax = ${leftMax}; accumulate ${add}.`,
        activeCodeLines: [4, 5, 6],
        state: {
          variant: "rain-trap",
          heights,
          left: l,
          right: r,
          leftMax,
          rightMax,
          waterLevels: [...waterLevels],
          trappedPerBar: [...trappedPerBar],
          currentValue: totalWater,
          formulaText:
            add > 0
              ? `min(${leftMax}, ≥${heights[r]}) - ${heights[idx]} = +${add} (Total: ${totalWater})`
              : `new leftMax = ${leftMax} (Total: ${totalWater})`,
        },
        highlights: [
          { id: `bar-${idx}`, role: add > 0 ? "success" : "mutate", label: "L" },
          { id: `bar-${r}`, role: "active", label: "R" },
        ],
        variables: { side: "left", idx, leftMax, rightMax, trappedHere: add, totalWater },
        metrics: { operations: ops },
      });
      l++;
    } else {
      const idx = r;
      rightMax = Math.max(rightMax, heights[idx]);
      const add = Math.max(0, rightMax - heights[idx]);
      trappedPerBar[idx] = add;
      waterLevels[idx] = heights[idx] + add;
      totalWater += add;
      steps.push({
        stepIndex: steps.length,
        title:
          add > 0
            ? `Trap +${add} unit${add > 1 ? "s" : ""} at index ${idx}`
            : `Raise Right Peak to ${rightMax} at index ${idx}`,
        explanation:
          add > 0
            ? `Right wall ceiling is ${rightMax} and left wall (${heights[l]}) is taller, so bar ${idx} (height ${heights[idx]}) traps ${rightMax} - ${heights[idx]} = ${add} water!`
            : `Bar ${idx} reaches height ${heights[idx]}, updating rightMax to ${rightMax}.`,
        beginnerText:
          add > 0
            ? `At position ${idx}, the ground is ${heights[idx]} high while the right peak is ${rightMax} (backed by ${heights[l]} on the left). Water fills up to ${rightMax}, trapping ${rightMax} − ${heights[idx]} = ${add}!`
            : `Bar ${idx} rises to ${heights[idx]}, setting a taller right wall (${rightMax}).`,
        intermediateText: `height[${idx}] < height[${l}]: rightMax = ${rightMax}, trapped[${idx}] = ${rightMax} - ${heights[idx]} = ${add}. Total = ${totalWater}.`,
        advancedText: `Process R=${idx}: since h[R] < h[L], limiting ceiling is rightMax = ${rightMax}; accumulate ${add}.`,
        activeCodeLines: [8, 9, 10],
        state: {
          variant: "rain-trap",
          heights,
          left: l,
          right: r,
          leftMax,
          rightMax,
          waterLevels: [...waterLevels],
          trappedPerBar: [...trappedPerBar],
          currentValue: totalWater,
          formulaText:
            add > 0
              ? `min(≥${heights[l]}, ${rightMax}) - ${heights[idx]} = +${add} (Total: ${totalWater})`
              : `new rightMax = ${rightMax} (Total: ${totalWater})`,
        },
        highlights: [
          { id: `bar-${l}`, role: "active", label: "L" },
          { id: `bar-${idx}`, role: add > 0 ? "success" : "mutate", label: "R" },
        ],
        variables: { side: "right", idx, leftMax, rightMax, trappedHere: add, totalWater },
        metrics: { operations: ops },
      });
      r--;
    }
  }

  return {
    id: "trapping-rain-water",
    label: "Two-Pointer Water Ceiling O(n)",
    complexity: { time: "O(n)", space: "O(1)" },
    code: [
      "let l = 0, r = height.length - 1, lMax = 0, rMax = 0, water = 0;",
      "while (l < r) {",
      "  if (height[l] <= height[r]) {",
      "    lMax = Math.max(lMax, height[l]);",
      "    water += lMax - height[l++];",
      "  } else {",
      "    rMax = Math.max(rMax, height[r]);",
      "    water += rMax - height[r--];",
      "  }",
      "}",
    ],
    steps,
  };
}
