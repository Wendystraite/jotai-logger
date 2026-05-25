import type { AnyAtom } from '../types/event.js';
import type { AtomLoggerStoreState } from '../types/store.js';

export function shouldShowAtom(loggerState: AtomLoggerStoreState, atom: AnyAtom): boolean {
  if (!loggerState.options.shouldShowPrivateAtoms && atom.debugPrivate === true) {
    return false;
  }
  if (loggerState.options.shouldShowAtom) {
    return loggerState.options.shouldShowAtom(atom);
  }
  return true;
}
