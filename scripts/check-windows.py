"""Compile the bundled Vislc C++ window lessons against their guided inputs."""

import json
import subprocess
import tempfile
from pathlib import Path

tests = {
    3: ('lengthOfLongestSubstring("abcabcbb")', 3),
    76: ('minWindow("ADOBECODEBANC","ABC")', '"BANC"'),
    159: ('lengthOfLongestSubstringTwoDistinct("eceba")', 3),
    209: ("minSubArrayLen(7,a)", 2, [2, 3, 1, 2, 4, 3]),
    219: ("containsNearbyDuplicate(a,3)", 1, [1, 2, 3, 1]),
    340: ('lengthOfLongestSubstringKDistinct("eceba",2)', 3),
    424: ('characterReplacement("AABABBA",1)', 4),
    438: ('findAnagrams("cbaebabacd","abc")', "vector<int>({0,6})"),
    485: ("findMaxConsecutiveOnes(a)", 3, [1, 1, 0, 1, 1, 1]),
    567: ('checkInclusion("ab","eidbaooo")', 1),
    643: ("findMaxAverage(a,4)", 12.75, [1, 12, -5, -6, 50, 3]),
    904: ("totalFruit(a)", 4, [1, 2, 1, 3, 3, 2, 2]),
    1004: ("longestOnes(a,2)", 6, [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0]),
    1052: (
        "maxSatisfied(a,b,3)",
        16,
        [1, 0, 1, 2, 1, 1, 7, 5],
        [0, 1, 0, 1, 0, 1, 0, 1],
    ),
    1208: ('equalSubstring("abcd","bcdf",3)', 3),
    1343: ("numOfSubarrays(a,3,4)", 3, [2, 2, 2, 2, 5, 5, 5, 8]),
    1456: ('maxVowels("abciiidef",3)', 3),
    1493: ("longestSubarray(a)", 3, [1, 1, 0, 1]),
    1695: ("maximumUniqueSubarray(a)", 17, [4, 2, 4, 5, 6]),
    1876: ('countGoodSubstrings("xyzzaz")', 1),
    2379: ('minimumRecolors("WBBWWBBWBW",7)', 3),
    2461: ("maximumSubarraySum(a,3)", 15, [1, 5, 4, 2, 9, 9, 9]),
}
lessons = json.loads(Path("src/lib/leetcode/windowSolutions.json").read_text())
assert set(map(int, lessons)) == tests.keys()
source = "#include <bits/stdc++.h>\nusing namespace std;\n"
main = "int main(){\n"
for number, (call, result, *args) in tests.items():
    source += (
        lessons[str(number)]["cpp"].replace("class Solution", f"class S{number}") + "\n"
    )
    main += "{\n"
    for name, values in zip("ab", args):
        main += f"vector<int> {name}={{" + ",".join(map(str, values)) + "};\n"
    main += f"assert(S{number}().{call}=={result});\n}}\n"
main += """
for (int n=1, limit=3; n<=7; n++,limit*=3) {
    for(int mask=0;mask<limit;mask++) {
        vector<int> a(n);
        int val=mask,best=0;
        for(int &x:a){ x=val%3; val/=3; }
        for(int i=0;i<n;i++){
            set<int> types;
            for(int j=i;j<n;j++){
                types.insert(a[j]);
                if(types.size()<=2) best=max(best,j-i+1);
            }
        }
        assert(S904().totalFruit(a)==best);
    }
}
}
"""
with tempfile.TemporaryDirectory() as folder:
    binary = Path(folder) / "check"
    subprocess.run(
        ["g++", "-std=c++17", "-x", "c++", "-", "-o", binary],
        input=source + main,
        text=True,
        check=True,
    )
    subprocess.run([binary], check=True)
print("22 C++ examples and 3,279 Fruit Into Baskets cases passed")
