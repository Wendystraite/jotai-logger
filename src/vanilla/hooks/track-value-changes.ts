import {
  type INTERNAL_BuildingBlocks as BuildingBlocks,
  type INTERNAL_AtomState as AtomState,
  INTERNAL_KEY_atomStateMap,
} from 'jotai/vanilla/internals';

import { onAtomValueChanged } from '../callbacks/on-atom-value-changed.js';
import type { AnyAtom } from '../types/event.js';
import type { LoggerHooks } from '../types/logger-hooks.js';
import type { Store, AtomLoggerStoreState } from '../types/store.js';

/**
 * Track atom value initialization and changes.
 */
export function trackValueChanges(
  loggerHooks: LoggerHooks,
  loggedStore: Store,
  loggerState: AtomLoggerStoreState,
  buildingBlocks: Readonly<BuildingBlocks>,
): void {
  const previousAtomValues = new WeakMap<AnyAtom, unknown>();

  /** Emit the initialized event when the atom first gets a value (via first read). */
  const onVisibleAtomRead = (atom: AnyAtom, atomState: AtomState) => {
    if (previousAtomValues.has(atom)) return;

    /* v8 ignore next -- value should always be present when storeHooks.r fires -- @preserve */
    if (!('v' in atomState)) return;

    const newValue = atomState.v;
    previousAtomValues.set(atom, newValue);
    onAtomValueChanged(loggedStore, loggerState, buildingBlocks, atom, {
      isInitialValue: true,
      newValue,
    });
  };

  /** Emit changed (or initialized for write-before-read) when storeHooks.c fires. */
  const onVisibleAtomChanged = (atom: AnyAtom) => {
    const atomStateMap = buildingBlocks[INTERNAL_KEY_atomStateMap];
    const atomState = atomStateMap.get(atom);

    if (!atomState || !('v' in atomState)) return;

    const newValue = atomState.v;

    if (!previousAtomValues.has(atom)) {
      previousAtomValues.set(atom, newValue);
      onAtomValueChanged(loggedStore, loggerState, buildingBlocks, atom, {
        isInitialValue: true,
        newValue,
      });
    } else {
      const oldValue = previousAtomValues.get(atom);
      previousAtomValues.set(atom, newValue);
      onAtomValueChanged(loggedStore, loggerState, buildingBlocks, atom, {
        isInitialValue: false,
        oldValue,
        newValue,
      });
    }
  };

  loggerHooks.onVisibleAtomRead.add(onVisibleAtomRead);
  loggerHooks.onVisibleAtomChanged.add(onVisibleAtomChanged);
}
