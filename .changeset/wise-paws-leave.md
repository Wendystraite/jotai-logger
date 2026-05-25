---
'jotai-logger': patch
---

perf: skip filterAtoms loop when all atoms are guaranteed visible

Add `shouldFilterAtoms(loggerState)` that returns false when the logger
doesn't need to filter atoms. In that case `filterAtoms` returns the atoms
directly, skipping per-atom `shouldShowAtom` calls entirely.
No measurable impact on benchmarks.
