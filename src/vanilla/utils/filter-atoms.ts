import type { AnyAtom } from '../types/event.js';
import type { AtomLoggerStoreState } from '../types/store.js';
import { shouldFilterAtoms } from './should-filter-atoms.js';
import { shouldShowAtom } from './should-show-atom.js';

export function filterAtoms(
  atoms: Iterable<AnyAtom>,
  loggerState: AtomLoggerStoreState,
): Set<AnyAtom>;

export function filterAtoms(
  atoms: Iterable<AnyAtom> | Set<AnyAtom> | undefined,
  loggerState: AtomLoggerStoreState,
): Set<AnyAtom> | undefined;

export function filterAtoms(
  atoms: Iterable<AnyAtom> | Set<AnyAtom> | undefined,
  loggerState: AtomLoggerStoreState,
): Set<AnyAtom> | undefined {
  if (!atoms || ('size' in atoms && atoms.size === 0)) {
    return undefined;
  }
  if (!shouldFilterAtoms(loggerState)) {
    return new Set(atoms);
  }
  const result = new Set<AnyAtom>();
  for (const atom of atoms) {
    if (shouldShowAtom(loggerState, atom)) {
      result.add(atom);
    }
  }
  return result;
}
