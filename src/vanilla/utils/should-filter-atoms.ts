import type { AtomLoggerStoreState } from '../types/store.js';

/**
 * @returns `true` when per-atom visibility filtering is required.
 */
export function shouldFilterAtoms(loggerState: AtomLoggerStoreState): boolean {
  return (
    !!loggerState.options.shouldShowAtom || loggerState.options.shouldShowPrivateAtoms !== true
  );
}
