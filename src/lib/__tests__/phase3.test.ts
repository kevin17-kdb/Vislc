import { describe, expect, it } from "vitest";
import { LEETCODE_PROBLEMS, verifyCatalogIntegrity } from "@/lib/leetcode/problems";
import { buildProblemTrace } from "@/lib/leetcode/problemTraceDispatch";
import { generateTwoSumReferenceTrace } from "@/lib/algorithms/twoSumReference";
import { generateReverseLinkedListTrace } from "@/lib/algorithms/patterns/arrayPatterns";
import {
  generateContainerWaterTrace,
  generateTrappingRainWaterTrace,
} from "@/lib/algorithms/waterProblems";
import {
  generateMergeIntervalsTimelineTrace,
  generateStockProfitTrace,
} from "@/lib/algorithms/stockAndIntervals";
import {
  generateLongestSubstringTrace,
  generateValidParenthesesTrace,
} from "@/lib/algorithms/stackAndSubstring";
import {
  generateIslandsGridTrace,
  generateRottingOrangesTrace,
} from "@/lib/algorithms/gridSimulations";
import {
  generateClimbStairsTrace,
  generateInvertTreeTrace,
  generateThreeSumTrace,
} from "@/lib/algorithms/problemSpecificTraces";
import {
  generateLargestRectangleTrace,
  generateLruCacheTrace,
} from "@/lib/algorithms/batch3AdvancedScenes";
import {
  generateMergeSortedListsTrace,
  generateRotateMatrixTrace,
} from "@/lib/algorithms/batch3LinkedAndMatrix";
import {
  generateAddTwoNumbersTrace,
  generateGenerateParenthesesTrace,
  generateRemoveDuplicatesSortedTrace,
  generateSearchRangeTrace,
  generateSearchRotatedTrace,
} from "@/lib/algorithms/batch3ArrayAndTreeTraces";
import { getBuggyScenarios } from "@/lib/leetcode/buggyDebugger";
import {
  inferPatternFromTitle,
  parseImportedProblemsJson,
} from "@/lib/leetcode/importer";
import * as sol from "@/lib/leetcode/verifiedSolutions";

describe("Phase 3 Catalogue & Trace Integrity", () => {
  it("validates expanded 140+ problem catalogue with zero duplicates or missing fields", () => {
    const check = verifyCatalogIntegrity();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(check.count).toBeGreaterThanOrEqual(140);
  });

  it("builds valid non-empty VisualTraces for every problem in LEETCODE_PROBLEMS", () => {
    for (const p of LEETCODE_PROBLEMS) {
      const dispatched = buildProblemTrace(
        p,
        p.defaultInput,
        p.defaultParam ?? ""
      );
      expect(dispatched.primary.steps.length).toBeGreaterThan(0);
      dispatched.primary.steps.forEach((s, idx) => {
        expect(s.stepIndex).toBe(idx);
      });
    }
  });

  it("imports LeetCode stat_status_pairs and simple JSON arrays cleanly", () => {
    const lcPayload = JSON.stringify({
      stat_status_pairs: [
        {
          stat: {
            frontend_question_id: 2389,
            question__title: "Longest Subsequence With Limited Sum",
            question__title_slug: "longest-subsequence-with-limited-sum",
          },
          difficulty: { level: 1 },
        },
      ],
    });
    const r1 = parseImportedProblemsJson(lcPayload);
    expect(r1.error).toBeUndefined();
    expect(r1.problems.length).toBe(1);
    expect(r1.problems[0].difficulty).toBe("Easy");

    const r2 = parseImportedProblemsJson(
      JSON.stringify([{ id: 9999, title: "Sliding Window Median", difficulty: "Hard" }])
    );
    expect(r2.problems.length).toBe(1);
    expect(r2.problems[0].patternSlug).toBe("sliding-window");
    expect(inferPatternFromTitle("Binary Tree Maximum Width")).toBe("tree-bfs-dfs");
  });

  it("builds all 4 Visual Buggy Debugger scenarios cleanly", () => {
    const scenarios = getBuggyScenarios();
    expect(scenarios.length).toBe(4);
    for (const sc of scenarios) {
      expect(sc.buggyTrace.steps.length).toBeGreaterThan(0);
      expect(sc.fixedTrace.steps.length).toBeGreaterThan(0);
    }
  });
});

