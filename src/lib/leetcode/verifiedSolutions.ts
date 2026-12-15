export function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(nums[i], i);
  }
  return [];
}

export function containsDuplicate(nums: number[]): boolean {
  const seen = new Set<number>();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}

export function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const counts = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    counts[s.charCodeAt(i) - 97]++;
    counts[t.charCodeAt(i) - 97]--;
  }
  return counts.every((c) => c === 0);
}

export function maxProfit(prices: number[]): number {
  let minPrice = Infinity;
  let best = 0;
  for (const p of prices) {
    minPrice = Math.min(minPrice, p);
    best = Math.max(best, p - minPrice);
  }
  return best;
}

export function twoSumSorted(numbers: number[], target: number): number[] {
  let l = 0;
  let r = numbers.length - 1;
  while (l < r) {
    const s = numbers[l] + numbers[r];
    if (s === target) return [l + 1, r + 1];
    if (s < target) l++;
    else r--;
  }
  return [];
}

export function threeSum(nums: number[]): number[][] {
  const arr = [...nums].sort((a, b) => a - b);
  const res: number[][] = [];
  for (let i = 0; i < arr.length - 2; i++) {
    if (i > 0 && arr[i] === arr[i - 1]) continue;
    let l = i + 1;
    let r = arr.length - 1;
    while (l < r) {
      const sum = arr[i] + arr[l] + arr[r];
      if (sum === 0) {
        res.push([arr[i], arr[l++], arr[r--]]);
        while (l < r && arr[l] === arr[l - 1]) l++;
        while (l < r && arr[r] === arr[r + 1]) r--;
      } else if (sum < 0) l++;
      else r--;
    }
  }
  return res;
}

export function maxArea(height: number[]): number {
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(height[l], height[r]));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}

export function trap(height: number[]): number {
  let l = 0;
  let r = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  while (l < r) {
    if (height[l] <= height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l++];
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r--];
    }
  }
  return water;
}

export function productExceptSelf(nums: number[]): number[] {
  const out = new Array(nums.length).fill(1);
  let pref = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = pref;
    pref *= nums[i];
  }
  let suff = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] *= suff;
    suff *= nums[i];
  }
  return out;
}

export function maxSubArray(nums: number[]): number {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}

export function mergeIntervals(intervals: number[][]): number[][] {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const res: number[][] = [[...sorted[0]]];
  for (let i = 1; i < sorted.length; i++) {
    const last = res[res.length - 1];
    if (sorted[i][0] <= last[1]) last[1] = Math.max(last[1], sorted[i][1]);
    else res.push([...sorted[i]]);
  }
  return res;
}

export function lengthOfLongestSubstring(s: string): number {
  const last = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let r = 0; r < s.length; r++) {
    if (last.has(s[r])) left = Math.max(left, last.get(s[r])! + 1);
    last.set(s[r], r);
    best = Math.max(best, r - left + 1);
  }
  return best;
}

export function minSubArrayLen(target: number, nums: number[]): number {
  let l = 0;
  let sum = 0;
  let best = Infinity;
  for (let r = 0; r < nums.length; r++) {
    sum += nums[r];
    while (sum >= target) {
      best = Math.min(best, r - l + 1);
      sum -= nums[l++];
    }
  }
  return best === Infinity ? 0 : best;
}

export function minWindow(s: string, t: string): string {
  if (!t || s.length < t.length) return "";
  const need = new Map<string, number>();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  const win = new Map<string, number>();
  let have = 0;
  const req = need.size;
  let l = 0;
  let bestLen = Infinity;
  let bestStart = 0;
  for (let r = 0; r < s.length; r++) {
    const c = s[r];
    win.set(c, (win.get(c) ?? 0) + 1);
    if (need.has(c) && win.get(c) === need.get(c)) have++;
    while (have === req) {
      if (r - l + 1 < bestLen) {
        bestLen = r - l + 1;
        bestStart = l;
      }
      const lc = s[l++];
      win.set(lc, win.get(lc)! - 1);
      if (need.has(lc) && win.get(lc)! < need.get(lc)!) have--;
    }
  }
  return bestLen === Infinity ? "" : s.slice(bestStart, bestStart + bestLen);
}

