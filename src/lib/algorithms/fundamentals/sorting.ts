import type {
  ArrayPointerState,
  VisualHighlight,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

function makeBarElements(arr: number[]) {
  return arr.map((value, index) => ({
    id: `el-${index}`,
    value,
    index,
  }));
}

export function generateQuickSortTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const arr = [...(rawNums.length > 0 ? rawNums : [38, 27, 43, 3, 9, 82, 10])].slice(0, 12);
  const steps: VisualStep<ArrayPointerState>[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let writes = 0;

  const snap = (
    title: string,
    explanation: string,
    lines: number[],
    highlights: VisualHighlight[],
    vars: Record<string, string | number | boolean | null>,
    range: [number, number] | null = null
  ) => {
    const settled: VisualHighlight[] = Array.from(sortedSet).map((idx) => ({
      id: `el-${idx}`,
      role: "success",
      label: highlights.find((h) => h.id === `el-${idx}`)?.label,
    }));
    const merged = [
      ...settled.filter((s) => !highlights.some((h) => h.id === s.id)),
      ...highlights,
    ];
    steps.push({
      stepIndex: steps.length,
      title,
      explanation,
      activeCodeLines: lines,
      state: {
        elements: makeBarElements(arr),
        windowRange: range,
        barsMode: true,
        auxLabel: range ? `Partitioning [${range[0]}..${range[1]}]` : "QuickSort Array",
      },
      highlights: merged,
      variables: vars,
      metrics: { comparisons, writes, operations: comparisons + writes },
    });
  };

  snap(
    "Initialize QuickSort",
    `Sort ${arr.length} elements using Lomuto partition: pick a pivot, move smaller values left, then place pivot in its final slot.`,
    [1],
    [],
    { n: arr.length }
  );

  function quickSort(low: number, high: number) {
    if (low > high) return;
    if (low === high) {
      sortedSet.add(low);
      snap(
        `Single Element [${low}] Settled`,
        `Subarray [${low}..${low}] has 1 element (${arr[low]}), already in its sorted position.`,
        [2],
        [{ id: `el-${low}`, role: "success", label: "done" }],
        { low, high },
        [low, high]
      );
      return;
    }

    const pivot = arr[high];
    let i = low - 1;

    snap(
      `Choose Pivot arr[${high}] = ${pivot}`,
      `Partition range [${low}..${high}] around pivot = ${pivot}. Elements ≤ ${pivot} move to the left side.`,
      [3, 4],
      [{ id: `el-${high}`, role: "compare", label: "pivot" }],
      { low, high, pivot, i },
      [low, high]
    );

    for (let j = low; j < high; j++) {
      comparisons++;
      const le = arr[j] <= pivot;
      snap(
        `Compare arr[${j}] (${arr[j]}) vs pivot (${pivot})`,
        le
          ? `${arr[j]} ≤ ${pivot}: advance boundary i to ${i + 1} and swap arr[${i + 1}] with arr[${j}].`
          : `${arr[j]} > ${pivot}: keep arr[${j}] on the right partition.`,
        [5, 6],
        [
          { id: `el-${high}`, role: "compare", label: "pivot" },
          { id: `el-${j}`, role: le ? "mutate" : "active", label: "j" },
          ...(i >= low ? [{ id: `el-${i}`, role: "active" as const, label: "i" }] : []),
        ],
        { low, high, pivot, i, j, val: arr[j] },
        [low, high]
      );

      if (le) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          writes += 2;
          snap(
            `Swap indices ${i} ↔ ${j}`,
            `Swapped ${arr[j]} and ${arr[i]} so ≤ pivot elements stay left of i=${i}.`,
            [7],
            [
              { id: `el-${i}`, role: "mutate", label: "i" },
              { id: `el-${j}`, role: "mutate", label: "j" },
              { id: `el-${high}`, role: "compare", label: "pivot" },
            ],
            { i, j, pivot },
            [low, high]
          );
        }
      }
    }

    const pIdx = i + 1;
    if (pIdx !== high) {
      [arr[pIdx], arr[high]] = [arr[high], arr[pIdx]];
      writes += 2;
    }
    sortedSet.add(pIdx);
    snap(
      `Pivot ${pivot} Settled at [${pIdx}]`,
      `Placed pivot ${pivot} at index ${pIdx}. Everything left is ≤ ${pivot}; everything right is > ${pivot}.`,
      [9, 10],
      [{ id: `el-${pIdx}`, role: "success", label: "settled" }],
      { pivotIndex: pIdx, pivot },
      [low, high]
    );

    quickSort(low, pIdx - 1);
    quickSort(pIdx + 1, high);
  }

  quickSort(0, arr.length - 1);
  snap(
    "QuickSort Complete",
    `All ${arr.length} elements sorted in ${comparisons} comparisons and ${writes} writes.`,
    [12],
    arr.map((_, idx) => ({ id: `el-${idx}`, role: "success" })),
    { comparisons, writes }
  );

  return {
    id: "quicksort",
    label: "QuickSort (In-Place Partition)",
    complexity: { time: "O(n log n) avg", space: "O(log n)" },
    code: [
      "function quickSort(arr, low, high) {",
      "  if (low >= high) return;",
      "  const pivot = arr[high];",
      "  let i = low - 1;",
      "  for (let j = low; j < high; j++) {",
      "    if (arr[j] <= pivot) {",
      "      i++; swap(arr, i, j);",
      "    }",
      "  }",
      "  swap(arr, i + 1, high);",
      "  quickSort(arr, low, i); quickSort(arr, i + 2, high);",
      "}",
    ],
    steps,
  };
}

