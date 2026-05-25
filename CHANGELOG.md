# jotai-logger

## 5.1.1

### Patch Changes

- 3a01f7d: perf: skip dep tracking allocations when dependencies are stable

  In `onAtomRead`, 3 Sets were allocated on every atom read even when deps
  hadn't changed: `filterAtoms()` result + `addedDependencies` + `removedDependencies`.

  Extract `areDepsStable()` which checks `atomState.d` vs `previousDependencies`
  with an O(1) size comparison then an O(n) element check.
  If deps are stable, return immediately before any `filterAtoms` call.

  Some scenarios show +1% to +5% improvement.

- 37b4a31: perf: use filterAtoms for dep building in trackDependencies

  Replace the manual `shouldShowAtom` loop over `atomState.d.keys()`
  with `filterAtoms()`, and add an `Iterable<AnyAtom>` overload to avoid an
  intermediate `Set` allocation. Gain between 1-6% in benchmarks.

- d289038: perf: push enabled/shouldShowAtom checks to the outermost call sites

  Move the check if the logger is enabled to the top of onStoreGet/Set/Sub so
  that a disabled logger immediately delegates to the parent store, bypassing
  all transaction and hook machinery.

  Move shouldShowAtom checks to hook entry points (trackMounted,
  trackUnmounted, trackValueChanges, trackDestroyed) so that private
  atoms are filtered before any callback is invoked rather than inside
  callback chains.

  Simplify shouldShowAtom to handle only atom visibility (debugPrivate
  and the shouldShowAtom callback); enabled and string-atom handling are
  now the responsibility of call sites.

  Standard benchmarks are neutral (changes save 1-2 property accesses
  per event). Main benefit is when the logger is disabled : get/set/sub
  become near-zero-overhead passthroughs.

- dd1117c: perf: add per-transaction atom events Map index for O(1) lookup

  Replace O(n) linear scans of transaction events in dependencies and promises tracking with a Map index built incrementally as events are added and reset at the end of each transaction.

  Some scenarios show +16% to +32% improvement. All other scenarios are neutral or slightly faster. No regressions.

- d6e1ac6: perf: skip filterAtoms loop when all atoms are guaranteed visible

  Add `shouldFilterAtoms(loggerState)` that returns false when the logger
  doesn't need to filter atoms. In that case `filterAtoms` returns the atoms
  directly, skipping per-atom `shouldShowAtom` calls entirely.
  No measurable impact on benchmarks.

- 96a71bc: refactor: introduce LoggerHooks for centralized event routing

  The logger wires internal jotai store hooks to new logger hooks
  that also apply conditions (like if the logger is enabled, the atom
  should be shown, ..) centrally.

  This replaces the previous approach where each tracker self-registered
  directly on storeHooks with repeated filtering logic.

  Some scenarios show +5% improvement. All other scenarios are neutral
  or within benchmark noise. No regressions.

## 5.1.0

### Minor Changes

- ca043b1: refactor: remove all internal store proxy hacks

### Patch Changes

- 1d2e58c: fix: fix a rare cases of values not detected as changed

## 5.0.0

### Major Changes

- 4436d69: Split the package into vanilla/react/formatter entry points
  - Split the core logger from its console formatter.
  - The core handle only scheduling and filtering options and accepts a new `formatter` option.
  - The new `consoleFormatter` factory creates the built in console formatter and accepts the old display options (`domain`, `logger`, `colorScheme`, etc.).
  - Add the `formatter` option to `bindAtomsLoggerToStore` and `useAtomsLogger` to replace the default console output with any custom function.

  BREAKING CHANGE:

  Formatting options that were present in `bindAtomsLoggerToStore` and `useAtomsLogger` are now moved to the new `consoleFormatter` factory options.

  ```diff
  - bindAtomsLoggerToStore(store, { stringifyLimit: 100 });
  + const loggedStore = createLoggedStore(store, { formatter: consoleFormatter({ stringifyLimit: 100 }) });
  ```