export function binarySearch(nums: number[], target: number): number {
  let l = 0;
  let r = nums.length - 1;
  while (l <= r) {
    const mid = l + ((r - l) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}

export function searchRotated(nums: number[], target: number): number {
  let l = 0;
  let r = nums.length - 1;
  while (l <= r) {
    const m = l + ((r - l) >> 1);
    if (nums[m] === target) return m;
    if (nums[l] <= nums[m]) {
      if (nums[l] <= target && target < nums[m]) r = m - 1;
      else l = m + 1;
    } else {
      if (nums[m] < target && target <= nums[r]) l = m + 1;
      else r = m - 1;
    }
  }
  return -1;
}

export function minEatingSpeed(piles: number[], h: number): number {
  let l = 1;
  let r = Math.max(...piles);
  while (l < r) {
    const mid = l + ((r - l) >> 1);
    const hrs = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
    if (hrs <= h) r = mid;
    else l = mid + 1;
  }
  return l;
}

export function findMedianSortedArrays(a: number[], b: number[]): number {
  if (a.length > b.length) return findMedianSortedArrays(b, a);
  const m = a.length;
  const n = b.length;
  const half = (m + n + 1) >> 1;
  let l = 0;
  let r = m;
  while (l <= r) {
    const i = (l + r) >> 1;
    const j = half - i;
    const aL = i > 0 ? a[i - 1] : -Infinity;
    const aR = i < m ? a[i] : Infinity;
    const bL = j > 0 ? b[j - 1] : -Infinity;
    const bR = j < n ? b[j] : Infinity;
    if (aL <= bR && bL <= aR) {
      return (m + n) % 2 === 1
        ? Math.max(aL, bL)
        : (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
    }
    if (aL > bR) r = i - 1;
    else l = i + 1;
  }
  return 0;
}

export function isValidParentheses(s: string): boolean {
  const pair: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const st: string[] = [];
  for (const ch of s) {
    if (ch in pair) {
      if (st.pop() !== pair[ch]) return false;
    } else st.push(ch);
  }
  return st.length === 0;
}

export function dailyTemperatures(t: number[]): number[] {
  const ans = new Array(t.length).fill(0);
  const st: number[] = [];
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[i] > t[st[st.length - 1]]) {
      const idx = st.pop()!;
      ans[idx] = i - idx;
    }
    st.push(i);
  }
  return ans;
}

export function largestRectangleArea(heights: number[]): number {
  const st: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const cur = i === heights.length ? 0 : heights[i];
    while (st.length && cur < heights[st[st.length - 1]]) {
      const h = heights[st.pop()!];
      const w = st.length ? i - st[st.length - 1] - 1 : i;
      best = Math.max(best, h * w);
    }
    st.push(i);
  }
  return best;
}

export class LRUCache {
  private map = new Map<number, number>();
  constructor(private cap: number) {}
  get(key: number): number {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key)!;
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  put(key: number, value: number): void {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.cap) {
      const oldest = this.map.keys().next().value!;
      this.map.delete(oldest);
    }
  }
}

export function findKthLargest(nums: number[], k: number): number {
  const sorted = [...nums].sort((a, b) => b - a);
  return sorted[k - 1];
}

export function topKFrequent(nums: number[], k: number): number[] {
  const freq = new Map<number, number>();
  for (const x of nums) freq.set(x, (freq.get(x) ?? 0) + 1);
  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, c] of freq) buckets[c].push(num);
  const res: number[] = [];
  for (let c = buckets.length - 1; c >= 0 && res.length < k; c--) {
    for (const num of buckets[c]) {
      res.push(num);
      if (res.length === k) break;
    }
  }
  return res;
}

export function numIslands(grid: string[][]): number {
  const copy = grid.map((r) => [...r]);
  const m = copy.length;
  const n = copy[0]?.length ?? 0;
  let count = 0;
  const dfs = (r: number, c: number) => {
    if (r < 0 || c < 0 || r >= m || c >= n || copy[r][c] !== "1") return;
    copy[r][c] = "0";
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  };
  for (let r = 0; r < m; r++)
    for (let c = 0; c < n; c++)
      if (copy[r][c] === "1") {
        count++;
        dfs(r, c);
      }
  return count;
}

