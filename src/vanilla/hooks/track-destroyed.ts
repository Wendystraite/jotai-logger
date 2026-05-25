import type { LoggerHooks } from '../types/logger-hooks.js';
import type { AtomLoggerStoreState } from '../types/store.js';

/**
 * Track destroyed atoms.
 */
export function trackDestroyed(loggerHooks: LoggerHooks, loggerState: AtomLoggerStoreState): void {
  loggerHooks.onVisibleAtomCreated.add((atom) => {
    loggerState.atomsFinalizationRegistry.register(atom, atom.toString());
  });
}
