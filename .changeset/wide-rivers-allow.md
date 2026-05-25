---
'jotai-logger': patch
---

perf: add per-transaction atom events Map index for O(1) lookup

Replace O(n) linear scans of transaction events in dependencies and promises tracking with a Map index built incrementally as events are added and reset at the end of each transaction.

Some scenarios show +16% to +32% improvement. All other scenarios are neutral or slightly faster. No regressions.
