// These cases give the learner one complete route through each design decision.
export const projects: Record<string, [string, string, string]> = {
  javascript: [
    "Save this as an HTML page and open it locally. The simulated loader waits longer for a one-letter query so you can reproduce an out-of-order response. Enter ! to trigger a failure.",
    `<label>Course <input id="query"></label>
<p id="status" role="status"></p>
<ul id="results"></ul>
<script>
const data = [{name:'JavaScript'}, {name:'SQL'}, {name:'Java'}];
const input = document.querySelector('#query');
const list = document.querySelector('#results');
const message = document.querySelector('#status');
let latest = 0;

function load(q) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (q === '!') reject(new Error('Load failed'));
      else resolve(data.filter(c => c.name.toLowerCase().includes(q)));
    }, q.length === 1 ? 900 : 100);
  });
}

async function search() {
  const id = ++latest;
  const q = input.value.trim().toLowerCase();
  message.textContent = 'Searching…';
  try {
    const rows = await load(q);
    if (id !== latest) return;
    list.replaceChildren(...rows.map(row => {
      const li = document.createElement('li');
      li.textContent = row.name;
      return li;
    }));
    message.textContent = rows.length + ' results';
  } catch (error) {
    if (id !== latest) return;
    list.replaceChildren();
    message.textContent = error.message;
  }
}
input.addEventListener('input', search);
search();
</script>`,
    "Type j and then javasc within 900 ms. The one matching result must remain JavaScript after the older request completes. Delete the version check in a local copy to reproduce the two-result bug. A production version can also debounce calls to avoid unnecessary work.",
  ],
  sql: [
    "Use a common table expression to define the reporting grain explicitly. This example assumes placed_at is a local timestamp for the reporting region. The outer query ranks one row per customer.",
    `WITH totals AS (
  SELECT c.id, c.name, COALESCE(SUM(o.amount), 0) AS total
  FROM customers c
  LEFT JOIN orders o ON o.customer_id = c.id
    AND o.placed_at >= DATE '2026-03-01'
    AND o.placed_at <  DATE '2026-04-01'
  GROUP BY c.id, c.name
)
SELECT id, name, total,
       DENSE_RANK() OVER (ORDER BY total DESC) AS rank
FROM totals
ORDER BY total DESC, id;`,
    "With A spending 30 + 20, B spending 50 and C making no purchases, expect ranks 1, 1, 2. Including id inside the ranking order would incorrectly break the tie. Try an index on (customer_id, placed_at) and compare plans for both a narrow and a broad date range.",
  ],
  csharp: [
    "Calculate the total from an immutable snapshot before awaiting the policy. Represent the discount as a fraction between zero and one. Keep the service and the data separate.",
    `using System;
using System.Linq;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

record Line(decimal Price, int Quantity);
record Receipt(decimal Subtotal, decimal Due);
interface IDiscount {
    Task<decimal> RateAsync(decimal total, CancellationToken ct);
}
class Checkout {
    public static async Task<Receipt> Run(
        IEnumerable<Line> input, IDiscount policy, CancellationToken ct) {
        ct.ThrowIfCancellationRequested();
        var lines = input.ToArray();
        if (lines.Any(x => x.Quantity <= 0 || x.Price < 0))
            throw new ArgumentException("Invalid line");
        decimal subtotal = lines.Sum(x => x.Price * x.Quantity);
        decimal rate = await policy.RateAsync(subtotal, ct);
        if (rate < 0 || rate > 1) throw new InvalidOperationException();
        return new Receipt(subtotal, subtotal * (1 - rate));
    }
}`,
    "With two items at 40 and one at 20, a policy returning 0.1m gives subtotal 100 and due 90. A policy that throws leaves no partial receipt. In a real invoice define exactly when fractional amounts are rounded.",
  ],
  structures: [
    "Keep a current-version dictionary and a priority queue of immutable entries. A globally increasing ticket also resolves equal deadlines and prevents an old entry becoming valid after an ID is reused.",
    `schedule(id, deadline):
    ticket += 1
    latest[id] = ticket
    heap.push((deadline, ticket, id))

cancel(id):
    remove id from latest if present

takeNext():
    while heap is not empty:
        time, version, id = heap.popMin()
        if latest.get(id) == version:
            delete latest[id]
            return id
    return EMPTY`,
    "Schedule A at 8, B at 5 and A again at 3. The first two valid pops are A then B. The stale A at 8 is discarded. Each entry leaves the heap at most once. When heap length substantially exceeds live jobs, rebuild from entries whose tickets still match.",
  ],
  algorithms: [
    "Use directed edges A→B with cost 8, A→C with cost 2 and C→B with cost 3. Start both searches from A. The weighted version uses this relaxation loop.",
    `distance[A] = 0
push (0, A)
while heap is not empty:
    cost, u = popMin()
    if cost != distance[u]: continue
    if u == target: break
    for v, weight in edges[u]:
        next = cost + weight
        if next < distance.get(v, infinity):
            distance[v] = next
            parent[v] = u
            push (next, v)`,
    "BFS finds A→B in one hop. Dijkstra replaces B’s parent A with C because 2 + 3 beats 8. Walk parents backward from B and reverse the list. Return an empty route for an unreachable destination and [A] when the destination is A.",
  ],
  os: [
    "All jobs arrive at zero in A, B, C order. Ignore dispatch overhead for the first comparison. Each interval ends when its job finishes or uses the quantum.",
    `FCFS        A 0–8    B 8–12    C 12–14
RR q=4      A 0–4    B 4–8     C 8–10   A 10–14
RR q=1      A B C A B C A B A B A A A A

              A    B    C    mean waiting
FCFS finish   8   12   14        6.67
q=4 finish   14    8   10        6.00
q=1 finish   14   10    6        5.33`,
    "Waiting equals finish minus burst here. For q=1, C first runs at 2 and finishes at 6. Charging one unit per change of job adds 2, 3 and 10 units respectively to the total makespan. Consecutive final A slices use no additional switch under this model.",
  ],
  rest: [
    "Use an atomic conditional update for the seat, and store the operation key and response in the same transaction. A unique constraint on the caller and key serializes duplicate requests.",
    `POST /reservations  {seat: 17}  key K
  claim (caller, K) or replay stored response
  reject reused key with a different body
  reserve seat 17 only if free or expired
  successful update → 201, reservation R, expiry T
  no updated row → 409
  persist the result and commit

GET /reservations/R → current state
DELETE /reservations/R → release if R still owns seat 17`,
    "An old release must check reservation identity so it cannot free another customer’s newer hold. A timeout after commit can replay the stored response. Require ownership checks on reads and releases. Avoid caching a private live hold in a shared cache.",
  ],
  kafka: [
    "Process each event in a database transaction. Insert its ID into a table with a unique key and update the order only when the ID is new. Commit the next partition offset after the database succeeds.",
    `C1 owns P0 and P2. C2 owns P1.
P0 offset 8   e17   A paid
P0 offset 9   e17   A paid again
P1 offset 4   e23   B shipped

C1 writes e17, crashes before offset 9
C2 acquires P0 and restarts at offset 8`,
    "Both deliveries of e17 now find the existing ID, so A is credited once. After processing through offset 9, commit 10 for P0. B’s progress remains independent. If distinct events can arrive out of order, track a business version in addition to event identity.",
  ],
  docker: [
    "This example assumes a compiled Node API with a lockfile, a build script and a dist/server.js entry point. The build stage needs development dependencies while the runtime keeps only production dependencies.",
    `FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
    "Exclude node_modules, dist and local environment files from the context. A source edit preserves both installation layers. A lockfile edit changes both. Listen on the container interface and mount a writable volume at the designated data directory if the API stores local files.",
  ],
  kubernetes: [
    "Give each API Pod a 500m CPU request. Six replicas need three CPU units. If each node has two units available to the API, two surviving nodes can fit six replicas and one surge Pod.",
    `desired replicas       6
initial distribution   2 + 2 + 2
after losing node A    0 + 2 + 2
after replacements     0 + 3 + 3
during a surge         0 + 4 + 3

maxSurge 1, maxUnavailable 0
readiness checks whether the API can serve traffic`,
    "The outage immediately leaves four ready replicas. Rollout limits cannot prevent involuntary losses. Spread normally across nodes and allow rescheduling onto survivors. If the new revision fails readiness or its error rate rises, stop the rollout and return to the previous known-good template.",
  ],
  cloud: [
    "Start with a load balancer and two stateless zones. Send cached reads through a cache and writes to the inventory store. Enqueue downstream work through a transactional outbox so a committed sale has a durable event.",
    `warm origin work    600 × 0.20 + 40 = 160 operations/s
cold origin work    600 + 40 = 640 operations/s
worker arrivals     40 jobs/s
worker service      30 jobs/s for 60 seconds
backlog             600 jobs
new service         60/s → drain in 30 seconds`,
    "The remaining zone must handle peak traffic or shed nonessential work. Cold-cache demand is four times warm origin demand by operation count. Cost per write may differ from cost per read. Protect inventory updates with a conditional write and make downstream consumers idempotent.",
  ],
  ml: [
    "Suppose a later test period has 1,000 deliveries, including 100 late cases. A support team can investigate 120 cases. Choose the threshold on validation data before evaluating this test period.",
    `flagged late       72
flagged on-time    48
missed late        28
correct on-time   852

precision = 72 / 120 = 60%
recall    = 72 / 100 = 72%
accuracy  = 924 / 1000 = 92.4%`,
    "Always predicting on time yields 90% accuracy and finds no late orders. This model uses the entire review budget. Compare the cost of 48 false alarms against the value of 72 discoveries. Repeat by region and hour before deciding to deploy.",
  ],
  "deep-learning": [
    "Use 15 answerable questions and five unanswerable ones. Label the supporting passage IDs before running either retriever. Use the same generator and the same three-passage budget.",
    `                           short chunks    section chunks
all evidence in top 3           10/15           13/15
correct supported answers        9/15           11/15
false answers when absent         2/5             1/5`,
    "Section chunks recover three more evidence sets but only two more correct answers. Inspect the two cases with complete evidence and failed answers. For absent questions, check whether the system cites irrelevant text. This tiny sample guides inspection and cannot establish a precise production error rate.",
  ],
};
