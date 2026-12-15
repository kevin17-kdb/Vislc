import type { VisualStep, VisualTrace } from "@/lib/viz/types";

export interface MergeListsStepState {
  listA: number[];
  listB: number[];
  ptrA: number;
  ptrB: number;
  merged: number[];
  lastPickedFrom: "A" | "B" | null;
  compareText: string;
}

export interface MatrixRotateStepState {
  phase: "initial" | "transpose" | "reverse" | "done";
  matrix: number[][];
  swapCells: [string, string] | null;
  operationText: string;
}

export function generateMergeSortedListsTrace(
  rawA: number[],
  rawB: number[]
): VisualTrace<MergeListsStepState> {
  const listA = [...(rawA.length > 0 ? rawA : [1, 2, 4])].slice(0, 6).sort((a, b) => a - b);
  const listB = [...(rawB.length > 0 ? rawB : [1, 3, 4])].slice(0, 6).sort((a, b) => a - b);

  const steps: VisualStep<MergeListsStepState>[] = [];
  let i = 0;
  let j = 0;
  const merged: number[] = [];

  steps.push({
    stepIndex: 0,
    title: "Create Dummy Head & Compare Both Fronts",
    explanation: `Start with a dummy anchor node and pointers at the front of List A (${listA[0]}) and List B (${listB[0]}).`,
    beginnerText: `Imagine two sorted lines of numbers merging at one checkpoint. Always pick whichever front number is smaller and link it onto the tail of our merged list!`,
    intermediateText: `Create dummy node before merged tail; compare l1.val vs l2.val at each step.`,
    advancedText: `Merge loop invariant: prefix attached to dummy is sorted and ≤ all remaining nodes in List A and List B.`,
    activeCodeLines: [1, 2],
    state: {
      listA,
      listB,
      ptrA: 0,
      ptrB: 0,
      merged: [],
      lastPickedFrom: null,
      compareText: `Compare A[0]=${listA[0]} vs B[0]=${listB[0]}`,
    },
    highlights: [],
    variables: { ptrA: 0, ptrB: 0, merged: "[]" },
    metrics: { operations: 0 },
  });

  while (i < listA.length && j < listB.length) {
    const pickA = listA[i] <= listB[j];
    const pickedVal = pickA ? listA[i] : listB[j];
    merged.push(pickedVal);

    steps.push({
      stepIndex: steps.length,
      title: `Pick ${pickedVal} from List ${pickA ? "A" : "B"} (${listA[i]} ≤ ${listB[j]} is ${pickA})`,
      explanation: `${pickA ? `${listA[i]} ≤ ${listB[j]}` : `${listB[j]} < ${listA[i]}`}, so attach ${pickedVal} to tail and advance Pointer ${pickA ? "A" : "B"}.`,
      beginnerText: `${pickedVal} is smaller (or tied), so wire it next in our green merged chain and slide the ${pickA ? "List A" : "List B"} pointer forward!`,
      activeCodeLines: [3, pickA ? 4 : 5],
      state: {
        listA,
        listB,
        ptrA: pickA ? i + 1 : i,
        ptrB: pickA ? j : j + 1,
        merged: [...merged],
        lastPickedFrom: pickA ? "A" : "B",
        compareText: pickA
          ? `${listA[i]} ≤ ${listB[j]} -> attach ${listA[i]} (from A)`
          : `${listB[j]} < ${listA[i]} -> attach ${listB[j]} (from B)`,
      },
      highlights: [],
      variables: { attached: pickedVal, from: pickA ? "List A" : "List B", mergedCount: merged.length },
      metrics: { operations: steps.length },
    });

    if (pickA) i++;
    else j++;
  }

  while (i < listA.length) {
    merged.push(listA[i]);
    i++;
  }
  while (j < listB.length) {
    merged.push(listB[j]);
    j++;
  }

  steps.push({
    stepIndex: steps.length,
    title: `Splice Remaining Nodes -> [${merged.join(" -> ")}]`,
    explanation: `One list finished, so splice the remaining tail directly in O(1) without extra copies. Result: [${merged.join(" -> ")}].`,
    beginnerText: `One list is finished! We attach whatever sorted nodes remain onto the end and return dummy.next.`,
    activeCodeLines: [7, 8],
    state: {
      listA,
      listB,
      ptrA: listA.length,
      ptrB: listB.length,
      merged: [...merged],
      lastPickedFrom: null,
      compareText: `Complete: dummy -> ${merged.join(" -> ")} -> NULL`,
    },
    highlights: [],
    variables: { result: merged.join(" -> ") },
    metrics: { operations: steps.length },
  });

  return {
    id: "merge-two-sorted-lists",
    label: "Dummy Tail Rewiring O(m + n)",
    complexity: { time: "O(m + n)", space: "O(1)" },
    code: [
      "const dummy = new ListNode(0); let tail = dummy;",
      "while (l1 && l2) {",
      "  if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }",
      "  else { tail.next = l2; l2 = l2.next; }",
      "  tail = tail.next;",
      "}",
      "tail.next = l1 ?? l2;",
      "return dummy.next;",
    ],
    steps,
  };
}

