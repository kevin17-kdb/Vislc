// Each scene is derived from one adjustable input. Keep preview state separate
// from the full labs so switching topics doesn't change a learner's progress.
export type Scene = {
  label: string;
  why: string;
  columns: string[];
  rows: (string | number)[][];
  focus: number[];
  bars: [string, number][];
  metric: string;
};
type Experiment = {
  topic: string;
  title: string;
  href: string;
  parameter: string;
  min: number;
  max: number;
  initial: number;
  run: (n: number) => Scene[];
};

const lessons: Experiment[] = [
  {
    topic: "SQL",
    title: "Who survives a LEFT JOIN?",
    href: "/sql",
    parameter: "Minimum salary (thousands)",
    min: 60,
    max: 110,
    initial: 80,
    run(min) {
      const people: [string, number | null, number][] = [
        ["Alice", 10, 95],
        ["Bob", 20, 80],
        ["Cara", 20, 95],
        ["Dan", null, 65],
        ["Eve", 10, 110],
      ];
      const names: Record<number, string> = {
        10: "Infra",
        20: "ML",
        30: "Security",
      };
      const frames: Scene[] = [];
      const rows: Scene["rows"] = [];
      for (const [name, id, salary] of people) {
        const team = id === null ? "NULL" : names[id];
        rows.push([name, id ?? "NULL", team, salary]);
        frames.push({
          label: "Match " + name,
          why:
            id === null
              ? "Dan has no department. LEFT JOIN keeps his row and fills the missing side with NULL."
              : name +
                " has dept_id " +
                id +
                ". The departments table maps that key to " +
                team +
                ".",
          columns: ["Employee", "Key", "Department", "Pay (k)"],
          rows: [...rows],
          focus: [rows.length - 1],
          bars: rows.map((r) => [String(r[0]), Number(r[3])]),
          metric: "Salary (k)",
        });
      }
      const selected = rows.filter((r) => Number(r[3]) >= min);
      frames.push({
        label: "Filter salaries",
        why:
          "WHERE salary ≥ " +
          min +
          "k keeps " +
          selected.length +
          " of the five joined rows. A salary exactly on the boundary qualifies.",
        columns: frames[0].columns,
        rows: selected,
        focus: [],
        bars: selected.map((r) => [String(r[0]), Number(r[3])]),
        metric: "Salary (k)",
      });
      const totals = new Map<string, number>();
      for (const row of selected)
        totals.set(
          String(row[2]),
          (totals.get(String(row[2])) ?? 0) + Number(row[3]),
        );
      frames.push({
        label: "Group and sum",
        why: "GROUP BY creates one row per remaining department. SUM combines the salaries within each group.",
        rows: [...totals],
        columns: ["Department", "Total pay (k)"],
        focus: [],
        bars: [...totals],
        metric: "Payroll (k)",
      });
      return frames;
    },
  },
  {
    topic: "Docker",
    title: "Which layers must rebuild?",
    href: "/cloud-k8s?lab=docker",
    parameter: "First changed layer",
    min: 1,
    max: 4,
    initial: 3,
    run(first) {
      const layers = [
        "FROM node:22",
        "COPY package*.json ./",
        "RUN npm ci",
        "COPY src ./src",
      ];
      const seconds = [8, 1, 24, 2];
      return layers.map((name, i) => {
        const rows = layers.map((layer, j) => [
          layer,
          j > i ? "Waiting" : j + 1 < first ? "Cached" : "Rebuild",
          j <= i && j + 1 >= first ? seconds[j] : 0,
        ]);
        return {
          label: name,
          why:
            i + 1 < first
              ? "The input and parent image match the cached layer. Reuse it."
              : i + 1 === first
                ? "The selected layer changed. Build it again and invalidate the layers above it in this stage."
                : "This instruction has a new parent layer, so it runs again.",
          columns: ["Instruction", "Status", "Seconds"],
          rows,
          focus: [i],
          metric: "Example build time (seconds)",
          bars: rows.map((r, j): [string, number] => [
            "Layer " + (j + 1),
            Number(r[2]),
          ]),
        };
      });
    },
  },
  {
    topic: "Cloud computing",
    title: "Route traffic across availability zones",
    href: "/cloud-k8s?lab=cloud",
    parameter: "Requests per second",
    min: 1,
    max: 30,
    initial: 24,
    run(load) {
      return [
        "Balance requests",
        "Zone A goes offline",
        "Scale out in zone B",
        "Restore both zones",
      ].map((label, i) => {
        const capacity = [
          [16, 16],
          [0, 16],
          [0, 32],
          [16, 16],
        ][i];
        const served = Math.min(load, capacity[0] + capacity[1]);
        const a = capacity[0] ? Math.ceil(served / 2) : 0;
        const pending = load - served;
        return {
          label,
          why: [
            "The load balancer splits traffic between two healthy zones.",
            "Only zone B can serve traffic. Excess requests must wait or be retried.",
            "A second instance adds capacity in B. This model shows new requests only.",
            "Both zones are healthy again. Release the temporary instance.",
          ][i],
          columns: ["Zone", "Capacity/s", "Served/s"],
          rows: [
            ["A", capacity[0], a],
            ["B", capacity[1], served - a],
          ],
          focus: i === 1 ? [0] : i === 2 ? [1] : [0, 1],
          metric: "Requests per second",
          bars: [
            ["Zone A", a],
            ["Zone B", served - a],
            ["Unserved", pending],
          ],
        };
      });
    },
  },
  {
    topic: "OS",
    title: "Round-robin CPU scheduling",
    href: "/os",
    parameter: "Time slice (ms)",
    min: 1,
    max: 6,
    initial: 2,
    run(q) {
      const remaining = [7, 3, 5],
        queue = [0, 1, 2],
        history: Scene["rows"] = [],
        frames: Scene[] = [];
      let clock = 0;
      while (queue.length) {
        const i = queue.shift()!,
          used = Math.min(q, remaining[i]);
        remaining[i] -= used;
        if (remaining[i]) queue.push(i);
        history.push(["P" + (i + 1), clock, (clock += used), remaining[i]]);
        frames.push({
          label: "P" + (i + 1) + " runs for " + used + " ms",
          why:
            (remaining[i]
              ? "Its time slice ends. It rejoins the back of the queue."
              : "This process has finished.") +
            " Ready queue: " +
            (queue.map((x) => "P" + (x + 1)).join(" → ") || "empty") +
            ".",
          columns: ["CPU", "Start", "End", "Left"],
          rows: [...history],
          focus: [history.length - 1],
          metric: "Time left (ms)",
          bars: remaining.map((v, j) => ["P" + (j + 1), v]),
        });
      }
      return frames;
    },
  },
  {
    topic: "Kafka",
    title: "Distribute a consumer group",
    href: "/backend",
    parameter: "Consumers",
    min: 1,
    max: 6,
    initial: 3,
    run(n) {
      const counts = Array(n).fill(0) as number[],
        rows: Scene["rows"] = [];
      return [19, 11, 34, 28].map((messages, i) => {
        const c = i % n;
        counts[c] += messages;
        rows.push(["P" + i, messages, "C" + (c + 1)]);
        return {
          label: "Assign partition " + i,
          why:
            "In this round-robin example one consumer owns each partition. " +
            (i === 3 && n > 4
              ? "Extra consumers are idle because there are only four partitions."
              : "Messages in a partition keep their order."),
          columns: ["Partition", "Messages", "Owner"],
          rows: [...rows],
          focus: [i],
          bars: counts.map((v, j) => ["C" + (j + 1), v]),
          metric: "Assigned messages",
        };
      });
    },
  },
  {
    topic: "Kubernetes",
    title: "Restore Kubernetes replicas",
    href: "/cloud-k8s?lab=k8s",
    parameter: "Desired replicas",
    min: 2,
    max: 8,
    initial: 5,
    run(n) {
      const pods = Array.from({ length: n }, (_, i) => [
        "pod-" + (i + 1),
        "node-" + ((i % 3) + 1),
        "Ready",
      ]);
      return [
        "Healthy deployment",
        "Node 1 fails",
        "Schedule replacements",
        "Readiness checks pass",
      ].map((label, t) => {
        const rows = pods.map((row, i) =>
          i % 3 === 0 && t
            ? t === 1
              ? [row[0], row[1], "Lost"]
              : [
                  "new-" + (i + 1),
                  "node-" + (2 + ((i / 3) % 2)),
                  t === 2 ? "Starting" : "Ready",
                ]
            : row,
        );
        const ready = rows.filter((r) => r[2] === "Ready").length;
        return {
          label,
          why: [
            "The desired and ready replica counts match.",
            "Pods on the failed node stop serving traffic.",
            "The controller replaces lost pods. Starting pods still need to pass their checks.",
            "All replicas are serving again on the two surviving nodes.",
          ][t],
          columns: ["Pod", "Worker", "Status"],
          rows,
          focus: rows.flatMap((_, i) => (i % 3 === 0 ? [i] : [])),
          metric: "Replica count",
          bars: [
            ["Desired", n],
            ["Ready", ready],
            ["Missing", n - ready],
          ],
        };
      });
    },
  },
  {
    topic: "AI",
    title: "How temperature changes sampling",
    href: "/ai",
    parameter: "Temperature × 10",
    min: 2,
    max: 20,
    initial: 8,
    run(n) {
      const tokens = ["code", "learn", "sleep", "run"],
        scores = [3, 2, 1, 0.5],
        t = n / 10;
      const scaled = scores.map((s) => s / t),
        exp = scaled.map((s) => Math.exp(s - scaled[0])),
        sum = exp.reduce((a, b) => a + b);
      return [scores, scaled, exp, exp.map((v) => (100 * v) / sum)].map(
        (values, i) => {
          const metric = [
            "Logit",
            "Scaled score",
            "Relative weight",
            "Probability (%)",
          ][i];
          return {
            label: [
              "Start with logits",
              "Divide by temperature",
              "Exponentiate",
              "Normalize to 100%",
            ][i],
            why: [
              "Larger scores mean more likely next tokens.",
              "Temperature " +
                t +
                " changes the gaps between scores. Lower values sharpen the distribution.",
              "Subtract the largest scaled score before taking exp. This keeps the calculation stable.",
              "Divide each weight by their sum. Compare the top probability at two different temperatures.",
            ][i],
            columns: ["Token", metric],
            rows: tokens.map((s, j) => [s, +values[j].toFixed(4)]),
            focus: [0],
            metric,
            bars: tokens.map((s, j) => [s, +values[j].toFixed(4)]),
          };
        },
      );
    },
  },
  {
    topic: "C#",
    title: "C# references and independent copies",
    href: "/oop-csharp",
    parameter: "New speed",
    min: 10,
    max: 90,
    initial: 65,
    run(n) {
      return [
        "Create a car",
        "Alias the reference",
        "Copy the object",
        "Update through the alias",
      ].map((label, i) => {
        const speed = i === 3 ? n : 0;
        const rows = [
          ["car", "A", speed],
          ["alias", "A", speed],
          ["copy", "B", 0],
        ].slice(0, i + 1);
        return {
          label,
          why: [
            "car points to a new object A.",
            "Assigning alias = car copies a reference. Both names point to A.",
            "A separate object B starts with the same speed.",
            "Changing alias.Speed updates A. The independent copy B keeps its old value.",
          ][i],
          columns: ["Variable", "Object", "Speed"],
          rows,
          focus: i === 3 ? [0, 1] : [i],
          metric: "Speed",
          bars: rows.map((r) => [String(r[0]), Number(r[2])]),
        };
      });
    },
  },
  {
    topic: "Sorting",
    title: "Insertion sort",
    href: "/fundamentals",
    parameter: "Last value",
    min: 1,
    max: 9,
    initial: 3,
    run(n) {
      const a = [6, 2, 8, 4, n],
        frames: Scene[] = [];
      for (let i = 1; i < a.length; i++) {
        let j = i;
        const value = a[i];
        while (j > 0 && a[j - 1] > value) {
          a[j] = a[j - 1];
          j--;
        }
        a[j] = value;
        frames.push({
          label: "Insert " + value + " at index " + j,
          why:
            "Shift " +
            (i - j) +
            " larger values right. The first " +
            (i + 1) +
            " positions are sorted.",
          columns: ["Index", "Value", "Region"],
          rows: a.map((v, k) => [k, v, k <= i ? "Sorted" : "Pending"]),
          focus: [j],
          metric: "Array values",
          bars: a.map((v, k) => ["[" + k + "]", v]),
        });
      }
      return frames;
    },
  },
  {
    topic: "Windows",
    title: "Maximum window sum",
    href: "/labs/sliding-window",
    parameter: "Window length",
    min: 1,
    max: 5,
    initial: 3,
    run(k) {
      const nums = [4, 2, 6, 1, 8, 3, 5];
      let sum = 0,
        best = 0;
      return nums.slice(k - 1).map((v, i) => {
        sum = i
          ? sum - nums[i - 1] + v
          : nums.slice(0, k).reduce((a, b) => a + b);
        best = Math.max(best, sum);
        return {
          label: "Sum " + sum + " · best " + best,
          why: i
            ? "Remove " +
              nums[i - 1] +
              " and add " +
              v +
              ". All overlapping values stay in the sum."
            : "Add the first " + k + " values to initialize the window.",
          columns: ["Index", "Value", "In window"],
          rows: nums.map((x, j) => [j, x, j >= i && j < i + k ? "Yes" : "—"]),
          focus: nums.flatMap((_, j) => (j >= i && j < i + k ? [j] : [])),
          metric: "Array values",
          bars: nums.map((x, j) => ["[" + j + "]", x]),
        };
      });
    },
  },
  {
    topic: "Search",
    title: "Binary search",
    href: "/labs/binary-search",
    parameter: "Target",
    min: 1,
    max: 14,
    initial: 10,
    run(target) {
      const a = [1, 4, 6, 7, 10, 12, 14],
        frames: Scene[] = [];
      let l = 0,
        r = a.length - 1;
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        frames.push({
          label: "Compare " + target + " with " + a[m],
          why:
            a[m] === target
              ? "Found at index " + m + "."
              : a[m] < target
                ? "Discard the middle and all smaller values."
                : "Discard the middle and all larger values.",
          columns: ["Index", "Value", "Status"],
          rows: a.map((v, j) => [
            j,
            v,
            j === m ? "Middle" : j < l || j > r ? "Excluded" : "Candidate",
          ]),
          focus: [m],
          metric: "Values",
          bars: a.map((v, j) => ["[" + j + "]", v]),
        });
        if (a[m] === target) return frames;
        if (a[m] < target) l = m + 1;
        else r = m - 1;
      }
      frames.push({
        ...frames[frames.length - 1],
        label: "No match",
        why: "The boundaries crossed. No candidate remains.",
        focus: [],
        rows: a.map((v, j) => [j, v, "Excluded"]),
      });
      return frames;
    },
  },
  {
    topic: "Graphs",
    title: "Breadth-first traversal",
    href: "/labs/bfs-vs-dfs",
    parameter: "Start node",
    min: 1,
    max: 5,
    initial: 1,
    run(start) {
      const edges = [[2, 3], [1, 4], [1, 4, 5], [2, 3], [3]],
        q = [start],
        distance = new Map([[start, 0]]),
        frames: Scene[] = [];
      while (q.length) {
        const v = q.shift()!;
        for (const to of edges[v - 1])
          if (!distance.has(to)) {
            distance.set(to, distance.get(v)! + 1);
            q.push(to);
          }
        frames.push({
          label: "Visit node " + v,
          why:
            "Discover each neighbor once. Queue: " +
            (q.join(" → ") || "empty") +
            ".",
          columns: ["Node", "Neighbors", "Distance"],
          rows: edges.map((e, i) => [
            i + 1,
            e.join(", "),
            distance.get(i + 1) ?? "—",
          ]),
          focus: [v - 1],
          metric: "Known distances",
          bars: [...distance].map(([k, d]) => ["Node " + k, d]),
        });
      }
      return frames;
    },
  },
  {
    topic: "DP",
    title: "0/1 knapsack",
    href: "/labs/dp-2d-lcs",
    parameter: "Bag capacity",
    min: 2,
    max: 8,
    initial: 6,
    run(cap) {
      const dp = Array(cap + 1).fill(0) as number[];
      return [
        [2, 3],
        [3, 4],
        [4, 7],
        [1, 2],
      ].map(([w, v]) => {
        const changed: number[] = [];
        for (let j = cap; j >= w; j--)
          if (dp[j - w] + v > dp[j]) {
            dp[j] = dp[j - w] + v;
            changed.push(j);
          }
        return {
          label: "Weight " + w + " · value " + v,
          why:
            "Work backward so the item is used at most once. Best value at capacity " +
            cap +
            " is " +
            dp[cap] +
            ".",
          columns: ["Capacity", "Best value"],
          rows: dp.map((x, j) => [j, x]),
          focus: changed,
          metric: "Best values",
          bars: dp.map((x, j) => ["Cap " + j, x]),
        };
      });
    },
  },
];

const priority = ["SQL", "C#", "Kubernetes", "Docker", "Cloud computing"];
export const experiments = lessons.sort((a, b) => {
  const rank = (name: string) =>
    priority.includes(name) ? priority.indexOf(name) : priority.length;
  return rank(a.topic) - rank(b.topic);
});
