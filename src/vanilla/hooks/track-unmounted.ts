import type { INTERNAL_BuildingBlocks as BuildingBlocks } from 'jotai/vanilla/internals';

import { onAtomUnmounted } from '../callbacks/on-atom-unmounted.js';
import type { LoggerHooks } from '../types/logger-hooks.js';
import type { AtomLoggerStoreState } from '../types/store.js';

/**
 * Track unmounted atoms.
 */
export function trackUnmounted(
  loggerHooks: LoggerHooks,
  loggerState: AtomLoggerStoreState,
  buildingBlocks: Readonly<BuildingBlocks>,
): void {
  loggerHooks.onVisibleAtomUnmounted.add((atom) => {
    onAtomUnmounted(loggerState, buildingBlocks, atom);
  });
}
