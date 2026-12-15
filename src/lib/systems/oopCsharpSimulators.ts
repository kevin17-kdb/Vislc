import type {
  ArrayPointerState,
  GraphEdgeItem,
  GraphNodeItem,
  MatrixCell,
  MatrixGridState,
  SystemFlowState,
  TreeGraphState,
  VisualStep,
  VisualTrace,
} from "@/lib/viz/types";

/* ---------------- 1. STACK VS HEAP & C# BOXING ---------------- */

export function generateStackHeapMemoryTrace(): VisualTrace<MatrixGridState> {
  const cols = ["Region", "Symbol / Addr", "Contents", "Behavior"];
  const makeGrid = (
    rows: (string | number)[][],
    summary: string
  ): MatrixGridState => {
    const cells: MatrixCell[] = [];
    rows.forEach((r, ri) =>
      r.forEach((v, ci) => cells.push({ id: `cell-${ri}-${ci}`, row: ri, col: ci, value: v }))
    );
    return {
      rowLabels: rows.map((_, i) => `Slot ${i + 1}`),
      colLabels: cols,
      cells,
      summaryText: summary,
    };
  };

  const steps: VisualStep<MatrixGridState>[] = [
    {
      stepIndex: 0,
      title: "1. Value Type Copy (int a = 10; int b = a; b = 99;)",
      explanation:
        "Value types (int, struct, double) live directly on the Stack. Assigning b = a copies the actual bytes, so mutating b leaves a = 10 untouched!",
      activeCodeLines: [1, 2],
      state: makeGrid(
        [
          ["STACK", "a", 10, "Independent value"],
          ["STACK", "b", 99, "Mutated copy (a still 10)"],
        ],
        "Value Type Assignment Copies Bytes on Stack"
      ),
      highlights: [
        { id: "cell-0-2", role: "success", label: "a=10" },
        { id: "cell-1-2", role: "mutate", label: "b=99" },
      ],
      variables: { a: 10, b: 99, heapAllocations: 0 },
      metrics: { operations: 1, memoryUnits: 2 },
    },
    {
      stepIndex: 1,
      title: "2. Reference Type Alias (User u1 = new(); User u2 = u1;)",
      explanation:
        "Reference types (class) store only an 8-byte pointer (0xA400) on the Stack pointing to one shared Heap object. Mutating u2.Age changes u1.Age too!",
      activeCodeLines: [4, 5],
      state: makeGrid(
        [
          ["STACK", "u1", "-> 0xA400", "Pointer to Heap"],
          ["STACK", "u2", "-> 0xA400", "Copied pointer (alias!)"],
          ["HEAP", "0xA400", "{Name:'Ada', Age:30}", "Mutated via u2 -> u1 sees 30!"],
        ],
        "Reference Assignment Copies Pointer, Not Object"
      ),
      highlights: [
        { id: "cell-0-2", role: "active" },
        { id: "cell-1-2", role: "compare" },
        { id: "cell-2-2", role: "mutate", label: "shared!" },
      ],
      variables: { "u1.Age": 30, "u2.Age": 30, heapAllocations: 1 },
      metrics: { operations: 2, memoryUnits: 3 },
    },
    {
      stepIndex: 2,
      title: "3. C# Boxing (object boxed = a;)",
      explanation:
        "Casting a Value Type `int a = 10` to `object` (or non-generic interface) forces CLR to allocate a brand-new Heap wrapper and copy 10 inside -> GC pressure!",
      activeCodeLines: [7, 8],
      state: makeGrid(
        [
          ["STACK", "a", 10, "Original stack int"],
          ["STACK", "boxed", "-> 0xB820", "object reference"],
          ["HEAP", "0xB820", "Boxed<Int32>(10)", "Heap alloc (GC tracked)"],
        ],
        "Boxing Moves Stack Value Into a Heap Wrapper"
      ),
      highlights: [
        { id: "cell-1-2", role: "active" },
        { id: "cell-2-2", role: "error", label: "boxed alloc" },
      ],
      variables: { a: 10, boxedAddr: "0xB820", heapAllocations: 2 },
      metrics: { operations: 3, memoryUnits: 3 },
    },
  ];

  return {
    id: "oop-stack-heap",
    label: "Stack vs Heap & C# Boxing",
    complexity: { time: "O(1) stack frame vs GC heap", space: "Managed Memory" },
    code: [
      "int a = 10, b = a; b = 99;        // Stack value copy (a stays 10)",
      "// Stack holds separate values",
      "",
      "var u1 = new User(\"Ada\", 25);    // Heap object @ 0xA400",
      "var u2 = u1; u2.Age = 30;         // Alias: u1.Age is now 30!",
      "",
      "object boxed = a;                 // Boxing: allocates Heap<Int32>(10)",
      "int unboxed = (int)boxed;         // Unboxing: copies back to Stack",
    ],
    steps,
  };
}

