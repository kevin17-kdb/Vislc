// Original implementations for algorithms with only a Python reference.
export const extraSolutions: Partial<Record<number, {cpp:string; java:string}>> = {
  3470: {
    cpp: `class Solution {
public:
    vector<int> permute(int n, long long k) {
        vector<int> result;
        vector<bool> used(n + 1);
        int parity = n % 2 ? 1 : -1;
        for (int left = n; left > 0; --left) {
            long long block = 1;
            for (int i = 2; i < left && block < k; ++i)
                block = block > k / ((i + 1) / 2)
                    ? k : block * ((i + 1) / 2);
            int x = 1;
            for (; x <= n; ++x) {
                if (used[x] || (parity >= 0 && x % 2 != parity))
                    continue;
                if (k <= block) break;
                k -= block;
            }
            if (x > n) return {};
            used[x] = true;
            result.push_back(x);
            parity = 1 - x % 2;
        }
        return result;
    }
};`,
    java: `class Solution {
    public int[] permute(int n, long k) {
        int[] result = new int[n];
        boolean[] used = new boolean[n + 1];
        int parity = n % 2 == 1 ? 1 : -1;
        for (int pos = 0; pos < n; pos++) {
            long block = 1;
            for (int i = 2; i < n - pos && block < k; i++) {
                int factor = (i + 1) / 2;
                block = block > k / factor ? k : block * factor;
            }
            int x = 1;
            for (; x <= n; x++) {
                if (used[x] || (parity >= 0 && x % 2 != parity))
                    continue;
                if (k <= block) break;
                k -= block;
            }
            if (x > n) return new int[0];
            used[x] = true;
            result[pos] = x;
            parity = 1 - x % 2;
        }
        return result;
    }
}`,
  },
  3538: {
    cpp: `class Solution {
public:
    int minTravelTime(int l, int n, int k,
                      vector<int>& position, vector<int>& time) {
        const int inf = 1000000000;
        vector<vector<vector<int>>> dp(n, vector<vector<int>>(
            k + 1, vector<int>(k + 1, inf)));
        dp[0][0][0] = 0;
        for (int i = 0; i < n - 1; ++i) {
            for (int used = 0; used <= k; ++used) {
                int rate = 0;
                for (int gap = 0; gap <= min(i, used); ++gap) {
                    rate += time[i - gap];
                    int cost = dp[i][used][gap];
                    if (cost == inf) continue;
                    for (int skip = 0; skip + used <= k && i + skip + 1 < n; ++skip) {
                        int j = i + skip + 1;
                        int& best = dp[j][used + skip][skip];
                        best = min(best, cost + (position[j] - position[i]) * rate);
                    }
                }
            }
        }
        return *min_element(dp[n-1][k].begin(), dp[n-1][k].end());
    }
};`,
    java: `class Solution {
    public int minTravelTime(int l, int n, int k, int[] position, int[] time) {
        final int inf = 1_000_000_000;
        int[][][] dp = new int[n][k + 1][k + 1];
        for (int[][] row : dp)
            for (int[] costs : row) java.util.Arrays.fill(costs, inf);
        dp[0][0][0] = 0;
        for (int i = 0; i < n - 1; i++) {
            for (int used = 0; used <= k; used++) {
                int rate = 0;
                for (int gap = 0; gap <= Math.min(i, used); gap++) {
                    rate += time[i - gap];
                    int cost = dp[i][used][gap];
                    if (cost == inf) continue;
                    for (int skip = 0; skip + used <= k && i + skip + 1 < n; skip++) {
                        int j = i + skip + 1;
                        int[] next = dp[j][used + skip];
                        next[skip] = Math.min(next[skip],
                            cost + (position[j] - position[i]) * rate);
                    }
                }
            }
        }
        return java.util.Arrays.stream(dp[n-1][k]).min().getAsInt();
    }
}`,
  },
};
