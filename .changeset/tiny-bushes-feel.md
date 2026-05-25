---
'jotai-logger': patch
---

perf: push enabled/shouldShowAtom checks to the outermost call sites

Move the check if the logger is enabled to the top of onStoreGet/Set/Sub so
that a disabled logger immediately delegates to the parent store, bypassing
all transaction and hook machinery.

Move shouldShowAtom checks to hook entry points (trackMounted,
trackUnmounted, trackValueChanges, trackDestroyed) so that private
atoms are filtered before any callback is invoked rather than inside
callback chains.

Simplify shouldShowAtom to handle only atom visibility (debugPrivate
and the shouldShowAtom callback); enabled and string-atom handling are
now the responsibility of call sites.

Standard benchmarks are neutral (changes save 1-2 property accesses
per event). Main benefit is when the logger is disabled : get/set/sub
become near-zero-overhead passthroughs.
