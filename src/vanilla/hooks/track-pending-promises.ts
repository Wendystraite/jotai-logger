import {
  INTERNAL_KEY_atomStateMap,
  INTERNAL_isPromiseLike as isPromiseLike,
} from 'jotai/vanilla/internals';
import type {
  INTERNAL_BuildingBlocks as BuildingBlocks,
  INTERNAL_AtomState as AtomState,
} from 'jotai/vanilla/internals';

import type { AnyAtom } from '../types/event.js';
import type { LoggerHooks } from '../types/logger-hooks.js';
import type { AtomLoggerStoreState } from '../types/store.js';
import { filterAtoms } from '../utils/filter-atoms.js';
import { shouldShowAtom } from '../utils/should-show-atom.js';

/**
 * Tracks pending promises of atoms.
 */
export function trackPendingPromises(
  loggerHooks: LoggerHooks,
  loggerState: AtomLoggerStoreState,
  buildingBlocks: Readonly<BuildingBlocks>,
): void {
  const onAtomRead = (_atom: AnyAtom, atomState: AtomState) => {
    if (!isPromiseLike(atomState.v)) return;

    const atomStateMap = buildingBlocks[INTERNAL_KEY_atomStateMap];
    for (const dependency of atomState.d.keys()) {
      if (!shouldShowAtom(loggerState, dependency)) continue;
      const dependencyAtomState = atomStateMap.get(dependency);
      const pendingPromises = filterAtoms(dependencyAtomState?.p, loggerState);
      const depEvents = loggerState.currentTransactionEventsByAtom.get(dependency);
      if (!depEvents) continue;
      for (const event of depEvents) {
        /* v8 ignore next -- dep passed shouldShowAtom so filterAtoms always returns non-empty -- @preserve */
        if (pendingPromises?.size) event.pendingPromises = pendingPromises;
        else delete event.pendingPromises;
      }
    }
  };

  loggerHooks.onAtomRead.add(onAtomRead);
}