/* ---------------- 2. POLYMORPHISM & VTABLE DISPATCH ---------------- */

export function generateVTableDispatchTrace(
  runtimeKind: "Circle" | "Rectangle"
): VisualTrace<TreeGraphState> {
  const nodes: GraphNodeItem[] = [
    { id: "stack", label: "Shape s", x: 105, y: 165, distance: "Stack Ref" },
    { id: "heap", label: `new ${runtimeKind}()`, x: 290, y: 165, distance: "Heap Obj" },
    { id: "vCircle", label: "Circle VTable", x: 485, y: 80, distance: "π·r²" },
    { id: "vRect", label: "Rect VTable", x: 485, y: 250, distance: "w·h" },
  ];
  const edges: GraphEdgeItem[] = [
    { id: "e-sh", from: "stack", to: "heap", directed: true },
    { id: "e-hc", from: "heap", to: "vCircle", directed: true },
    { id: "e-hr", from: "heap", to: "vRect", directed: true },
  ];

  const targetVtable = runtimeKind === "Circle" ? "vCircle" : "vRect";
  const targetEdge = runtimeKind === "Circle" ? "e-hc" : "e-hr";

  const steps: VisualStep<TreeGraphState>[] = [
    {
      stepIndex: 0,
      title: `Compile-Time Type: Shape s = new ${runtimeKind}();`,
      explanation: `Even though variable 's' is typed as base class Shape, the actual Heap object carries a MethodTable pointer for ${runtimeKind}.`,
      activeCodeLines: [1, 2],
      state: {
        nodes,
        edges,
        activeEdgeIds: ["e-sh"],
        frontierTitle: "Dispatch Resolution",
        frontierItems: [`Static: Shape`, `Runtime: ${runtimeKind}`],
        visitedOrder: ["Stack Ref -> Heap"],
      },
      highlights: [
        { id: "stack", role: "active", label: "Shape s" },
        { id: "heap", role: "compare", label: "__type" },
      ],
      variables: { compileType: "Shape", runtimeType: runtimeKind },
      metrics: { operations: 1 },
    },
    {
      stepIndex: 1,
      title: `Dynamic Dispatch: s.Area() -> ${runtimeKind}.Area()`,
      explanation: `At runtime, CLR/JVM reads the object's VTable slot for Area() and jumps directly to ${runtimeKind}.Area() — that's runtime polymorphism!`,
      activeCodeLines: [3, 4],
      state: {
        nodes,
        edges,
        activeEdgeIds: ["e-sh", targetEdge],
        frontierTitle: "Resolved Method",
        frontierItems: [`${runtimeKind}.Area()`],
        visitedOrder: ["Stack", "Heap Header", `${runtimeKind} VTable`],
      },
      highlights: [
        { id: "stack", role: "active" },
        { id: "heap", role: "compare" },
        { id: targetVtable, role: "success", label: "INVOKED" },
      ],
      variables: { invokedMethod: `${runtimeKind}.Area()`, virtualSlots: 1 },
      metrics: { operations: 2 },
    },
  ];

  return {
    id: `vtable-${runtimeKind.toLowerCase()}`,
    label: `Polymorphism & VTable (${runtimeKind})`,
    complexity: { time: "O(1) pointer indirection", space: "1 MethodTable per Class" },
    code: [
      `Shape s = new ${runtimeKind}(); // Upcast to base reference`,
      "// Heap object stores hidden TypeHandle -> VTable",
      "double area = s.Area();         // Virtual call reads VTable[0]",
      `// Executes ${runtimeKind}.Area() dynamically!`,
    ],
    steps,
  };
}