export function generateMergeSortTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const arr = [...(rawNums.length > 0 ? rawNums : [38, 27, 43, 3, 9, 82, 10])].slice(0, 12);
  const steps: VisualStep<ArrayPointerState>[] = [];
  let comparisons = 0;
  let writes = 0;

  const snap = (
    title: string,
    explanation: string,
    lines: number[],
    highlights: VisualHighlight[],
    vars: Record<string, string | number | boolean | null>,
    range: [number, number] | null = null
  ) => {
    steps.push({
      stepIndex: steps.length,
      title,
      explanation,
      activeCodeLines: lines,
      state: {
        elements: makeBarElements(arr),
        windowRange: range,
        barsMode: true,
        auxLabel: range ? `Merging [${range[0]}..${range[1]}]` : "MergeSort Array",
      },
      highlights,
      variables: vars,
      metrics: { comparisons, writes, operations: comparisons + writes },
    });
  };

  snap(
    "Initialize MergeSort",
    `Divide array into halves recursively until size 1, then merge sorted halves back together.`,
    [1],
    [],
    { n: arr.length }
  );

  function mergeSort(l: number, r: number) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    mergeSort(l, mid);
    mergeSort(mid + 1, r);

    const left = arr.slice(l, mid + 1);
    const right = arr.slice(mid + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;

    snap(
      `Merge [${l}..${mid}] & [${mid + 1}..${r}]`,
      `Left half [${left.join(", ")}] and Right half [${right.join(", ")}] are each sorted. Merge them into [${l}..${r}].`,
      [5, 6],
      Array.from({ length: r - l + 1 }, (_, idx) => ({
        id: `el-${l + idx}`,
        role: l + idx <= mid ? ("active" as const) : ("compare" as const),
      })),
      { l, mid, r },
      [l, r]
    );

    while (i < left.length && j < right.length) {
      comparisons++;
      if (left[i] <= right[j]) {
        arr[k] = left[i++];
      } else {
        arr[k] = right[j++];
      }
      writes++;
      snap(
        `Write ${arr[k]} -> index ${k}`,
        `Picked smaller head value ${arr[k]} into position ${k}.`,
        [7, 8],
        [{ id: `el-${k}`, role: "mutate", label: "write" }],
        { k, written: arr[k], l, r },
        [l, r]
      );
      k++;
    }

    while (i < left.length) {
      arr[k] = left[i++];
      writes++;
      snap(
        `Flush Left ${arr[k]} -> [${k}]`,
        `Copy remaining left element ${arr[k]} into [${k}].`,
        [9],
        [{ id: `el-${k}`, role: "mutate", label: "copy" }],
        { k, written: arr[k] },
        [l, r]
      );
      k++;
    }

    while (j < right.length) {
      arr[k] = right[j++];
      writes++;
      snap(
        `Flush Right ${arr[k]} -> [${k}]`,
        `Copy remaining right element ${arr[k]} into [${k}].`,
        [10],
        [{ id: `el-${k}`, role: "mutate", label: "copy" }],
        { k, written: arr[k] },
        [l, r]
      );
      k++;
    }
  }

  mergeSort(0, arr.length - 1);
  snap(
    "MergeSort Complete",
    `Guaranteed O(n log n) worst-case completed in ${comparisons} comparisons and ${writes} writes.`,
    [12],
    arr.map((_, idx) => ({ id: `el-${idx}`, role: "success" })),
    { comparisons, writes }
  );

  return {
    id: "mergesort",
    label: "MergeSort (Divide & Conquer)",
    complexity: { time: "O(n log n)", space: "O(n)" },
    code: [
      "function mergeSort(arr, l, r) {",
      "  if (l >= r) return;",
      "  const mid = (l + r) >> 1;",
      "  mergeSort(arr, l, mid); mergeSort(arr, mid + 1, r);",
      "  const left = arr.slice(l, mid + 1), right = arr.slice(mid + 1, r + 1);",
      "  let i = 0, j = 0, k = l;",
      "  while (i < left.length && j < right.length)",
      "    arr[k++] = left[i] <= right[j] ? left[i++] : right[j++];",
      "  while (i < left.length) arr[k++] = left[i++];",
      "  while (j < right.length) arr[k++] = right[j++];",
      "  return arr;",
      "}",
    ],
    steps,
  };
}

