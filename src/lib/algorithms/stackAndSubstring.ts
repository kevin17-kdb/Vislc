import type { VisualStep, VisualTrace } from "@/lib/viz/types";

export interface StackBracketStepState {
  variant: "valid-parens";
  tokens: string[];
  currentIndex: number | null;
  stack: string[];
  comparingTop: boolean;
  matchStatus: "ok" | "mismatch" | "pending";
  pairLabel: string | null;
}

export interface CharWindowStepState {
  variant: "longest-substring";
  chars: string[];
  left: number;
  right: number;
  activeSet: string[];
  duplicateIndex: number | null;
  bestRange: [number, number];
  bestLen: number;
}

const PAIRS: Record<string, string> = {
  ")": "(",
  "]": "[",
  "}": "{",
};

export function generateValidParenthesesTrace(
  rawStr: string
): VisualTrace<StackBracketStepState> {
  const clean = (rawStr.trim() || "([{}])")
    .split("")
    .filter((c) => "()[]{}".includes(c))
    .slice(0, 14);
  const tokens = clean.length > 0 ? clean : ["(", "[", "{", "}", "]", ")"];

  const stack: string[] = [];
  const steps: VisualStep<StackBracketStepState>[] = [];

  steps.push({
    stepIndex: 0,
    title: "Initialize Empty Bracket Stack",
    explanation: `Scan left to right. Every opening bracket "(", "[", "{" goes onto the stack; closing brackets must match the TOP of the stack.`,
    beginnerText: `Think of stacking plates: whichever opening bracket was placed on top LAST must be closed FIRST! Start with an empty stack.`,
    intermediateText: `Initialize LIFO stack. Opening brackets push; closing brackets verify stack.pop() === matchingOpen[ch].`,
    advancedText: `Context-free Dyck-language verifier: invariant requires unmatched open prefix on stack at step i.`,
    activeCodeLines: [1],
    state: {
      variant: "valid-parens",
      tokens,
      currentIndex: null,
      stack: [],
      comparingTop: false,
      matchStatus: "pending",
      pairLabel: null,
    },
    highlights: [],
    variables: { index: 0, stackSize: 0 },
    metrics: { operations: 0 },
  });

  for (let i = 0; i < tokens.length; i++) {
    const ch = tokens[i];
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
      steps.push({
        stepIndex: steps.length,
        title: `Push opening '${ch}' onto Stack`,
        explanation: `'${ch}' is an opening bracket, so push it onto the top of the stack to wait for its matching closer.`,
        beginnerText: `We see an opening '${ch}', so we place it onto the top of our stack.`,
        intermediateText: `Open bracket '${ch}': stack.push('${ch}').`,
        advancedText: `Push terminal '${ch}'; stack height = ${stack.length}.`,
        activeCodeLines: [3],
        state: {
          variant: "valid-parens",
          tokens,
          currentIndex: i,
          stack: [...stack],
          comparingTop: false,
          matchStatus: "pending",
          pairLabel: `push '${ch}'`,
        },
        highlights: [{ id: `tok-${i}`, role: "active" }],
        variables: { i, char: ch, stackTop: ch },
        metrics: { operations: i + 1 },
      });
    } else {
      const need = PAIRS[ch];
      const top = stack[stack.length - 1];
      if (!top || top !== need) {
        steps.push({
          stepIndex: steps.length,
          title: `Mismatch at '${ch}'! Expected '${need ?? ""}'`,
          explanation: !top
            ? `Closing bracket '${ch}' arrived, but the stack is empty! Return false immediately.`
            : `Closing '${ch}' expects '${need}' on top of the stack, but found '${top}'. Mismatch!`,
          beginnerText: !top
            ? `Uh oh — '${ch}' appeared with no matching opening bracket waiting on the stack. Invalid!`
            : `Closing '${ch}' needs '${need}', but '${top}' is sitting on top waiting to close first. Return false!`,
          intermediateText: `Mismatch: top='${top ?? "empty"}' ≠ '${need}'. Short-circuit false.`,
          advancedText: `Balanced invariant violated at position ${i}; reject string immediately.`,
          activeCodeLines: [5, 6],
          state: {
            variant: "valid-parens",
            tokens,
            currentIndex: i,
            stack: [...stack],
            comparingTop: true,
            matchStatus: "mismatch",
            pairLabel: top ? `'${top}' ≠ '${ch}'` : `empty stack`,
          },
          highlights: [{ id: `tok-${i}`, role: "error" }],
          variables: { i, char: ch, stackTop: top ?? "empty", valid: false },
          metrics: { operations: i + 1 },
        });
        return {
          id: "valid-parentheses",
          label: "LIFO Stack Matcher O(n)",
          complexity: { time: "O(n)", space: "O(n)" },
          code: [
            "const stack = [];",
            "for (const ch of s) {",
            "  if ('([{'.includes(ch)) stack.push(ch);",
            "  else if (stack.pop() !== pairs[ch]) return false;",
            "}",
            "return stack.length === 0;",
          ],
          steps,
        };
      }

      const popped = stack.pop()!;
      steps.push({
        stepIndex: steps.length,
        title: `Match '${popped}' with '${ch}' -> Pop`,
        explanation: `Top of stack is '${popped}', which pairs cleanly with '${ch}'! Pop '${popped}' off the stack.`,
        beginnerText: `'${ch}' matches '${popped}' at the top of the stack! Both cancel each other out and leave the stack.`,
        intermediateText: `stack.pop() === '${popped}' matches '${ch}'. Remaining depth = ${stack.length}.`,
        advancedText: `Reduce pair ('${popped}', '${ch}') cleanly in O(1).`,
        activeCodeLines: [4],
        state: {
          variant: "valid-parens",
          tokens,
          currentIndex: i,
          stack: [...stack],
          comparingTop: true,
          matchStatus: "ok",
          pairLabel: `'${popped}' + '${ch}' matched`,
        },
        highlights: [{ id: `tok-${i}`, role: "success" }],
        variables: { i, matched: `${popped}${ch}`, remainingStack: stack.length },
        metrics: { operations: i + 1 },
      });
    }
  }

  const valid = stack.length === 0;
  steps.push({
    stepIndex: steps.length,
    title: valid ? "All Brackets Balanced (true)" : "Unclosed Brackets Left (false)",
    explanation: valid
      ? "Every opening bracket found its partner and the stack is completely empty. Return true!"
      : `Reached the end of the string, but ${stack.length} opening bracket(s) never closed. Return false.`,
    beginnerText: valid
      ? "Every single bracket closed in the right order and our stack is empty. Valid!"
      : `Finished scanning, but ${stack.join(", ")} are still waiting on the stack without closers. Invalid!`,
    intermediateText: `Final check stack.length === 0 -> ${String(valid)}.`,
    advancedText: `Termination check: residual unclosed stack length = ${stack.length} -> ${String(valid)}.`,
    activeCodeLines: [6],
    state: {
      variant: "valid-parens",
      tokens,
      currentIndex: null,
      stack: [...stack],
      comparingTop: false,
      matchStatus: valid ? "ok" : "mismatch",
      pairLabel: valid ? "Valid (Empty Stack)" : "Unclosed brackets remain",
    },
    highlights: tokens.map((_, idx) => ({
      id: `tok-${idx}`,
      role: valid ? "success" : "dim",
    })),
    variables: { valid, remaining: stack.length },
    metrics: { operations: tokens.length },
  });

  return {
    id: "valid-parentheses",
    label: "LIFO Stack Matcher O(n)",
    complexity: { time: "O(n)", space: "O(n)" },
    code: [
      "const stack = [];",
      "for (const ch of s) {",
      "  if ('([{'.includes(ch)) stack.push(ch);",
      "  else if (stack.pop() !== pairs[ch]) return false;",
      "}",
      "return stack.length === 0;",
    ],
    steps,
  };
}

