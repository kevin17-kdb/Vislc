type Lesson = {
  idea: string;
  time: string;
  space: string;
  cpp: string;
  python: string;
  java: string;
};

export const coreSolutions: Partial<Record<number, Lesson>> = {
  1: {
    idea: "Look for the complement before saving the current index. This keeps the two indices distinct.",
    time: "O(n) expected",
    space: "O(n)",
    cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); i++) {
            int need = target - nums[i];
            auto it = seen.find(need);
            if (it != seen.end())
                return {it->second, i};
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
    java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer previous = seen.get(target - nums[i]);
            if (previous != null)
                return new int[]{previous, i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
    python: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i, value in enumerate(nums):
            need = target - value
            if need in seen:
                return [seen[need], i]
            seen[value] = i
        return []`,
  },
  42: {
    idea: "Process the side with the lower boundary. The opposite boundary is already high enough to hold that water.",
    time: "O(n)",
    space: "O(1)",
    cpp: `class Solution {
public:
    int trap(vector<int>& height) {
        int l = 0, r = height.size() - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] <= height[r]) {
                leftMax = max(leftMax, height[l]);
                water += leftMax - height[l];
                l++;
            } else {
                rightMax = max(rightMax, height[r]);
                water += rightMax - height[r];
                r--;
            }
        }
        return water;
    }
};`,
    java: `class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] <= height[r]) {
                leftMax = Math.max(leftMax, height[l]);
                water += leftMax - height[l];
                l++;
            } else {
                rightMax = Math.max(rightMax, height[r]);
                water += rightMax - height[r];
                r--;
            }
        }
        return water;
    }
}`,
    python: `class Solution:
    def trap(self, height: list[int]) -> int:
        l, r = 0, len(height) - 1
        left_max = right_max = water = 0
        while l < r:
            if height[l] <= height[r]:
                left_max = max(left_max, height[l])
                water += left_max - height[l]
                l += 1
            else:
                right_max = max(right_max, height[r])
                water += right_max - height[r]
                r -= 1
        return water`,
  },
  198: {
    idea: "At each house, choose the larger of skipping it or taking it with the best total from two houses back.",
    time: "O(n)",
    space: "O(1)",
    cpp: `class Solution {
public:
    int rob(vector<int>& nums) {
        int twoBack = 0, best = 0;
        for (int money : nums) {
            int next = max(best, twoBack + money);
            twoBack = best;
            best = next;
        }
        return best;
    }
};`,
    java: `class Solution {
    public int rob(int[] nums) {
        int twoBack = 0, best = 0;
        for (int money : nums) {
            int next = Math.max(best, twoBack + money);
            twoBack = best;
            best = next;
        }
        return best;
    }
}`,
    python: `class Solution:
    def rob(self, nums: list[int]) -> int:
        two_back = best = 0
        for money in nums:
            two_back, best = best, max(best, two_back + money)
        return best`,
  },
  300: {
    idea: "Keep the smallest possible tail for each length. Replace the first tail at least as large as the incoming number.",
    time: "O(n log n)",
    space: "O(n)",
    cpp: `class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails;
        for (int x : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end())
                tails.push_back(x);
            else
                *it = x;
        }
        return tails.size();
    }
};`,
    java: `class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int length = 0;
        for (int x : nums) {
            int l = 0, r = length;
            while (l < r) {
                int mid = l + (r - l) / 2;
                if (tails[mid] < x) l = mid + 1;
                else r = mid;
            }
            tails[l] = x;
            if (l == length) length++;
        }
        return length;
    }
}`,
    python: `from bisect import bisect_left

class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        tails = []
        for x in nums:
            i = bisect_left(tails, x)
            if i == len(tails):
                tails.append(x)
            else:
                tails[i] = x
        return len(tails)`,
  },
};
