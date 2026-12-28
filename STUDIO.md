# Vislc visual studio

The problem library uses a bundled snapshot of [public LeetCode metadata](https://github.com/Zanger67/leetcode-question-data). Refresh it with Node 22.18+ using `node scripts/refresh-index.mjs`. Review the diff before committing. Use `node --experimental-strip-types scripts/check-studio.mjs` to check IDs and compare the basket trace with exhaustive enumeration.

## Replays and examples

Every bundled ID has one primary visualization. Every problem has a checked replay. The **Visual examples** filter finds problems with a second prediction exercise. **Dedicated visualizers** also includes earlier interactive labs, so the counts overlap with that filter.

- Checked replays are frozen recordings of a particular example, validated against a reference output during generation. This is not a judge for arbitrary inputs. Python snapshots show changed locals at line boundaries and returns. Some examples use focused teaching models with simplified data or a subset of the task, including SQL queries on small schemas and Python models of behavior such as a sequence of callbacks or a thread schedule. The final result check for those examples covers that scenario only. It does not establish correctness for arbitrary inputs, timing, concurrency, object identity or complexity.
- SQLite recordings show input tables, query plan operations, and matching result rows. SQL samples were checked as row multisets, with numeric normalization. The query plan is not a virtual machine instruction trace.
- Visual examples offer inputs, a prediction step, explanations and expected outputs. They do not run a solution. Where an example has no supplied explanation, short teaching notes are in `src/lib/leetcode/hints.ts`.
- The player loads static JSON from the same site in groups of 50 problem IDs. The keys in each group are the problem numbers. Add every ID to `recordings.json` and optionally to `examples.json` for a prediction exercise. The file number is floor(id / 50). Use the corresponding `public/traces/N.json` or `public/traces/examples-N.json` file. Source credits and licensing are in `public/traces/NOTICE.txt`.
- Each execution step holds a line number, scope, depth, changed values, removed names and an optional skipped-step count. The player reconstructs snapshots locally. Long values can be shortened, and longer runs can sample intermediate states. Index labels are visual aids. Shortened sequences and node lists are display representations.

Run `node --experimental-strip-types scripts/check-replays.mjs` to validate coverage, data shapes, replay reconstruction and captions. This checks the committed artifacts without executing third-party code. The older content pipeline reports on the curated catalog only. Refreshing metadata alone does not create a visualization for a newly added problem.

## Interactive lessons

Use the Learn page to change inputs, play an experiment or inspect a single step. The SQL preview matches employee and department keys before filtering and grouping salaries. C# models aliasing and copying. Kubernetes models replica recovery, Docker shows cache invalidation in a single build stage, and Cloud computing routes an adjustable load through an outage. The capacities and build durations are illustrative. The SQL workspace charts numeric columns of actual query results. Run `node --experimental-strip-types scripts/check-lessons.mjs` to check the lesson scenarios.

Some replays use operation descriptions in place of source lines. Their line numbers identify the recorded operations. The trace credits distinguish these from the original teaching models and adapted examples.

## Reference solutions

Choose a language next to the walkthrough. C++ is the default when available. Expand the execution trace to inspect the recorded operations. The selection persists in browser storage when available. A recording always follows its original operations and can differ from the selected reference. Reference code is displayed as text and never evaluated by the player.

Run `node scripts/check-solutions.mjs` for coverage and source checks. The bundled files and extraSolutions.ts contain 4,028 entries with code, including 3,610 with Python, C++ and Java. Missing references link to community solutions. This check does not compile or judge the submissions.

To rebuild the batches, check out both source revisions in `public/solutions/NOTICE.txt`, then run `python scripts/pack-solutions.py /path/to/doocs/leetcode /path/to/walkccc/LeetCode`. Keep the revision links in Solutions.tsx in sync when updating the sources.


### Choosing and reviewing implementations

After packing the pinned sources, run `python scripts/select-approaches.py /path/to/doocs/leetcode` and then `python scripts/simplify-solutions.py`. The second script lists its Python packages and needs clang-format and ruff on PATH. This is a build-time content update. The site reads local batches without a compiler or external fetch.

The first script selects specific alternatives by section number in the pinned source. Recheck those numbers before changing the source revision. The second script improves naming and layout. Source labels refer to the reference code, independently of the recorded example. The app gives priority to the hand-written variants in coreSolutions.ts and windowSolutions.json. Short explanations for compact answers live in readingNotes.ts. The catalog includes language-specific exercises and 128 entries with a recording but no bundled code.

Run `python scripts/check-windows.py` with g++ installed to compile the C++ window examples and check #904 against exhaustive small inputs. This script compiles only the project’s curated lessons. Run `node scripts/check-lessons.mjs` to verify lesson states, including the load and build-cache scenarios. Neither test establishes optimality across the catalog.

## Course reader

Open /learn and select a course, or search chapter titles. The course cards resume at the first uncompleted chapter. Each chapter has a shareable /learn/{course}/{chapter} URL. Completion and theme preferences use browser storage and do not sync to other devices. The palette in the header includes Wildflower Meadow, Tidal Lagoon, Desert Clay and Alpine Dusk.

Course definitions live in src/lib/learn/courses. A lesson includes a concept, example, walkthrough, exercise, answer and optional interactive example. Match the visual name to an experiment or a custom view in Interactive.tsx. Each course has three equal sections. Keep existing course slugs and chapter order stable when editing so saved completion numbers stay meaningful. Each final chapter includes a project brief, a checklist and a worked solution from projects.ts.

Run npm test for content and route-data checks, node scripts/check-lessons.mjs for the simulator scenarios and npm run build to generate the reader pages. The JavaScript project is self-contained HTML. Examples using DOM nodes or remote endpoints describe the environment they expect.
