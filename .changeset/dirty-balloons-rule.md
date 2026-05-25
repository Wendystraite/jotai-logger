---
'jotai-logger': patch
---

perf: skip dep tracking allocations when dependencies are stable

In `onAtomRead`, 3 Sets were allocated on every atom read even when deps
hadn't changed: `filterAtoms()` result + `addedDependencies` + `removedDependencies`.

Extract `areDepsStable()` which checks `atomState.d` vs `previousDependencies`
with an O(1) size comparison then an O(n) element check.
If deps are stable, return immediately before any `filterAtoms` call.

Some scenarios show +1% to +5% improvement.