export function generateHeapSortTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const arr = [...(rawNums.length > 0 ? rawNums : [19, 7, 35, 12, 24, 5, 16])].slice(0, 12);
  const n = arr.length;
  const steps: VisualStep<ArrayPointerState>[] = [];
  let comparisons = 0;
  let writes = 0;
  const settled = new Set<number>();

  const snap = (
    title: string,
    explanation: string,
    lines: number[],
    highlights: VisualHighlight[],
    vars: Record<string, string | number | boolean | null>,
    heapSize: number
  ) => {
    const doneHl: VisualHighlight[] = Array.from(settled)
      .filter((idx) => !highlights.some((h) => h.id === `el-${idx}`))
      .map((idx) => ({ id: `el-${idx}`, role: "success" }));
    steps.push({
      stepIndex: steps.length,
      title,
      explanation,
      activeCodeLines: lines,
      state: {
        elements: makeBarElements(arr),
        windowRange: heapSize > 0 ? [0, heapSize - 1] : null,
        barsMode: true,
        auxLabel: `Max-Heap Window [0..${Math.max(0, heapSize - 1)}]`,
      },
      highlights: [...doneHl, ...highlights],
      variables: vars,
      metrics: { comparisons, writes, operations: comparisons + writes },
    });
  };

  function siftDown(heapSize: number, i: number) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < heapSize) {
      comparisons++;
      if (arr[left] > arr[largest]) largest = left;
    }
    if (right < heapSize) {
      comparisons++;
      if (arr[right] > arr[largest]) largest = right;
    }
    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      writes += 2;
      snap(
        `Heapify Swap [${i}] ↔ [${largest}]`,
        `Push smaller parent down and pull larger child ${arr[i]} up to index ${i}.`,
        [4, 5],
        [
          { id: `el-${i}`, role: "mutate", label: "parent" },
          { id: `el-${largest}`, role: "compare", label: "child" },
        ],
        { heapSize, i, largest },
        heapSize
      );
      siftDown(heapSize, largest);
    }
  }

  snap(
    "Build Max-Heap Bottom-Up",
    `Heapify parents from index ${Math.floor(n / 2) - 1} down to 0 so the maximum element sits at index 0.`,
    [1, 2],
    [],
    { n },
    n
  );

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(n, i);
  }

  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    writes += 2;
    settled.add(end);
    snap(
      `Extract Max ${arr[end]} -> [${end}]`,
      `Swap root max (${arr[end]}) with heap tail [${end}], shrink heap to size ${end}, and restore heap order.`,
      [7, 8],
      [{ id: `el-${end}`, role: "success", label: "max" }],
      { extracted: arr[end], heapSize: end },
      end
    );
    siftDown(end, 0);
  }
  settled.add(0);

  snap(
    "HeapSort Complete",
    `In-place O(1) space sorting finished in ${comparisons} comparisons and ${writes} writes.`,
    [10],
    arr.map((_, idx) => ({ id: `el-${idx}`, role: "success" })),
    { comparisons, writes },
    0
  );

  return {
    id: "heapsort",
    label: "HeapSort (In-Place Max-Heap)",
    complexity: { time: "O(n log n)", space: "O(1)" },
    code: [
      "function heapSort(arr) {",
      "  for (let i = Math.floor(n/2) - 1; i >= 0; i--) siftDown(arr, n, i);",
      "  function siftDown(arr, size, i) {",
      "    // swap i with largest child if child > arr[i]",
      "    // and recurse down",
      "  }",
      "  for (let end = n - 1; end > 0; end--) {",
      "    swap(arr, 0, end); siftDown(arr, end, 0);",
      "  }",
      "}",
    ],
    steps,
  };
}

