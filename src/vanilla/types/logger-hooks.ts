import type { INTERNAL_AtomState as AtomState } from 'jotai/vanilla/internals';

import type { AnyAtom } from './event.js';

/**
 * Pre-filtered event hooks passed to every tracker.
 */
export interface LoggerHooks {
  /**
   * Listener to notify when the atom is created, the logger is enabled, and `shouldShowAtom` returns true for the atom.
   * @see {@link StoreHooks.i}
   */
  onVisibleAtomCreated: LoggerHook<[atom: AnyAtom]>;
  /**
   * Listener to notify when the atom is read and the logger is enabled.
   * @see {@link StoreHooks.r}
   */
  onAtomRead: LoggerHook<[atom: AnyAtom, atomState: AtomState]>;
  /**
   * Listener to notify when the atom is read, the logger is enabled, and `shouldShowAtom` returns true for the atom.
   * @see {@link StoreHooks.r}
   */
  onVisibleAtomRead: LoggerHook<[atom: AnyAtom, atomState: AtomState]>;
  /**
   * Listener to notify when the atom value is changed, the logger is enabled, and `shouldShowAtom` returns true for the atom.
   * @see {@link StoreHooks.c}
   */
  onVisibleAtomChanged: LoggerHook<[atom: AnyAtom]>;
  /**
   * Listener to notify when the atom is mounted and the logger is enabled.
   * @see {@link StoreHooks.m}
   */
  onAtomMounted: LoggerHook<[atom: AnyAtom]>;
  /**
   * Listener to notify when the atom is mounted, the logger is enabled, and `shouldShowAtom` returns true for the atom.
   * @see {@link StoreHooks.m}
   */
  onVisibleAtomMounted: LoggerHook<[atom: AnyAtom]>;
  /**
   * Listener to notify when the atom is unmounted, the logger is enabled, and `shouldShowAtom` returns true for the atom.
   * @see {@link StoreHooks.u}
   */
  onVisibleAtomUnmounted: LoggerHook<[atom: AnyAtom]>;
}

/**
 * A simple subscriber interface : trackers call `.add` to register their handler.
 */
export interface LoggerHook<TArgs extends unknown[]> {
  add(handler: (...args: TArgs) => void): void;
}