describe("Phase 3 Verified TypeScript Solutions", () => {
  it("verifies array, hashing, two-pointer & sliding-window solutions", () => {
    expect(sol.twoSum([3, 3], 6)).toEqual([0, 1]);
    expect(sol.twoSum([3, 2, 4], 6)).toEqual([1, 2]);
    expect(sol.containsDuplicate([1, 2, 3, 1])).toBe(true);
    expect(sol.containsDuplicate([1, 2, 3, 4])).toBe(false);
    expect(sol.isAnagram("anagram", "nagaram")).toBe(true);
    expect(sol.isAnagram("rat", "car")).toBe(false);
    expect(sol.maxProfit([7, 1, 5, 3, 6, 4])).toBe(5);
    expect(sol.maxProfit([7, 6, 4, 3, 1])).toBe(0);
    expect(sol.twoSumSorted([2, 7, 11, 15], 9)).toEqual([1, 2]);
    expect(sol.threeSum([-1, 0, 1, 2, -1, -4])).toEqual([
      [-1, -1, 2],
      [-1, 0, 1],
    ]);
    expect(sol.maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7])).toBe(49);
    expect(sol.trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])).toBe(6);
    expect(sol.productExceptSelf([1, 2, 3, 4])).toEqual([24, 12, 8, 6]);
    expect(sol.maxSubArray([-5, -2, -8, -4])).toBe(-2);
    expect(
      sol.mergeIntervals([
        [1, 3],
        [2, 6],
        [8, 10],
        [15, 18],
      ])
    ).toEqual([
      [1, 6],
      [8, 10],
      [15, 18],
    ]);
    expect(sol.lengthOfLongestSubstring("abcabcbb")).toBe(3);
    expect(sol.minSubArrayLen(7, [2, 3, 1, 2, 4, 3])).toBe(2);
    expect(sol.minWindow("ADOBECODEBANC", "ABC")).toBe("BANC");
  });

  it("verifies binary search, stack, LRU, heap, graph & DP solutions", () => {
    expect(sol.binarySearch([-1, 0, 3, 5, 9, 12], 9)).toBe(4);
    expect(sol.searchRotated([4, 5, 6, 7, 0, 1, 2], 0)).toBe(4);
    expect(sol.minEatingSpeed([3, 6, 7, 11], 8)).toBe(4);
    expect(sol.findMedianSortedArrays([1, 3], [2])).toBe(2);
    expect(sol.findMedianSortedArrays([1, 2], [3, 4])).toBe(2.5);
    expect(sol.isValidParentheses("({[]})")).toBe(true);
    expect(sol.isValidParentheses("([)]")).toBe(false);
    expect(sol.dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])).toEqual([
      1, 1, 4, 2, 1, 1, 0, 0,
    ]);
    expect(sol.largestRectangleArea([2, 1, 5, 6, 2, 3])).toBe(10);

    const cache = new sol.LRUCache(2);
    cache.put(1, 1);
    cache.put(2, 2);
    expect(cache.get(1)).toBe(1);
    cache.put(3, 3);
    expect(cache.get(2)).toBe(-1);

    expect(sol.findKthLargest([3, 2, 1, 5, 6, 4], 2)).toBe(5);
    expect(sol.topKFrequent([1, 1, 1, 2, 2, 3], 2)).toEqual([1, 2]);
    expect(
      sol.numIslands([
        ["1", "1", "0", "0"],
        ["1", "1", "0", "0"],
        ["0", "0", "1", "0"],
        ["0", "0", "0", "1"],
      ])
    ).toBe(3);
    expect(sol.canFinish(2, [[1, 0]])).toBe(true);
    expect(
      sol.canFinish(2, [
        [1, 0],
        [0, 1],
      ])
    ).toBe(false);
    expect(sol.coinChange([1, 3, 4], 6)).toBe(2);
    expect(sol.coinChange([2], 3)).toBe(-1);
    expect(sol.longestCommonSubsequence("ABCBDAB", "BDCABA")).toBe(4);
    expect(sol.subarraySum([1, 2, 3, -2, 5], 3)).toBe(4);
    expect(sol.lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18])).toBe(4);
    expect(sol.canPartition([1, 5, 11, 5])).toBe(true);
    expect(sol.strStrKmp("ABABDABACDABABCABAB", "ABABCABAB")).toBe(10);
    expect(sol.searchRange([5, 7, 7, 8, 8, 10], 8)).toEqual([3, 4]);
  });

  it("generates accurate multi-phase Two Sum reference traces for all cases", () => {
    const tClassic = generateTwoSumReferenceTrace([2, 7, 11, 15], 9);
    const finalClassic = tClassic.steps[tClassic.steps.length - 1];
    expect(finalClassic.state.phase).toBe("extract-result");
    expect(finalClassic.state.outputIndices).toEqual([0, 1]);

    const tDup = generateTwoSumReferenceTrace([3, 3], 6);
    expect(tDup.steps[tDup.steps.length - 1].state.outputIndices).toEqual([0, 1]);

    const tNeg = generateTwoSumReferenceTrace([-3, 4, 3, 90], 0);
    expect(tNeg.steps[tNeg.steps.length - 1].state.outputIndices).toEqual([0, 2]);

    const tNoMatch = generateTwoSumReferenceTrace([1, 5, 8, 12], 25);
    const finalNo = tNoMatch.steps[tNoMatch.steps.length - 1];
    expect(finalNo.state.phase).toBe("no-match");
    expect(finalNo.state.outputIndices).toEqual([]);
  });

  it("generates accurate Reverse Linked List link-direction flips", () => {
    const trace = generateReverseLinkedListTrace(["10", "20", "30"]);
    expect(trace.steps[0].state.linkDirections).toEqual(["right", "right", "right"]);
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.linkDirections).toEqual(["left", "left", "left"]);
    expect(last.state.pointers?.[0]).toEqual({ nodeId: "n-2", label: "prev" });
  });

  it("verifies Batch 2 extended TypeScript solutions across all edge cases", () => {
    expect(sol.isValidParentheses("([{}])")).toBe(true);
    expect(sol.isValidParentheses("(]")).toBe(false);
    expect(sol.dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])).toEqual([1, 1, 4, 2, 1, 1, 0, 0]);
    expect(sol.evalRPN(["2", "1", "+", "3", "*"])).toBe(9);
    expect(sol.largestRectangleArea([2, 1, 5, 6, 2, 3])).toBe(10);
    expect(sol.searchRotated([4, 5, 6, 7, 0, 1, 2], 0)).toBe(4);
    expect(sol.findMinRotated([3, 4, 5, 1, 2])).toBe(1);
    expect(sol.insertInterval([[1, 3], [6, 9]], [2, 5])).toEqual([[1, 5], [6, 9]]);
    expect(sol.eraseOverlapIntervals([[1, 2], [2, 3], [3, 4], [1, 3]])).toBe(1);
    expect(sol.climbStairs(5)).toBe(8);
    expect(sol.rob([2, 7, 9, 3, 1])).toBe(12);
    expect(sol.uniquePaths(3, 7)).toBe(28);
    expect(sol.maxProduct([2, 3, -2, 4])).toBe(6);
    expect(sol.orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]])).toBe(4);
    expect(sol.orangesRotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]])).toBe(-1);
    expect(sol.singleNumber([4, 1, 2, 1, 2])).toBe(4);
    expect(sol.hammingWeight(11)).toBe(3);
    expect(sol.groupAnagrams(["eat", "tea", "tan"]).length).toBe(2);
    expect(sol.productExceptSelfVerified([1, 2, 3, 4])).toEqual([24, 12, 8, 6]);
    expect(sol.longestConsecutive([100, 4, 200, 1, 3, 2])).toBe(4);
    expect(sol.canJump([2, 3, 1, 1, 4])).toBe(true);
    expect(sol.canJump([3, 2, 1, 0, 4])).toBe(false);
    expect(sol.jumpGameII([2, 3, 1, 1, 4])).toBe(2);
    expect(sol.subsets([1, 2, 3]).length).toBe(8);
    expect(sol.permute([1, 2, 3]).length).toBe(6);
  });

  it("verifies problem-specific specialized trace outputs match solutions", () => {
    const water = generateContainerWaterTrace([1, 8, 6, 2, 5, 4, 8, 3, 7]);
    expect(water.steps[water.steps.length - 1].state.bestWater).toBe(49);

    const rain = generateTrappingRainWaterTrace([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]);
    expect(rain.steps[rain.steps.length - 1].state.currentValue).toBe(6);

    const stock = generateStockProfitTrace([7, 1, 5, 3, 6, 4]);
    expect(stock.steps[stock.steps.length - 1].state.bestProfit).toBe(5);

    const iv = generateMergeIntervalsTimelineTrace("8-10, 1-3, 2-6, 15-18");
    expect(iv.steps[iv.steps.length - 1].state.merged.map((m) => [m.start, m.end])).toEqual([
      [1, 6],
      [8, 10],
      [15, 18],
    ]);

    const parensOk = generateValidParenthesesTrace("([{}])");
    expect(parensOk.steps[parensOk.steps.length - 1].state.matchStatus).toBe("ok");

    const parensBad = generateValidParenthesesTrace("(]");
    expect(parensBad.steps[parensBad.steps.length - 1].state.matchStatus).toBe("mismatch");

    const sub = generateLongestSubstringTrace("abcabcbb");
    expect(sub.steps[sub.steps.length - 1].state.bestLen).toBe(3);

    const islands = generateIslandsGridTrace();
    expect(islands.steps[islands.steps.length - 1].state.primaryCounter).toBe(3);

    const oranges = generateRottingOrangesTrace();
    expect(oranges.steps[oranges.steps.length - 1].state.primaryCounter).toBe(4);

    const three = generateThreeSumTrace([-1, 0, 1, 2, -1, -4]);
    expect(three.steps.length).toBeGreaterThan(2);

    const stairs = generateClimbStairsTrace(5);
    expect(stairs.steps[stairs.steps.length - 1].variables.totalWays).toBe(8);

    const treeInv = generateInvertTreeTrace();
    expect(treeInv.steps.length).toBe(3);

    const hist = generateLargestRectangleTrace([2, 1, 5, 6, 2, 3]);
    expect(hist.steps[hist.steps.length - 1].state.bestArea).toBe(10);

    const lru = generateLruCacheTrace(2);
    expect(lru.steps[lru.steps.length - 1].state.evictedKey).toBeNull();
    expect(lru.steps.some((s) => s.state.evictedKey === 2)).toBe(true);

    const mergeList = generateMergeSortedListsTrace([1, 2, 4], [1, 3, 4]);
    expect(mergeList.steps[mergeList.steps.length - 1].state.merged).toEqual([1, 1, 2, 3, 4, 4]);

    const rot = generateRotateMatrixTrace();
    expect(rot.steps[rot.steps.length - 1].state.matrix).toEqual([
      [7, 4, 1],
      [8, 5, 2],
      [9, 6, 3],
    ]);

    const add2 = generateAddTwoNumbersTrace([2, 4, 3], [5, 6, 4]);
    expect(add2.steps[add2.steps.length - 1].state.nodes.map((n) => n.value)).toEqual(["7", "0", "8"]);

    const genPar = generateGenerateParenthesesTrace();
    expect(genPar.steps.length).toBe(3);

    const remDup = generateRemoveDuplicatesSortedTrace([0, 0, 1, 1, 2]);
    expect(remDup.steps[remDup.steps.length - 1].variables.k).toBe(3);

    const rotSearch = generateSearchRotatedTrace([4, 5, 6, 7, 0, 1, 2], 0);
    expect(rotSearch.steps[rotSearch.steps.length - 1].variables.mid).toBe(4);

    const rng = generateSearchRangeTrace([5, 7, 7, 8, 8, 10], 8);
    expect(rng.steps[rng.steps.length - 1].variables.result).toBe("[3, 4]");
  });

  it("verifies Batch 3 TypeScript solutions accurately", () => {
    expect(sol.addTwoNumbersDigits([2, 4, 3], [5, 6, 4])).toEqual([7, 0, 8]);
    expect(sol.mergeTwoSortedArrays([1, 2, 4], [1, 3, 4])).toEqual([1, 1, 2, 3, 4, 4]);
    expect(sol.removeDuplicatesSortedArr([0, 0, 1, 1, 2])).toBe(3);
    expect(sol.generateParenthesisList(2)).toEqual(["(())", "()()"]);
    expect(sol.longestCommonPrefixStr(["flower", "flow", "flight"])).toBe("fl");
    expect(sol.rotateImage90([[1, 2], [3, 4]])).toEqual([[3, 1], [4, 2]]);
    expect(sol.spiralOrderMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]])).toEqual([1, 2, 3, 6, 9, 8, 7, 4, 5]);
    expect(sol.wordBreakDP("leetcode", ["leet", "code"])).toBe(true);
    expect(sol.houseRobberII([2, 3, 2])).toBe(3);
    expect(sol.minCostClimbingStairs([10, 15, 20])).toBe(15);
  });
});