/* ---------------- 3. C# LINQ DEFERRED PIPELINE ---------------- */

export function generateLinqPipelineTrace(
  rawNums: number[],
  threshold: number,
  takeCount: number
): VisualTrace<ArrayPointerState> {
  const nums = (rawNums.length > 0 ? rawNums : [4, 15, 8, 22, 12, 30, 19]).slice(0, 10);
  const take = Math.max(1, Math.min(takeCount, nums.length));
  const elements = nums.map((value, index) => ({ id: `el-${index}`, value, index }));
  const collected: number[] = [];
  const steps: VisualStep<ArrayPointerState>[] = [];

  steps.push({
    stepIndex: 0,
    title: "Build Deferred LINQ Query (0 Elements Evaluated Yet!)",
    explanation: `Calling .Where(x => x > ${threshold}).Select(x => x * 2).Take(${take}) builds an iterator pipeline — nothing runs until foreach / ToList() pulls!`,
    activeCodeLines: [1, 2, 3],
    state: { elements, auxLabel: `Deferred Query · Taken: []` },
    highlights: [],
    variables: { threshold, take, collected: "[]", evaluated: 0 },
    metrics: { operations: 0 },
  });

  for (let i = 0; i < nums.length; i++) {
    const x = nums[i];
    const pass = x > threshold;
    if (pass) collected.push(x * 2);

    steps.push({
      stepIndex: steps.length,
      title: pass
        ? `Pull [${i}]=${x} -> Where(✓) -> Select(${x * 2}) -> Take #${collected.length}`
        : `Pull [${i}]=${x} -> Filtered Out (≤ ${threshold})`,
      explanation: pass
        ? `${x} > ${threshold} passes Where, Select projects ${x * 2}, and Take collects [${collected.join(", ")}].`
        : `${x} ≤ ${threshold} is skipped immediately without hitting Select().`,
      activeCodeLines: pass ? [2, 3, 4] : [2],
      state: {
        elements,
        windowRange: [0, i],
        auxLabel: `Taken (${collected.length}/${take}): [${collected.join(", ")}]`,
      },
      highlights: [
        { id: `el-${i}`, role: pass ? "success" : "dim", label: pass ? `-> ${x * 2}` : "skip" },
      ],
      variables: { index: i, val: x, passedWhere: pass, collected: `[${collected.join(", ")}]` },
      metrics: { operations: i + 1 },
    });

    if (collected.length >= take) {
      steps.push({
        stepIndex: steps.length,
        title: `Short-Circuit Stop! Take(${take}) Satisfied`,
        explanation: `Stopped after inspecting only ${i + 1} of ${nums.length} items! Remaining elements [${nums.slice(i + 1).join(", ") || "none"}] are never touched.`,
        activeCodeLines: [4],
        state: {
          elements,
          windowRange: [0, i],
          auxLabel: `Result: [${collected.join(", ")}] · Saved ${nums.length - (i + 1)} evals!`,
        },
        highlights: elements.map((_, k) => ({
          id: `el-${k}`,
          role: k <= i ? (nums[k] > threshold ? "success" : "dim") : "dim",
          label: k > i ? "untouched" : undefined,
        })),
        variables: { result: `[${collected.join(", ")}]`, skippedTail: nums.length - (i + 1) },
        metrics: { operations: i + 1 },
      });
      break;
    }
  }

  return {
    id: "csharp-linq",
    label: "C# LINQ Deferred Execution",
    complexity: { time: "Lazy O(until Take)", space: "O(1) streaming" },
    code: [
      `var query = nums`,
      `  .Where(x => x > ${threshold})`,
      "  .Select(x => x * 2)",
      `  .Take(${take}); // pulls lazily until ${take} items yield!`,
      "var result = query.ToList();",
    ],
    steps,
  };
}