export function canFinish(n: number, prereqs: number[][]): boolean {
  const indeg = new Array(n).fill(0);
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [c, p] of prereqs) {
    adj[p].push(c);
    indeg[c]++;
  }
  const q: number[] = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
  let done = 0;
  while (q.length) {
    const u = q.shift()!;
    done++;
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return done === n;
}

export function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let x = 1; x <= amount; x++) {
    for (const c of coins) if (x - c >= 0) dp[x] = Math.min(dp[x], 1 + dp[x - c]);
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}

export function longestCommonSubsequence(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? 1 + dp[i - 1][j - 1]
          : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

export function subarraySum(nums: number[], k: number): number {
  const map = new Map<number, number>([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const x of nums) {
    sum += x;
    count += map.get(sum - k) ?? 0;
    map.set(sum, (map.get(sum) ?? 0) + 1);
  }
  return count;
}

export function lengthOfLIS(nums: number[]): number {
  const tails: number[] = [];
  for (const x of nums) {
    let l = 0;
    let r = tails.length;
    while (l < r) {
      const m = (l + r) >> 1;
      if (tails[m] < x) l = m + 1;
      else r = m;
    }
    tails[l] = x;
  }
  return tails.length;
}

export function canPartition(nums: number[]): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const x of nums)
    for (let s = target; s >= x; s--) dp[s] = dp[s] || dp[s - x];
  return dp[target];
}

export function strStrKmp(text: string, pat: string): number {
  if (!pat) return 0;
  const lps = new Array(pat.length).fill(0);
  for (let i = 1, len = 0; i < pat.length; ) {
    if (pat[i] === pat[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else lps[i++] = 0;
  }
  for (let i = 0, j = 0; i < text.length; ) {
    if (text[i] === pat[j]) {
      i++;
      j++;
      if (j === pat.length) return i - j;
    } else if (j > 0) j = lps[j - 1];
    else i++;
  }
  return -1;
}

export function searchRange(nums: number[], target: number): number[] {
  const bound = (leftBias: boolean) => {
    let l = 0;
    let r = nums.length - 1;
    let ans = -1;
    while (l <= r) {
      const m = (l + r) >> 1;
      if (nums[m] === target) {
        ans = m;
        if (leftBias) r = m - 1;
        else l = m + 1;
      } else if (nums[m] < target) l = m + 1;
      else r = m - 1;
    }
    return ans;
  };
  return [bound(true), bound(false)];
}

/* ---------- Batch 2: Expanded Verified Algorithms (Stacks, Intervals, Rotated Binary Search, DP, Graphs, Bits) ---------- */

export function canJump(nums: number[]): boolean {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}

export function jumpGameII(nums: number[]): number {
  let jumps = 0;
  let end = 0;
  let farthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === end) {
      jumps++;
      end = farthest;
    }
  }
  return jumps;
}

export function evalRPN(tokens: string[]): number {
  const stack: number[] = [];
  for (const t of tokens) {
    if (t === "+" || t === "-" || t === "*" || t === "/") {
      const b = stack.pop()!;
      const a = stack.pop()!;
      if (t === "+") stack.push(a + b);
      else if (t === "-") stack.push(a - b);
      else if (t === "*") stack.push(a * b);
      else stack.push(Math.trunc(a / b));
    } else {
      stack.push(Number(t));
    }
  }
  return stack[0] ?? 0;
}

export function subsets(nums: number[]): number[][] {
  const res: number[][] = [[]];
  for (const x of nums) {
    const curLen = res.length;
    for (let i = 0; i < curLen; i++) {
      res.push([...res[i], x]);
    }
  }
  return res;
}

export function permute(nums: number[]): number[][] {
  const res: number[][] = [];
  const used = new Array(nums.length).fill(false);
  const path: number[] = [];
  const dfs = () => {
    if (path.length === nums.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      dfs();
      path.pop();
      used[i] = false;
    }
  };
  dfs();
  return res;
}

export function findMinRotated(nums: number[]): number {
  let l = 0;
  let r = nums.length - 1;
  while (l < r) {
    const m = (l + r) >> 1;
    if (nums[m] > nums[r]) l = m + 1;
    else r = m;
  }
  return nums[l];
}

