import { describe, expect, it } from "vitest";
import * as sol from "@/lib/leetcode/verifiedSolutions";
import {
  generateCommonPrefixTrace,
  generateLongestPalindromeTrace,
  generateMinStackTrace,
  generateRemoveNthNodeTrace,
  generateReverseIntegerTrace,
  generateSpiralMatrixTrace,
  generateTrieBuildTrace,
} from "@/lib/algorithms/batch4TracesA";
import {
  generateBacktrackingComboOrPermuteTrace,
  generateDedicatedSqlTrace,
  generateJumpGameTrace,
  generateLinkedCycleFloydTrace,
  generateLisTailsTrace,
  generateMinWindowSubstringTrace,
  generateSlidingWindowMaxDequeTrace,
  generateSudokuGridTrace,
  generateTopKFrequentTrace,
} from "@/lib/algorithms/batch4TracesB";

describe("Phase 4 Verified LeetCode Solutions (Batch 4: 75 Total Verified)", () => {
  it("verifies math, Roman numerals, phone keypad & Sudoku solutions", () => {
    expect(sol.reverseInteger32(123)).toBe(321);
    expect(sol.reverseInteger32(-120)).toBe(-21);
    expect(sol.reverseInteger32(1534236469)).toBe(0);

    expect(sol.isPalindromeNumber(121)).toBe(true);
    expect(sol.isPalindromeNumber(-121)).toBe(false);
    expect(sol.isPalindromeNumber(10)).toBe(false);

    expect(sol.romanToIntStr("MCMXCIV")).toBe(1994);
    expect(sol.intToRomanStr(1994)).toBe("MCMXCIV");
    expect(sol.letterCombinationsPhone("23").length).toBe(9);

    const emptyBoard = Array.from({ length: 9 }, () => Array(9).fill("."));
    emptyBoard[0][0] = "5";
    emptyBoard[0][4] = "7";
    expect(sol.validSudokuBoard(emptyBoard)).toBe(true);
    emptyBoard[0][8] = "5";
    expect(sol.validSudokuBoard(emptyBoard)).toBe(false);
  });

  it("verifies hard array, deque, substring, DP & backtracking solutions against edge cases", () => {
    expect(sol.combinationSumList([2, 3, 6, 7], 7)).toEqual([[2, 2, 3], [7]]);
    expect(sol.maxSlidingWindowDeque([1, 3, -1, -3, 5, 3, 6, 7], 3)).toEqual([
      3, 3, 5, 5, 6, 7,
    ]);
    expect(sol.minWindowSubstring("ADOBECODEBANC", "ABC")).toBe("BANC");
    expect(sol.minWindowSubstring("a", "aa")).toBe("");

    const pal = sol.longestPalindromicSubstring("babad");
    expect(["bab", "aba"]).toContain(pal);
    expect(sol.longestPalindromicSubstring("cbbd")).toBe("bb");

    expect(sol.searchInsertPosition([1, 3, 5, 6], 5)).toBe(2);
    expect(sol.searchInsertPosition([1, 3, 5, 6], 2)).toBe(1);
    expect(sol.firstMissingPositiveNum([3, 4, -1, 1])).toBe(2);
    expect(sol.firstMissingPositiveNum([1, 2, 0])).toBe(3);

    expect(sol.decodeWaysDP("226")).toBe(3);
    expect(sol.decodeWaysDP("06")).toBe(0);
    expect(sol.coinChangeWaysTotal(5, [1, 2, 5])).toBe(4);
    expect(sol.mergeKListsSortedArrays([[1, 4, 5], [1, 3, 4], [2, 6]])).toEqual([
      1, 1, 2, 3, 4, 4, 5, 6,
    ]);
  });

  it("validates randomized monotonic deque sliding window against naive O(n*k)", () => {
    for (let trial = 0; trial < 8; trial++) {
      const nums = Array.from({ length: 12 }, (_, idx) => ((idx * 17 + trial * 13) % 41) - 20);
      const k = 3 + (trial % 4);
      const naive: number[] = [];
      for (let i = 0; i <= nums.length - k; i++) {
        naive.push(Math.max(...nums.slice(i, i + k)));
      }
      expect(sol.maxSlidingWindowDeque(nums, k)).toEqual(naive);
    }
  });
});

describe("Phase 4 Dedicated Visualization Traces (Batch 4A & 4B)", () => {
  it("validates Batch 4A visual traces end-to-end", () => {
    const pal = generateLongestPalindromeTrace("babad");
    expect(["bab", "aba"]).toContain(pal.steps[pal.steps.length - 1].state.bestText);

    const rev = generateReverseIntegerTrace(-123);
    expect(rev.steps[rev.steps.length - 1].state.reversed).toBe(-321);

    const pref = generateCommonPrefixTrace("flower, flow, flight");
    expect(pref.steps[pref.steps.length - 1].state.prefix).toBe("fl");

    const rem = generateRemoveNthNodeTrace(["1", "2", "3", "4", "5"], 2);
    expect(rem.steps[rem.steps.length - 1].state.nodes.map((n) => n.value)).toEqual([
      "1", "2", "3", "5",
    ]);

    const spiral = generateSpiralMatrixTrace();
    expect(spiral.steps[spiral.steps.length - 1].state.output).toEqual([
      1, 2, 3, 6, 9, 8, 7, 4, 5,
    ]);

    const minSt = generateMinStackTrace([-2, 0, -3, 4]);
    expect(minSt.steps[minSt.steps.length - 1].state.currentMin).toBe(-3);

    const trie = generateTrieBuildTrace("app, apple, bat");
    expect(trie.steps.length).toBe(3);
  });

  it("validates Batch 4B and SQL traces end-to-end", () => {
    const jmpTrue = generateJumpGameTrace([2, 3, 1, 1, 4]);
    expect(jmpTrue.steps[jmpTrue.steps.length - 1].title).toContain("Can Reach");

    const jmpFalse = generateJumpGameTrace([3, 2, 1, 0, 4]);
    expect(jmpFalse.steps[jmpFalse.steps.length - 1].title).toContain("Stranded");

    const minWin = generateMinWindowSubstringTrace("ADOBECODEBANC", "ABC");
    expect(minWin.steps[minWin.steps.length - 1].variables.best).toBe("BANC");

    const winMax = generateSlidingWindowMaxDequeTrace([1, 3, -1, -3, 5, 3, 6, 7], 3);
    expect(winMax.steps[winMax.steps.length - 1].variables.output).toBe("[3,3,5,5,6,7]");

    const lis = generateLisTailsTrace([10, 9, 2, 5, 3, 7, 101, 18]);
    expect(lis.steps[lis.steps.length - 1].variables.lisLength).toBe(4);

    const topK = generateTopKFrequentTrace([1, 1, 1, 2, 2, 3], 2);
    expect(topK.steps[topK.steps.length - 1].variables.topK).toBe("[1, 2]");

    expect(generateLinkedCycleFloydTrace().steps.length).toBe(3);
    expect(generateBacktrackingComboOrPermuteTrace("phone").steps.length).toBe(2);
    expect(generateSudokuGridTrace().steps.length).toBe(1);
    expect(generateDedicatedSqlTrace("second-highest-salary", "SELECT 200;").steps.length).toBe(1);
    expect(generateDedicatedSqlTrace("rising-temperature", "SELECT id;").steps.length).toBe(1);
    expect(generateDedicatedSqlTrace("rank-scores", "SELECT score;").steps.length).toBe(1);
  });
});
