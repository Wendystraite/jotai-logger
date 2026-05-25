import type { INTERNAL_BuildingBlocks as BuildingBlocks } from 'jotai/vanilla/internals';

import { onAtomMounted } from '../callbacks/on-atom-mounted.js';
import type { LoggerHooks } from '../types/logger-hooks.js';
import type { AtomLoggerStoreState } from '../types/store.js';

/**
 * Track mounted atoms.
 */
export function trackMounted(
  loggerHooks: LoggerHooks,
  loggerState: AtomLoggerStoreState,
  buildingBlocks: Readonly<BuildingBlocks>,
): void {
  loggerHooks.onVisibleAtomMounted.add((atom) => {
    onAtomMounted(loggerState, buildingBlocks, atom);
  });
}
