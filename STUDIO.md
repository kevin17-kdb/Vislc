# Vislc visual studio

The problem library uses a bundled snapshot of [public LeetCode metadata](https://github.com/Zanger67/leetcode-question-data). Refresh it with Node 22.18+ using `node scripts/refresh-index.mjs`. Review the diff before committing. Use `node --experimental-strip-types scripts/check-studio.mjs` to check IDs and compare the basket trace with exhaustive enumeration.

The library preserves the old curated lesson slugs. A solution trace uses the dispatcher or a dedicated preset. Other lessons use a shared technique with its own sample data. The shared exercise is never the expected output for the selected problem. The older content audit covers the curated lessons only.

For supported public entries the browser fetches an English worked example from [Doocs](https://github.com/doocs/leetcode) when the study page opens. GitHub receives the requested problem path. No notes or progress are sent. The solution map adapts the first supported code block as selectable lines under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). It does not execute downloaded code. Topic exercises and catalog search remain available if the file is missing or the connection fails.