/* ---------------- 4. C# ASYNC/AWAIT & ASP.NET CORE DI ---------------- */

export function generateCsharpAsyncDiTrace(
  mode: "async" | "di"
): VisualTrace<SystemFlowState> {
  if (mode === "di") {
    const baseNodes: SystemFlowState["nodes"] = [
      { id: "req1", label: "HTTP Request #1", subtitle: "Scope A", kind: "client", x: 30, y: 60, status: "healthy", metricLabel: "2 resolves" },
      { id: "req2", label: "HTTP Request #2", subtitle: "Scope B", kind: "client", x: 30, y: 200, status: "healthy", metricLabel: "2 resolves" },
      { id: "transient", label: "AddTransient", subtitle: "New every time", kind: "worker", x: 310, y: 30, status: "busy", metricLabel: "#1, #2, #3, #4" },
      { id: "scoped", label: "AddScoped", subtitle: "1 per HTTP Req", kind: "gateway", x: 310, y: 135, status: "healthy", metricLabel: "A:#10 | B:#11" },
      { id: "singleton", label: "AddSingleton", subtitle: "1 per App", kind: "database", x: 310, y: 240, status: "healthy", metricLabel: "Global #99" },
    ];
    return {
      id: "csharp-di",
      label: "ASP.NET Core DI Lifetimes",
      complexity: { time: "Educational Simulation", space: "3 Lifetimes" },
      code: [
        "services.AddTransient<IEmailSender, SmtpSender>(); // New every injection",
        "services.AddScoped<AppDbContext>();                // Shared within 1 HTTP request",
        "services.AddSingleton<IMetrics, AppMetrics>();     // Shared across entire app",
      ],
      steps: [
        {
          stepIndex: 0,
          title: "Request #1 & Request #2 Resolve Services Twice",
          explanation: "Transient creates 4 distinct instances (#1–#4). Scoped creates 1 per request (#10 for Req 1, #11 for Req 2). Singleton reuses #99 everywhere.",
          activeCodeLines: [1, 2, 3],
          state: {
            nodes: baseNodes,
            edges: [
              { id: "e1", source: "req1", target: "transient", label: "#1 & #2", animated: true },
              { id: "e2", source: "req2", target: "transient", label: "#3 & #4", animated: true },
              { id: "e3", source: "req1", target: "scoped", label: "reuses #10", animated: true },
              { id: "e4", source: "req2", target: "scoped", label: "reuses #11", animated: true },
              { id: "e5", source: "req1", target: "singleton", label: "#99" },
              { id: "e6", source: "req2", target: "singleton", label: "#99" },
            ],
            throughputRps: 2,
            avgLatencyMs: 5,
          },
          highlights: [
            { id: "transient", role: "mutate", label: "4 instances" },
            { id: "scoped", role: "active", label: "2 instances" },
            { id: "singleton", role: "success", label: "1 instance" },
          ],
          variables: { transientInstances: 4, scopedInstances: 2, singletonInstances: 1 },
          metrics: { operations: 3 },
        },
      ],
    };
  }

  return {
    id: "csharp-async",
    label: "C# async/await & ThreadPool Continuation",
    complexity: { time: "Non-blocking I/O", space: "Compiler State Machine" },
    code: [
      "public async Task<Data> HandleRequestAsync() {",
      "  // Runs on ThreadPool Thread #1",
      "  var payload = await _http.GetStringAsync(url); // Yields Thread #1!",
      "  // Resumes on any free ThreadPool Thread (e.g. Thread #2)",
      "  return Parse(payload);",
      "}",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "1. Thread #1 Starts HandleRequestAsync()",
        explanation: "ASP.NET Core assigns ThreadPool Thread #1 to run synchronous prefix before await.",
        activeCodeLines: [1, 2],
        state: {
          nodes: [
            { id: "t1", label: "ThreadPool #1", subtitle: "Executing", kind: "worker", x: 40, y: 120, status: "busy", metricLabel: "active" },
            { id: "sm", label: "AsyncStateMachine", subtitle: "State = 0", kind: "gateway", x: 280, y: 120, status: "healthy", metricLabel: "Task pending" },
            { id: "io", label: "Network I/O", subtitle: "NIC / Socket", kind: "database", x: 530, y: 120, status: "healthy", metricLabel: "idle" },
          ],
          edges: [
            { id: "e1", source: "t1", target: "sm", label: "Run prefix", animated: true },
            { id: "e2", source: "sm", target: "io", label: "Start async I/O" },
          ],
          avgLatencyMs: 2,
        },
        highlights: [{ id: "t1", role: "active", label: "RUN" }],
        variables: { thread: "Thread #1", stateMachine: "State 0", threadBlocked: false },
        metrics: { operations: 1 },
      },
      {
        stepIndex: 1,
        title: "2. Hit `await` -> Thread #1 Freed Back to Pool!",
        explanation: "Instead of blocking Thread #1 while waiting on network I/O, C# registers a continuation callback and returns Thread #1 to serve other requests!",
        activeCodeLines: [3],
        state: {
          nodes: [
            { id: "t1", label: "ThreadPool #1", subtitle: "FREE for other reqs", kind: "worker", x: 40, y: 60, status: "healthy", metricLabel: "freed!" },
            { id: "t2", label: "ThreadPool #2", subtitle: "Idle", kind: "worker", x: 40, y: 190, status: "healthy", metricLabel: "ready" },
            { id: "sm", label: "AsyncStateMachine", subtitle: "State = 1 (Paused)", kind: "gateway", x: 290, y: 120, status: "degraded", metricLabel: "awaiting" },
            { id: "io", label: "Network I/O", subtitle: "In-flight", kind: "database", x: 540, y: 120, status: "busy", metricLabel: "35ms wait" },
          ],
          edges: [
            { id: "e2", source: "sm", target: "io", label: "OS IOCP wait", animated: true },
          ],
          avgLatencyMs: 35,
        },
        highlights: [
          { id: "t1", role: "success", label: "FREED" },
          { id: "io", role: "mutate", label: "I/O WAIT" },
        ],
        variables: { thread1: "Returned to Pool", stateMachine: "Paused @ await", blockedThreads: 0 },
        metrics: { operations: 2 },
      },
      {
        stepIndex: 2,
        title: "3. I/O Completes -> Thread #2 Resumes Continuation",
        explanation: "OS signals I/O completion. ThreadPool dispatches free Thread #2 to resume Parse(payload) from State 1 and complete the Task!",
        activeCodeLines: [4, 5],
        state: {
          nodes: [
            { id: "t2", label: "ThreadPool #2", subtitle: "Resumes continuation", kind: "worker", x: 40, y: 120, status: "healthy", metricLabel: "resumed" },
            { id: "sm", label: "AsyncStateMachine", subtitle: "Completed", kind: "gateway", x: 290, y: 120, status: "healthy", metricLabel: "Result OK" },
            { id: "io", label: "Network I/O", subtitle: "Payload Ready", kind: "database", x: 540, y: 120, status: "healthy", metricLabel: "200 OK" },
          ],
          edges: [
            { id: "e1", source: "io", target: "sm", label: "IOCP callback", animated: true },
            { id: "e2", source: "sm", target: "t2", label: "Parse(payload)", animated: true },
          ],
          avgLatencyMs: 38,
        },
        highlights: [
          { id: "t2", role: "success", label: "RESUMED" },
          { id: "sm", role: "success", label: "DONE" },
        ],
        variables: { resumedOn: "Thread #2", taskStatus: "RanToCompletion" },
        metrics: { operations: 3 },
      },
    ],
  };
}