export function insertInterval(intervals: number[][], newInterval: number[]): number[][] {
  const res: number[][] = [];
  let [ns, ne] = newInterval;
  let placed = false;
  for (const [s, e] of intervals) {
    if (e < ns) res.push([s, e]);
    else if (s > ne) {
      if (!placed) {
        res.push([ns, ne]);
        placed = true;
      }
      res.push([s, e]);
    } else {
      ns = Math.min(ns, s);
      ne = Math.max(ne, e);
    }
  }
  if (!placed) res.push([ns, ne]);
  return res;
}

export function eraseOverlapIntervals(intervals: number[][]): number {
  if (intervals.length === 0) return 0;
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let removals = 0;
  let prevEnd = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i][0] < prevEnd) removals++;
    else prevEnd = sorted[i][1];
  }
  return removals;
}

export function climbStairs(n: number): number {
  if (n <= 2) return n;
  let a = 1;
  let b = 2;
  for (let i = 3; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}

export function rob(nums: number[]): number {
  let prev2 = 0;
  let prev1 = 0;
  for (const x of nums) {
    const next = Math.max(prev1, prev2 + x);
    prev2 = prev1;
    prev1 = next;
  }
  return prev1;
}

export function uniquePaths(m: number, n: number): number {
  const dp = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) dp[c] += dp[c - 1];
  }
  return dp[n - 1];
}

export function maxProduct(nums: number[]): number {
  let curMax = nums[0];
  let curMin = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    if (x < 0) [curMax, curMin] = [curMin, curMax];
    curMax = Math.max(x, curMax * x);
    curMin = Math.min(x, curMin * x);
    best = Math.max(best, curMax);
  }
  return best;
}

export function orangesRotting(grid: number[][]): number {
  const g = grid.map((r) => [...r]);
  const rows = g.length;
  const cols = g[0].length;
  let q: [number, number][] = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) q.push([r, c]);
      if (g[r][c] === 1) fresh++;
    }
  }
  let mins = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (q.length > 0 && fresh > 0) {
    const nq: [number, number][] = [];
    for (const [r, c] of q) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          nq.push([nr, nc]);
        }
      }
    }
    if (nq.length === 0) break;
    mins++;
    q = nq;
  }
  return fresh === 0 ? mins : -1;
}

export function singleNumber(nums: number[]): number {
  let ans = 0;
  for (const x of nums) ans ^= x;
  return ans;
}

export function hammingWeight(n: number): number {
  let count = 0;
  let v = n >>> 0;
  while (v !== 0) {
    v &= v - 1;
    count++;
  }
  return count;
}

export function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const s of strs) {
    const key = s.split("").sort().join("");
    const arr = groups.get(key) ?? [];
    arr.push(s);
    groups.set(key, arr);
  }
  return Array.from(groups.values());
}

export function productExceptSelfVerified(nums: number[]): number[] {
  const out = new Array(nums.length).fill(1);
  let pref = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = pref;
    pref *= nums[i];
  }
  let suff = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] *= suff;
    suff *= nums[i];
  }
  return out;
}

export function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (!set.has(x - 1)) {
      let cur = x;
      while (set.has(cur + 1)) cur++;
      best = Math.max(best, cur - x + 1);
    }
  }
  return best;
}

/* ---------- Batch 3: Expanded Verified Algorithms (Matrices, Two Lists, DP, Math, Palindromes) ---------- */

export function addTwoNumbersDigits(a: number[], b: number[]): number[] {
  const out: number[] = [];
  let carry = 0;
  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen || carry > 0; i++) {
    const sum = (a[i] ?? 0) + (b[i] ?? 0) + carry;
    out.push(sum % 10);
    carry = Math.floor(sum / 10);
  }
  return out;
}

export function mergeTwoSortedArrays(a: number[], b: number[]): number[] {
  const res: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) res.push(a[i++]);
    else res.push(b[j++]);
  }
  while (i < a.length) res.push(a[i++]);
  while (j < b.length) res.push(b[j++]);
  return res;
}