- 43291e2: Jotai 2.20 support

  Adds support for Jotai 2.20's new internal `INTERNAL_buildStoreRev3` API
  (see [pmndrs/jotai#3293](https://github.com/pmndrs/jotai/pull/3293)).

  BREAKING CHANGE:

  Only jotai 2.20.0 and up is supported due to changes in their internal APIs.

- 496b4e0: Replace the mutation-based API with a derived-store API
  - The store is no longer mutated. Instead, `createLoggedStore` returns a **new** store that shares all internal state with the parent but intercepts `get`, `set` and `sub` for logging.
  - On the React side, `AtomLoggerProvider` propagates the logged store to children via a Jotai `<Provider>`, retrieving the parent store from context automatically.
  - This approach aligns with Jotai's internal `INTERNAL_buildStoreRev2` API introduced in jotai v2.15 (see https://github.com/pmndrs/jotai/pull/3149).

  BREAKING CHANGE:

  A migration guide from v4 to v5 is present in the README. [See link](https://github.com/Wendystraite/jotai-logger#migration-guide). TLDR:
  - `useAtomsLogger` is replaced by `AtomLoggerProvider`, a Provider-like component that automatically picks up the nearest Jotai store from context and wraps children in a new logged store.
  - `bindAtomsLoggerToStore` is replaced by `createLoggedStore` that creates and return a new store.
  - `isAtomsLoggerBoundToStore` removed → use `isLoggedStore`
  - `createLoggedStore` **throws** instead of returning `false`

### Minor Changes

- 096fdc0: fix: retroactively set dependents and pendingPromises on initialized/mounted events

### Patch Changes

- ffa5442: fix: track dependencies that have the same name
- ff5a893: fix: don't add empty or undefined data to events

## 4.0.0

### Major Changes

- ba1d725: Support Jotai 2.18.0

  Internally, registerAbortHandler was replaced from an internal import function to a internal building block.
  Also, Jotai 2.18.0 changed its internal implementation of dependencies that broke jotai-logger dependencies tracking.

  BREAKING CHANGE: only jotai 2.18.0 and up is supported due to changes in their internal APIs.

## 3.1.0

### Minor Changes

- bf47126: feat: add showTransactionEventsCount option

  Add the `showTransactionEventsCount` option to show the number of events
  in a transaction.
  This option is enabled by default.

- 47ea652: feat: auto align transaction components

  Add a new default option "autoAlignTransactions" that automatically
  align transaction components (events count, elapsed time) for
  better readability.

### Patch Changes

- fa631d0: fix: collapse transaction by default

  Collapse grouped transactions by default.
  Since transactions are grouped by default it makes sense to also
  collapse them by default to prevent seeing too much spam when
  investigating events.

## 3.0.0

### Major Changes

- f3c2526: feat: update to jotai 2.14.0

  Support the new jotai internal API `INTERNAL_buildStoreRev2` and drop
  support for older versions of jotai and jotai-devtools.
  Update all dev dependencies.
  Remove all previous hacks made for working with jotai-devtools.

  BREAKING CHANGE: only jotai 2.14.0 and up is supported due to changes
  in their internal APIs.

- 31c78e3: feat: add component owner stack and display name

  Replace the `getStackTrace` option by three new options :
  `getOwnerStack`, `ownerStackLimit` and `getComponentDisplayName`.
  These options allows the logger to better track the React component
  hierarchy by using React 19.1 APIs.

  BREAKING CHANGE: `getStackTrace` is removed and replaced by the new
  experimental options `getOwnerStack` and `getComponentDisplayName`.
  See the README on how to setup these two new options.

- e1561fa: feat: split `groupLogs` option in two options

  Replace `groupLogs` option by the two new options `groupTransactions`
  and `groupEvents`.
  Transactions are still grouped and not collapsed by default.
  Events are now not grouped and collapsed by default.

  BREAKING CHANGE: `groupLogs` option has been removed in favor of
  `groupTransactions` and `groupEvents` options. Just replace it by these
  two new options for the same functionalities.

### Minor Changes

- 958356c: feat: add option `maxProcessingTimeMs` option

  Add a new option `maxProcessingTimeMs` that further improves runtime
  performances by limiting the time spent processing transactions in each
  idle period.
  Transactions are now processed in groups and each group and each group
  is limited to a maximum processing time to prevent blocking the main
  thread. When the time limit is reached, processing continues in the next
  idle period, ensuring UI responsiveness is maintained even when handling
  large queues of transactions.

### Patch Changes

- cceea60: perf: do not call performance.now if not needed

  Do not call `performance.now` if `showTransactionElapsedTime` and
  `showTransactionLocaleTime` are disabled to prevent unnecessary calls.

- d4ff268: perf: do not call getOwnerStack if not needed

  Only retrieve the component's owner stack when a transaction is logged.

- 305481a: fix: retrieve component display name in edge cases

  Retrieve the component's display name when using `useAtom` or
  `useAtomValue` during `subscribed` and `set` calls.

## 2.5.2

### Patch Changes

- 67e6c6e: fix: add jotai 2.14.0 to incompatible versions

  Add jotai >= 2.14.0 to incompatible versions in both the readme and
  peerDependencies : this new version changes some jotai internals that
  broke jotai-logger.

## 2.5.1

### Patch Changes

- f021bc7: perf: don't splice merged events

  Do not use `Array.splice` in transaction events when merging changed
  events preventing unnecessary iterations. Instead, set to `undefined`
  the event's value at its given index and decrement the array's counter.

- 549f614: perf: don't use transaction and event mappings

  Do not use transaction and event mappings when starting transactions and
  events and instead send directly the corresponding transaction or event.
  Makes the code and typing simpler and prevent the need to find which
  transaction or event is used using `Object.values[0]` everywhere,
  a thing that was eating performances. Use numbers as types to prevent
  a costly strings comparison. Use mapping by type where possible.

- 6700925: perf: do not copy meta in log pipelines

  Instead of instantiating multiple objects containing meta data in log
  pipelines, assign these values directly to the shared context.
  This prevents lots of instantiations, copies and gc.

## 2.5.0

### Minor Changes

- 300c383: feat: synchronous logging

  Add three new options: `synchronous`, `transactionDebounceMs` and
  `requestIdleCallbackTimeoutMs`. These options can further customize the
  logger behavior either by logging everything immediately or waiting
  longer for the browser to be idle before logging. Each use case is
  explained in the README. Add tests for each option.

### Patch Changes

- 34a0327: fix: handle direct store calls inside transactions
  - Handle the rare case where store methods are called inside
    transactions (e.g. store.get called inside a store.sub). This can
    happen in some advanced use cases in some Jotai libraries.
  - Instead of showing a new transaction, merge the nested transaction
    into the existing one.
  - Update tests for this use case.
  - Also update the existing jotai-effect test that was exactly doing
    that. Add a test for the stack-traces parsing since jotai-effect does
    not cover this case anymore.

## 2.4.0

### Minor Changes

- e4a48f8: feat: atom dependencies tracking
  - Add a new event shown when dependencies of an atom have changed.
    This event is not shown for initial dependencies to prevent spam.
  - Add tests for that to maintain a full coverage.
  - Document it in the README.

### Patch Changes

- 1936212: fix: don't bind the store if already bound
  - Support calling multiple times `bindAtomsLoggerToStore` to a store.
    Instead of binding the store multiple times, just bind it once and
    changes the store options for each new call.
  - Add some tests to check that the store does not log anything if bound
    and disabled.

- 035bd58: fix: do not log mounted dependencies

  Instead of logging "dependencies", "mounted dependencies" and "mounted
  dependents", only log "dependencies" and "dependents". We already know
  that an atom is mounted with the corresponding event and Jotai internals
  guarantee that a mounted atom has all its dependencies mounted so
  showing both dependencies and mounted dependencies is pointless.
  This also has the benefits of better performances since we don't need to
  convert both lists to strings.

## 2.3.2

### Patch Changes

- abc54c0: fix: merge transactions waiting for same promise

  Instead of only merging a promise resolved or rejected in the promise
  pending transaction, also merge multiple promise resolved or rejected
  that happens at the same time. This usually means that these promises
  were waiting for the same promise to settle. Add test.

## 2.3.1

### Patch Changes

- 77616b7: fix: invalid transactions elapsed time
  - Some transaction elapsed time were incorrect due to the internal
    debouncing of transaction events. Now store the end timestamp before
    debouncing.
  - Fix some tests that were clearly showing the debouncing time in the
    transaction elapsed time.
  - Cleanup internal code to always call flushTransactionEvents inside
    endTransaction. Also cleanup / simplify how the current transaction is
    stored.

- a6c4df9: fix: prevent crashes if bound store is changed

  Change internal code to prevent crashes if Jotai internals are not
  exposed anymore after the store is bound.

- 5554d19: fix: don't merge promise in invalid transactions

  Only merge a promise resolved or rejected in the promise pending
  transaction. Add tests.

- a858bb2: perf: better perfs when not logging some atoms

  Do not add a transaction in the logging scheduler if it don't need to be
  logged because either there are no events to log or all atoms are
  private/ignored. The scheduler doesn't need to schedule these
  transactions resulting in a more fluid output. This also prevents
  useless calculations when adding it and trying to log it.

- 48e3e20: fix: no crash if stringify don't returns a string

  Fix a potential crash if the stringify option returns invalid data.

## 2.3.0

### Minor Changes

- 27bdda5: feat: add "getStackTrace" option
  - Add a "getStackTrace" option to provide your own function to retrieve
    the stack trace. If used, the logger will try to find the React
    component that triggered the transaction.
  - Remove stacktrace.js dependency
  - Document in the README how this option works and show an example
    using stacktrace-js.
  - Add unit and integration tests for stack traces.

## 2.2.0

### Minor Changes

- 07fb009: feat: better performances by scheduling logs
  - Debounce all received events by 250ms in transactions and schedule all
    transactions to be logged using either window.requestIdleCallback or
    setTimeout. requestIdleCallback queues transactions to be logged
    during a browser's idle periods with a maximum timeout of 250ms per
    transaction. This ensure that the logger does not impact too much the
    application performances.
  - Explain logging performances in the README.
  - Add tests for both the debouncing and the scheduling.

## 2.1.0

### Minor Changes

- be06395: feat: add "stringify" option
  - Add a "stringify" option to provide your own function to stringify
    data in the logs. Document it in the README.
  - Handle more complex objects with the built-in stringify function using
    "toString" if present. Add more unit tests.

### Patch Changes

- 46376c1: fix: don't log dependents before they are mounted
  - Don't log dependents atoms in a log before they are mounted.
    This also prevent the incorrect data to be logged in a "mount" event.

## 2.0.1

### Patch Changes

- 0f8a14c: fix: display atoms with custom toString method

  Show the full string returned by toString instead of "atom" if an atom
  has a custom .toString method.

- fddaeb3: fix: do not show atom name in unknown transactions

  Do not show the name of the atom in the transaction log if the atom was
  updated outside of a normal transaction. This can happen for example if
  an atom is set in a setTimeout inside an atom setter.

- 13aafca: fix: log the previous value of an aborted promise

  If a promise was aborted, the next promise was logged as an initial
  promise and without the old settled value. Now it show that it wasn't an
  initial promise and log correctly the old settled value.

## 2.0.0

### Major Changes

- 1085092: feat: stringifyValues and formattedOutput options

  Add two new options for the logger:
  - stringifyValues to stringify data in the logs.
    - If enabled, it will be like before : the state of atoms, arguments,
      ect.. will be stringified in the log.
    - If disabled, the data will be logged in the console as is without
      any formatting.
  - formattedOutput to use colors/formatting in the console.
    - If enabled, It will display colors and data using the browser
      console's string substitutions like %c and %o.
    - If disabled, only plain text and data will be displayed.
  - Both options are obviously tested.
  - Also add tests for the stringified data.

  BREAKING CHANGE: `plainTextOutput` is replaced by `formattedOutput`.
  Just replace `plainTextOutput: true` by `formattedOutput: false` if
  you used this option.

## 1.1.0

### Minor Changes

- 2e7c4d4: feat: merge value changes in the same transaction

  If multiple "changed" events occurs in the same transaction, merge them
  together to prevent spam. The merge event will contains multiple old
  values instead of one. It will be displayed with the number of times it
  was changed with the first old value.

- fbe918e: feat: jotai-devtools compatibility

  The logger is now fully compatible with jotai-devtools. It wasn't the
  case before becose jotai-devtools create a custom store without giving
  access to jotai's private API (a.k.a. buildingBlocks).
  The logger now check whenever the given jotai store is a dev store and
  bind the logger to it.
  It also try to bind to any other custom store that exposes the API in
  another keyed symbol.
  Add tests for both cases.
  Add jotai-devtools as a peer dependency.

### Patch Changes

- 89fb980: fix: atom name color was gray instead of black

  The debug label of atoms was gray instead of being black if it didn't
  contain slashes "/". In this other case it is normal to have the names
  before the last slash in gray. Add a test for that.

- 375cbae: refactor: remove "enableDebugMode" internal option

  Remove the hidden "enableDebugMode" option from the logger.
  It was not tested and not useful.
  If there is a need to log data that was shown by this option, a new
  public option will be added.

## 1.0.2

### Patch Changes

- 6e4f056: fix: prevent crash on custom store
  - Prevent the logger from crashing if the provided store does not
    contain Jotai's internal symbol for building blocks.
  - The `bindAtomsLoggerToStore` now returns a boolean confirming whether
    the logger was successfully bound to the provided store.
  - Add tests for that.

## 1.0.1

### Patch Changes

- 06954c2: Remove React and Jotai from dependencies
