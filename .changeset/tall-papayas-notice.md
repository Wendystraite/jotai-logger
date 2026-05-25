---
'jotai-logger': patch
---

perf: use filterAtoms for dep building in trackDependencies

Replace the manual `shouldShowAtom` loop over `atomState.d.keys()`
with `filterAtoms()`, and add an `Iterable<AnyAtom>` overload to avoid an
intermediate `Set` allocation. Gain between 1-6% in benchmarks.
