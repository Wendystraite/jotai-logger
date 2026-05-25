---
'jotai-logger': patch
---

refactor: introduce LoggerHooks for centralized event routing

The logger wires internal jotai store hooks to new logger hooks
that also apply conditions (like if the logger is enabled, the atom
should be shown, ..) centrally.

This replaces the previous approach where each tracker self-registered
directly on storeHooks with repeated filtering logic.

Some scenarios show +5% improvement. All other scenarios are neutral
or within benchmark noise. No regressions.