export function removeDuplicatesSortedArr(nums: number[]): number {
  if (nums.length === 0) return 0;
  let w = 1;
  for (let r = 1; r < nums.length; r++) {
    if (nums[r] !== nums[r - 1]) nums[w++] = nums[r];
  }
  return w;
}

export function generateParenthesisList(n: number): string[] {
  const res: string[] = [];
  const dfs = (cur: string, open: number, close: number) => {
    if (cur.length === 2 * n) {
      res.push(cur);
      return;
    }
    if (open < n) dfs(cur + "(", open + 1, close);
    if (close < open) dfs(cur + ")", open, close + 1);
  };
  dfs("", 0, 0);
  return res;
}

export function longestCommonPrefixStr(strs: string[]): string {
  if (strs.length === 0) return "";
  let pref = strs[0];
  for (let i = 1; i < strs.length; i++) {
    while (!strs[i].startsWith(pref)) {
      pref = pref.slice(0, -1);
      if (!pref) return "";
    }
  }
  return pref;
}

export function rotateImage90(matrix: number[][]): number[][] {
  const n = matrix.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
    }
  }
  for (let r = 0; r < n; r++) matrix[r].reverse();
  return matrix;
}

export function spiralOrderMatrix(matrix: number[][]): number[] {
  if (matrix.length === 0) return [];
  const res: number[] = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) res.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) res.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) res.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) res.push(matrix[r][left]);
      left++;
    }
  }
  return res;
}

export function wordBreakDP(s: string, wordDict: string[]): boolean {
  const dict = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && dict.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}

export function houseRobberII(nums: number[]): number {
  if (nums.length === 1) return nums[0];
  const robRange = (l: number, r: number) => {
    let p2 = 0;
    let p1 = 0;
    for (let i = l; i <= r; i++) {
      const next = Math.max(p1, p2 + nums[i]);
      p2 = p1;
      p1 = next;
    }
    return p1;
  };
  return Math.max(robRange(0, nums.length - 2), robRange(1, nums.length - 1));
}

export function minCostClimbingStairs(cost: number[]): number {
  let a = 0;
  let b = 0;
  for (let i = 2; i <= cost.length; i++) {
    const next = Math.min(b + cost[i - 1], a + cost[i - 2]);
    a = b;
    b = next;
  }
  return b;
}

/* ---------- Batch 4: Expanded Verified Algorithms (Math, Backtracking, Monotonic Deque, Strings, Hard Arrays) ---------- */

export function reverseInteger32(x: number): number {
  const INT_MAX = 2147483647;
  const INT_MIN = -2147483648;
  let n = Math.trunc(x);
  let rev = 0;
  while (n !== 0) {
    const pop = n % 10;
    n = Math.trunc(n / 10);
    if (rev > Math.trunc(INT_MAX / 10) || (rev === Math.trunc(INT_MAX / 10) && pop > 7)) return 0;
    if (rev < Math.trunc(INT_MIN / 10) || (rev === Math.trunc(INT_MIN / 10) && pop < -8)) return 0;
    rev = rev * 10 + pop;
  }
  return rev;
}

export function isPalindromeNumber(x: number): boolean {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;
  let num = x;
  let revHalf = 0;
  while (num > revHalf) {
    revHalf = revHalf * 10 + (num % 10);
    num = Math.trunc(num / 10);
  }
  return num === revHalf || num === Math.trunc(revHalf / 10);
}

export function romanToIntStr(s: string): number {
  const val: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    if (i + 1 < s.length && val[s[i]] < val[s[i + 1]]) total -= val[s[i]];
    else total += val[s[i]];
  }
  return total;
}

export function intToRomanStr(num: number): string {
  const table: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let rem = num;
  let out = "";
  for (const [v, sym] of table) {
    while (rem >= v) {
      out += sym;
      rem -= v;
    }
  }
  return out;
}

export function letterCombinationsPhone(digits: string): string[] {
  if (!digits) return [];
  const map: Record<string, string> = {
    "2": "abc", "3": "def", "4": "ghi", "5": "jkl",
    "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
  };
  const res: string[] = [];
  const dfs = (i: number, cur: string) => {
    if (i === digits.length) {
      res.push(cur);
      return;
    }
    for (const ch of map[digits[i]] ?? "") dfs(i + 1, cur + ch);
  };
  dfs(0, "");
  return res;
}

