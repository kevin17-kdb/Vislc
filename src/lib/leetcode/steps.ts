export const presets: Record<number, [string, string]> = {
  904: [
    "1,2,1,3,3,2,2",
    "Collect the longest run containing at most two fruit types.",
  ],
  424: ["AABABBA", "Replace at most one letter to make a uniform substring."],
  567: ["eidbaooo", "Find a permutation of ab."],
  3: ["abcabcbb", "Find the longest substring with no repeated letters."],
  209: [
    "2,3,1,2,4,3",
    "Find the shortest positive window with sum at least 7.",
  ],
  76: ["ADOBECODEBANC", "Find the shortest window covering A, B and C."],
  643: ["1,12,-5,-6,50,3", "Maximize the average of four consecutive values."],
  1456: ["abciiidef", "Maximize the vowel count in three consecutive letters."],
  1004: ["1,1,1,0,0,0,1,1,1,1,0", "Flip at most two zeros."],
  485: ["1,1,0,1,1,1", "Find the longest unbroken run of ones."],
  438: [
    "cbaebabacd",
    "Collect the starting indices of every permutation of abc.",
  ],
  1208: [
    "abcd",
    "Transform abcd to bcdf with total character distance at most 3.",
  ],
  219: ["1,2,3,1", "Find two equal values at most three indices apart."],
  2461: [
    "1,5,4,2,9,9,9",
    "Find the maximum sum of three distinct consecutive values.",
  ],
  1876: ["xyzzaz", "Count three-letter windows containing no repeats."],
  1343: [
    "2,2,2,2,5,5,5,8",
    "Count windows of length 3 whose average is at least 4.",
  ],
  1695: [
    "4,2,4,5,6",
    "Maximize the sum of a subarray with distinct positive values.",
  ],
  1493: ["1,1,0,1", "Allow one zero, then delete exactly one element."],
  159: ["eceba", "Keep at most two distinct characters."],
  340: ["eceba", "Keep at most two distinct characters (k = 2)."],
  1052: [
    "1,0,1,2,1,1,7,5",
    "Recover customers during three minutes. Grumpy minutes are 1, 3, 5 and 7 (zero-based).",
  ],
  2379: ["WBBWWBBWBW", "Minimize white blocks in a window of length 7."],
};
export function trace(id: number, raw = presets[id][0]) {
  const values = raw.includes(",")
    ? raw.split(",").map((s) => s.trim())
    : Array.from(raw);
  const frames: {
    values: string[];
    left: number;
    right: number;
    title: string;
    why: string;
    state: string;
  }[] = [];
  let left = 0,
    right = 0,
    best = [209, 76, 2379].includes(id) ? Infinity : -Infinity,
    answer = "";
  const matches: number[] = [];
  const win = () => values.slice(left, right + 1);
  const count = (s: string) => win().filter((v) => v === s).length;
  const distinct = () => new Set(win()).size;
  const total = () => win().reduce((n, x) => n + Number(x), 0);
  const size = () => right - left + 1;
  const cost = () =>
    win().reduce(
      (n, c, i) => n + Math.abs(c.charCodeAt(0) - "bcdf".charCodeAt(left + i)),
      0,
    );
  const add = (title: string, why: string) => {
    const counts = Array.from(new Set(win()), (x) => x + " × " + count(x)).join(
      "    ",
    );
    frames.push({
      values,
      left,
      right,
      title,
      why,
      state: counts || "Empty window",
    });
  };
  const fixed: Record<number, number> = {
    567: 2,
    643: 4,
    1456: 3,
    438: 3,
    219: 4,
    2461: 3,
    1876: 3,
    1343: 3,
    1052: 3,
    2379: 7,
  };
  const invalid = () => {
    if (fixed[id])
      return size() > fixed[id]
        ? "The window can hold only " + fixed[id] + " positions."
        : "";
    if ([904, 159, 340].includes(id) && distinct() > 2)
      return "Three distinct values need three slots. Only two are available.";
    if ([3, 1695].includes(id) && distinct() < size())
      return "A repeated value breaks uniqueness.";
    if (id === 424 && size() - Math.max(...win().map(count)) > 1)
      return "More than one replacement is needed.";
    if (
      [485, 1004, 1493].includes(id) &&
      count("0") > (id === 485 ? 0 : id === 1493 ? 1 : 2)
    )
      return "The window contains too many zeros.";
    if (id === 1208 && cost() > 3)
      return "Cost " + cost() + " exceeds the budget of 3.";
    return "";
  };
  for (right = 0; right < values.length; right++) {
    add(
      "Include " + values[right],
      "Move the right pointer to index " +
        right +
        ". " +
        (invalid() || "Check whether this window improves the result."),
    );
    while (invalid()) {
      const old = values[left++];
      add(
        "Remove " + old,
        "Advance the left pointer. " +
          (invalid() || "The window is valid again."),
      );
    }
    if (id === 209 || id === 76) {
      while (id === 209 ? total() >= 7 : ["A", "B", "C"].every(count)) {
        if (size() < best) {
          best = size();
          answer = win().join("");
        }
        add(
          "Try a shorter window",
          (id === 209 ? "Sum = " + total() : "All three letters are present") +
            ". Best length = " +
            best +
            ". Remove " +
            values[left] +
            " next.",
        );
        left++;
      }
      continue;
    }
    if (fixed[id] && size() < fixed[id] && id !== 219) continue;
    if ([438, 567, 219, 1876, 1343].includes(id)) {
      const hit =
        id === 219
          ? distinct() < size()
          : id === 1876
            ? distinct() === 3
            : id === 1343
              ? total() >= 12
              : win().sort().join("") === (id === 438 ? "abc" : "ab");
      if (hit) matches.push(left);
      add(
        hit ? "Match found" : "No match",
        hit
          ? "The window satisfies the condition."
          : "Keep scanning for a valid window.",
      );
      if (hit && (id === 567 || id === 219)) break;
      continue;
    }
    let score = size(),
      metric = "Length";
    if (id === 643) {
      score = total() / 4;
      metric = "Average";
    }
    if (id === 1456) {
      score = win().filter((c) => "aeiou".includes(c)).length;
      metric = "Vowels";
    }
    if (id === 2461 || id === 1695) {
      score = distinct() === size() ? total() : 0;
      metric = "Eligible sum";
    }
    if (id === 1493) {
      score--;
      metric = "After deletion";
    }
    if (id === 2379) {
      score = count("W");
      metric = "Recolors";
    }
    if (id === 1052) {
      score =
        10 + win().reduce((n, v, i) => n + ((left + i) % 2 ? Number(v) : 0), 0);
      metric = "Satisfied";
    }
    const better = id === 2379 ? score < best : score > best;
    if (better) best = score;
    add(
      better ? "Update the best" : "Keep the best",
      metric + " = " + score + ". Best so far = " + best + ".",
    );
  }
  right = Math.min(values.length - 1, right);
  const result =
    id === 76
      ? answer || "empty string"
      : id === 438
        ? JSON.stringify(matches)
        : [219, 567].includes(id)
          ? String(matches.length > 0)
          : [1876, 1343].includes(id)
            ? matches.length
            : String(Number.isFinite(best) ? best : 0);
  add(
    "Result · " + result,
    "Compare this result with your prediction. Replay a step to check why the left pointer moved.",
  );
  return frames;
}