export function generateLongestSubstringTrace(
  rawStr: string
): VisualTrace<CharWindowStepState> {
  const s = (rawStr.trim() || "abcabcbb").slice(0, 14);
  const chars = s.split("");
  const lastSeen = new Map<string, number>();
  const steps: VisualStep<CharWindowStepState>[] = [];

  let left = 0;
  let bestLen = 0;
  let bestRange: [number, number] = [0, 0];

  for (let right = 0; right < chars.length; right++) {
    const ch = chars[right];
    const prevIdx = lastSeen.get(ch);
    const hasDup = prevIdx !== undefined && prevIdx >= left;

    if (hasDup && prevIdx !== undefined) {
      // Show collision BEFORE moving left
      steps.push({
        stepIndex: steps.length,
        title: `Duplicate '${ch}' collides with index ${prevIdx}!`,
        explanation: `'${ch}' at index ${right} already sits inside our window at index ${prevIdx}. We must slide the left wall past index ${prevIdx}.`,
        beginnerText: `Hold on! We already have a '${ch}' inside our window at position ${prevIdx}. Two identical letters aren't allowed, so slide the left side to position ${prevIdx + 1}!`,
        intermediateText: `Collision on '${ch}': lastSeen[${prevIdx}] >= left (${left}). Shrink left to ${prevIdx + 1}.`,
        advancedText: `Window invariant violated on '${ch}'; jump L ← ${prevIdx} + 1 directly instead of incrementing step-by-step.`,
        activeCodeLines: [3, 4],
        state: {
          variant: "longest-substring",
          chars,
          left,
          right,
          activeSet: chars.slice(left, right),
          duplicateIndex: prevIdx,
          bestRange: [...bestRange],
          bestLen,
        },
        highlights: [
          { id: `ch-${prevIdx}`, role: "error" },
          { id: `ch-${right}`, role: "mutate" },
        ],
        variables: { left, right, char: ch, collidedAt: prevIdx, bestLen },
        metrics: { operations: steps.length + 1 },
      });

      left = prevIdx + 1;
    }

    lastSeen.set(ch, right);
    const curLen = right - left + 1;
    const improved = curLen > bestLen;
    if (improved) {
      bestLen = curLen;
      bestRange = [left, right];
    }

    steps.push({
      stepIndex: steps.length,
      title: improved
        ? `Unique Window "${chars.slice(left, right + 1).join("")}" (New Best = ${bestLen})`
        : `Window [${left}..${right}] Length = ${curLen}`,
      explanation: `Add '${ch}' to the active window. All ${curLen} characters inside "${chars.slice(left, right + 1).join("")}" are unique!`,
      beginnerText: improved
        ? `No duplicates! Our window "${chars.slice(left, right + 1).join("")}" has ${curLen} unique letters — our longest streak yet!`
        : `Include '${ch}': active window is "${chars.slice(left, right + 1).join("")}" (length ${curLen}, best stays ${bestLen}).`,
      intermediateText: `Unique invariant restored on [${left}..${right}], len = ${curLen}, bestLen = ${bestLen}.`,
      advancedText: `Substring s[${left}..${right}] contains distinct symbols; update max length = ${bestLen}.`,
      activeCodeLines: [5, 6],
      state: {
        variant: "longest-substring",
        chars,
        left,
        right,
        activeSet: chars.slice(left, right + 1),
        duplicateIndex: null,
        bestRange: [...bestRange],
        bestLen,
      },
      highlights: [{ id: `ch-${right}`, role: improved ? "success" : "active" }],
      variables: {
        left,
        right,
        window: chars.slice(left, right + 1).join(""),
        curLen,
        bestLen,
      },
      metrics: { operations: steps.length + 1 },
    });
  }

  return {
    id: "longest-substring-window",
    label: "Sliding Character Window O(n)",
    complexity: { time: "O(n)", space: "O(min(n, Σ))" },
    code: [
      "const seen = new Map(); let l = 0, best = 0;",
      "for (let r = 0; r < s.length; r++) {",
      "  if (seen.has(s[r]) && seen.get(s[r]) >= l)",
      "    l = seen.get(s[r]) + 1;",
      "  seen.set(s[r], r);",
      "  best = Math.max(best, r - l + 1);",
      "}",
    ],
    steps,
  };
}