export function generateRotateMatrixTrace(
  customMatrix?: number[][]
): VisualTrace<MatrixRotateStepState> {
  const mat =
    customMatrix && customMatrix.length >= 2
      ? customMatrix.map((r) => [...r])
      : [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
        ];
  const n = mat.length;
  const clone = () => mat.map((r) => [...r]);
  const steps: VisualStep<MatrixRotateStepState>[] = [];

  steps.push({
    stepIndex: 0,
    title: "Goal: Rotate Matrix 90° Clockwise In-Place",
    explanation: `Rotating clockwise in two clean geometry moves: (1) Flip across the main diagonal (Transpose), then (2) Reverse each row left-to-right!`,
    beginnerText: `Instead of guessing messy 4-way corner swaps, rotate 90° clockwise in two easy flips: first swap rows with columns (diagonal flip), then flip every row left-to-right!`,
    activeCodeLines: [1],
    state: {
      phase: "initial",
      matrix: clone(),
      swapCells: null,
      operationText: "Original Matrix",
    },
    highlights: [],
    variables: { n: `${n}x${n}`, stage: "Initial" },
    metrics: { operations: 0 },
  });

  // Transpose steps
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      [mat[r][c], mat[c][r]] = [mat[c][r], mat[r][c]];
      steps.push({
        stepIndex: steps.length,
        title: `Transpose Swap (${r},${c}) <-> (${c},${r})`,
        explanation: `Swap ${mat[c][r]} and ${mat[r][c]} across the diagonal so rows become columns.`,
        beginnerText: `Flip across the diagonal: (${r},${c}) trades places with (${c},${r})!`,
        activeCodeLines: [2, 3, 4],
        state: {
          phase: "transpose",
          matrix: clone(),
          swapCells: [`${r}-${c}`, `${c}-${r}`],
          operationText: `Transpose: swap (${r},${c}) ↔ (${c},${r})`,
        },
        highlights: [],
        variables: { step: "Transpose", swapA: `(${r},${c})`, swapB: `(${c},${r})` },
        metrics: { operations: steps.length },
      });
    }
  }

  // Row reversal steps
  for (let r = 0; r < n; r++) {
    mat[r].reverse();
    steps.push({
      stepIndex: steps.length,
      title: `Reverse Row ${r} Left <-> Right`,
      explanation: `Mirror row ${r} horizontally -> [${mat[r].join(", ")}].`,
      beginnerText: `Flip row ${r} horizontally ([${mat[r].join(", ")}]), finishing the 90° clockwise turn for this row!`,
      activeCodeLines: [6],
      state: {
        phase: r === n - 1 ? "done" : "reverse",
        matrix: clone(),
        swapCells: [`${r}-0`, `${r}-${n - 1}`],
        operationText:
          r === n - 1
            ? "Rotation 90° Clockwise Complete!"
            : `Reversed Row ${r}: [${mat[r].join(", ")}]`,
      },
      highlights: [],
      variables: { stage: "Reverse Rows", row: r },
      metrics: { operations: steps.length },
    });
  }

  return {
    id: "rotate-image-90",
    label: "Transpose + Horizontal Reverse O(n²)",
    complexity: { time: "O(n²)", space: "O(1)" },
    code: [
      "// 1. Transpose across diagonal",
      "for (let r = 0; r < n; r++)",
      "  for (let c = r + 1; c < n; c++)",
      "    [m[r][c], m[c][r]] = [m[c][r], m[r][c]];",
      "// 2. Reverse each row",
      "for (let r = 0; r < n; r++) m[r].reverse();",
    ],
    steps,
  };
}