export function validSudokuBoard(board: string[][]): boolean {
  const rows = Array.from({ length: 9 }, () => new Set<string>());
  const cols = Array.from({ length: 9 }, () => new Set<string>());
  const boxes = Array.from({ length: 9 }, () => new Set<string>());
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const ch = board[r][c];
      if (ch === ".") continue;
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      if (rows[r].has(ch) || cols[c].has(ch) || boxes[b].has(ch)) return false;
      rows[r].add(ch);
      cols[c].add(ch);
      boxes[b].add(ch);
    }
  }
  return true;
}

export function combinationSumList(candidates: number[], target: number): number[][] {
  const res: number[][] = [];
  const sorted = [...candidates].sort((a, b) => a - b);
  const path: number[] = [];
  const dfs = (idx: number, rem: number) => {
    if (rem === 0) {
      res.push([...path]);
      return;
    }
    for (let i = idx; i < sorted.length; i++) {
      if (sorted[i] > rem) break;
      path.push(sorted[i]);
      dfs(i, rem - sorted[i]);
      path.pop();
    }
  };
  dfs(0, target);
  return res;
}

export function maxSlidingWindowDeque(nums: number[], k: number): number[] {
  const dq: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    if (dq.length && dq[0] <= i - k) dq.shift();
    while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(nums[dq[0]]);
  }
  return out;
}

export function minWindowSubstring(s: string, t: string): string {
  if (!t || !s) return "";
  const need = new Map<string, number>();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  const have = new Map<string, number>();
  let formed = 0;
  const req = need.size;
  let l = 0;
  let bestLen = Infinity;
  let bestStart = 0;
  for (let r = 0; r < s.length; r++) {
    const c = s[r];
    have.set(c, (have.get(c) ?? 0) + 1);
    if (need.has(c) && have.get(c) === need.get(c)) formed++;
    while (l <= r && formed === req) {
      if (r - l + 1 < bestLen) {
        bestLen = r - l + 1;
        bestStart = l;
      }
      const lc = s[l];
      have.set(lc, have.get(lc)! - 1);
      if (need.has(lc) && have.get(lc)! < need.get(lc)!) formed--;
      l++;
    }
  }
  return bestLen === Infinity ? "" : s.slice(bestStart, bestStart + bestLen);
}

export function longestPalindromicSubstring(s: string): string {
  if (!s) return "";
  let bestStart = 0;
  let bestLen = 1;
  const expand = (l: number, r: number) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l + 1 > bestLen) {
        bestStart = l;
        bestLen = r - l + 1;
      }
      l--;
      r++;
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.slice(bestStart, bestStart + bestLen);
}

export function searchInsertPosition(nums: number[], target: number): number {
  let l = 0;
  let r = nums.length;
  while (l < r) {
    const m = (l + r) >> 1;
    if (nums[m] < target) l = m + 1;
    else r = m;
  }
  return l;
}

export function firstMissingPositiveNum(nums: number[]): number {
  const arr = [...nums];
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    while (arr[i] > 0 && arr[i] <= n && arr[arr[i] - 1] !== arr[i]) {
      const targetIdx = arr[i] - 1;
      [arr[i], arr[targetIdx]] = [arr[targetIdx], arr[i]];
    }
  }
  for (let i = 0; i < n; i++) {
    if (arr[i] !== i + 1) return i + 1;
  }
  return n + 1;
}

export function decodeWaysDP(s: string): number {
  if (!s || s[0] === "0") return 0;
  let prev2 = 1;
  let prev1 = 1;
  for (let i = 1; i < s.length; i++) {
    let cur = s[i] !== "0" ? prev1 : 0;
    const two = Number(s.slice(i - 1, i + 1));
    if (two >= 10 && two <= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

export function coinChangeWaysTotal(amount: number, coins: number[]): number {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const c of coins) {
    for (let s = c; s <= amount; s++) dp[s] += dp[s - c];
  }
  return dp[amount];
}

export function mergeKListsSortedArrays(lists: number[][]): number[] {
  return lists.flat().sort((a, b) => a - b);
}