export function generateCountingSortTrace(
  rawNums: number[]
): VisualTrace<ArrayPointerState> {
  const arr = (rawNums.length > 0 ? rawNums : [4, 2, 2, 8, 3, 3, 1])
    .slice(0, 12)
    .map((v) => Math.max(0, Math.min(999, Math.round(Math.abs(v)))));
  const maxVal = Math.max(...arr, 1);
  const counts = Array(maxVal + 1).fill(0);
  const steps: VisualStep<ArrayPointerState>[] = [];
  let ops = 0;

  steps.push({
    stepIndex: 0,
    title: "Initialize Counting Buckets",
    explanation: `Non-comparison sort for integers in [0..${maxVal}]. Count frequency of each key instead of comparing pairs.`,
    activeCodeLines: [1, 2],
    state: { elements: makeBarElements(arr), barsMode: true, auxLabel: `Range [0..${maxVal}]` },
    highlights: [],
    variables: { n: arr.length, maxVal },
    metrics: { comparisons: 0, writes: 0, operations: 0 },
  });

  arr.forEach((v, i) => {
    counts[v]++;
    ops++;
    steps.push({
      stepIndex: steps.length,
      title: `Count arr[${i}] = ${v}`,
      explanation: `Increment bucket count[${v}] -> ${counts[v]}.`,
      activeCodeLines: [3],
      state: { elements: makeBarElements(arr), barsMode: true, auxLabel: `count[${v}] = ${counts[v]}` },
      highlights: [{ id: `el-${i}`, role: "active", label: `c[${v}]=${counts[v]}` }],
      variables: { i, val: v, [`count[${v}]`]: counts[v] },
      metrics: { comparisons: 0, writes: ops, operations: ops },
    });
  });

  const out = [...arr];
  let idx = 0;
  for (let val = 0; val <= maxVal; val++) {
    while (counts[val] > 0) {
      out[idx] = val;
      counts[val]--;
      ops++;
      steps.push({
        stepIndex: steps.length,
        title: `Emit ${val} -> sorted[${idx}]`,
        explanation: `Write value ${val} from bucket into index ${idx}. Remaining count[${val}] = ${counts[val]}.`,
        activeCodeLines: [5, 6],
        state: {
          elements: makeBarElements(out),
          barsMode: true,
          windowRange: [0, idx],
          auxLabel: `Placed ${idx + 1}/${arr.length}`,
        },
        highlights: [
          ...Array.from({ length: idx }, (_, k) => ({ id: `el-${k}`, role: "success" as const })),
          { id: `el-${idx}`, role: "mutate", label: "write" },
        ],
        variables: { val, idx, remaining: counts[val] },
        metrics: { comparisons: 0, writes: ops, operations: ops },
      });
      idx++;
    }
  }

  steps.push({
    stepIndex: steps.length,
    title: "Counting Sort Complete (0 Comparisons!)",
    explanation: `Sorted in O(n + k) linear time with zero element-to-element comparisons.`,
    activeCodeLines: [8],
    state: { elements: makeBarElements(out), barsMode: true, auxLabel: "Sorted Output" },
    highlights: out.map((_, i) => ({ id: `el-${i}`, role: "success" })),
    variables: { operations: ops, comparisons: 0 },
    metrics: { comparisons: 0, writes: ops, operations: ops },
  });

  return {
    id: "counting-sort",
    label: "Counting Sort O(n + k)",
    complexity: { time: "O(n + k)", space: "O(k)" },
    code: [
      "function countingSort(arr, maxVal) {",
      "  const count = Array(maxVal + 1).fill(0);",
      "  for (const x of arr) count[x]++;",
      "  let idx = 0;",
      "  for (let v = 0; v <= maxVal; v++)",
      "    while (count[v]-- > 0) arr[idx++] = v;",
      "  return arr;",
      "}",
    ],
    steps,
  };
}
