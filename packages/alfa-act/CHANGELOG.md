# @siteimprove/alfa-act

## 0.121.0

## 0.120.0

### Minor Changes

- **Breaking:** The `Rule.Event` factory helpers `start`, `end`, `startApplicability`, `endApplicability`, `startExpectation`, and `endExpectation` have been removed. ([#2152](https://github.com/Siteimprove/alfa/pull/2152))

  Emitting the paired `start`/`end` performance marks is now the responsibility of the new `Rule.Instrument`, whose
  `phase(name, work)` operation brackets a named span of work. Code that constructed these events directly should
  route timing through the `Instrument` instead. `Rule.Event.of` and `Rule.Event.isEvent` remain available.

- **Breaking:** `Rule` is now a type alias (`Atomic | Composite`) rather than an exported abstract class. ([#2152](https://github.com/Siteimprove/alfa/pull/2152))

  The abstract base class is no longer re-exported, so `Rule` is no longer a class or constructor at runtime.
  The `Rule` namespace object still exists (it carries `isRule`, `Atomic`, `Composite`, and `Event`), but code that
  used `Rule` as a value, `instanceof Rule` checks, or subclassing the abstract base, must be updated to reference
  `Rule.Atomic` or `Rule.Composite` directly, or use `Rule.isRule` in place of `instanceof`.

## 0.119.0

## 0.118.0

## 0.117.0

## 0.116.0

### Minor Changes

- **Added:** `Finding.isConclusive` and `Finding.isInconclusive` type guards are now available. ([#2103](https://github.com/Siteimprove/alfa/pull/2103))

- **Breaking:** All functionalities now use `Promise` instead of `Future`. ([#2104](https://github.com/Siteimprove/alfa/pull/2104))

  The return value of `Rule#evaluate` is now a `Promise`, not a `Future`. It can still be awaited the same way, but that may break some chaining; see the `alfa-future` changelog for migration hints.

  Oracles now return a `Promise` instead of a `Future`; most notably, oracles builders will now have to use `Promise.resolve(result)` instead of `Future.now(result)`.

  Upon evaluating several rules (atomic rules in a composite, or doing a full audit), the rules are now evaluated concurently instead of sequentially (using `Promise.all` instead of `Future.traverse`). This means that there is no guarantee in the evaluation order anymore, or in the emitting order of performance events which may be interleaved between rules.

  This also fixes an issue where outcomes of rules that are evaluated several times in a given audit (typically, atomic rules shared between composite one) were sometimes duplicated.

### Patch Changes

- **Fixed:** `Question.answerIf` now correctly handles being chained. ([#2103](https://github.com/Siteimprove/alfa/pull/2103))

## 0.115.1

## 0.115.0

## 0.114.3

### Patch Changes

- **Changed:** Internal overhaul of the code structure with no outside impact. ([`6371d0a`](https://github.com/Siteimprove/alfa/commit/6371d0a1ad09fc5260c05e4b43c90efdfb86b87d))

## 0.114.2

## 0.114.1

## 0.114.0

## 0.113.0

### Minor Changes

- **Breaking:** `Diagnostic.empty` is now a function with 0 parameters, instead of a constant. ([#2036](https://github.com/Siteimprove/alfa/pull/2036))

  This matches better the singleton pattern that we use for empty instances in other packages.

### Patch Changes

- **Added:** A new `Finding` type alias is now available in place of the `Either` that was returned when conducting an interview, with the `Left`/`Right` parts called conclusive/inconclusive findings. The underlying type is the same, this is just an alias for convenience. ([#2036](https://github.com/Siteimprove/alfa/pull/2036))

## 0.112.0

## 0.111.0

## 0.110.0

## 0.109.0

## 0.108.2

## 0.108.1

## 0.108.0

## 0.107.0

## 0.106.1

## 0.106.0

## 0.105.0

### Patch Changes

- **Added:** Test coverage data is now included in all packages, as well as at global level. ([#1878](https://github.com/Siteimprove/alfa/pull/1878))

## 0.104.1

## 0.104.0

## 0.103.3

## 0.103.2

## 0.103.1

## 0.103.0

## 0.102.0

## 0.101.0

## 0.100.1

## 0.100.0

### Patch Changes

- **Fixed:** Serialization options are now correctly forwarded when serializing questions. ([#1767](https://github.com/Siteimprove/alfa/pull/1767))

## 0.99.0

### Patch Changes

- **Added:** A minimal serialization of rules (and outcomes), including only the URI, is now available. ([#1765](https://github.com/Siteimprove/alfa/pull/1765))

## 0.98.0

### Patch Changes

- **Changed:** Classes that do not implement the Singleton pattern now have `protected` constructor and can be extended. ([#1735](https://github.com/Siteimprove/alfa/pull/1735))

## 0.97.0

## 0.96.0

## 0.95.0

## 0.94.1

## 0.94.0

## 0.93.8

## 0.93.7

## 0.93.6

## 0.93.5

## 0.93.4

## 0.93.3

## 0.93.2

## 0.93.1

## 0.93.0

## 0.92.0

### Minor Changes

- **Changed:** Alfa packages are now (also) published on the npmjs registry. ([`5b924adf304b6f809f4c8b9d5a2f4a8950d5b10b`](https://github.com/Siteimprove/alfa/commit/5b924adf304b6f809f4c8b9d5a2f4a8950d5b10b))

## 0.91.2

## 0.91.1

## 0.91.0

### Minor Changes

- **Changed:** Dummy minor version to experiment with publish flow, use the previous or next minor version instead. ([`2a62d8a43e294ee56c18315c8fad29fbdc18c0df`](https://github.com/Siteimprove/alfa/commit/2a62d8a43e294ee56c18315c8fad29fbdc18c0df))

## 0.90.1

## 0.90.0

## 0.89.3

## 0.89.2

### Patch Changes

- **Changed:** Trying to fix a problem in generating provenance statements ([#1674](https://github.com/Siteimprove/alfa/pull/1674))

## 0.89.1

### Patch Changes

- **Added:** Trying to publish Alfa packages on the npm registry ([#1673](https://github.com/Siteimprove/alfa/pull/1673))

## 0.89.0

## 0.88.0

### Minor Changes

- **Fixed:** The publish flow was updated to a new version. ([`a2f19cf9a6c7c72b8bf085597e4f1a95ac3e4eb2`](https://github.com/Siteimprove/alfa/commit/a2f19cf9a6c7c72b8bf085597e4f1a95ac3e4eb2))

  Some 0.87.\* versions were generating uninstallable package. This should be fixed now.

## 0.87.12

## 0.87.11

## 0.87.10

## 0.87.7

## 0.87.6

## 0.87.5

## 0.87.4

## 0.87.3

## 0.87.2

## 0.87.1

## 0.87.0

### Minor Changes

- **Breaking:** Optional serialization type parameters have been removed. ([#1651](https://github.com/Siteimprove/alfa/pull/1651))

### Patch Changes

- **Fixed:** Serialization options are now propagated in `.toJSON()` for all classes extending `Diagnostic`. ([#1651](https://github.com/Siteimprove/alfa/pull/1651))

## 0.86.2

## 0.86.1

## 0.86.0

### Minor Changes

- **Breaking:** TS resolution has been changed to `Node16`, target to `es2022`. ([#1636](https://github.com/Siteimprove/alfa/pull/1636))

- **Breaking:** Alfa is now distributed as ESM rather than CJS modules; projects using it must be ESM or use dynamic `import()`. ([#1636](https://github.com/Siteimprove/alfa/pull/1636))

  ⚠️ This is the last of a series of changes on the internal structure and build process of distributed packages that was started with v0.85.0.

## 0.85.1

## 0.85.0

### Minor Changes

- **Breaking:** The .js files are now built in the `dist` folder rather than in `src`. ([#1628](https://github.com/Siteimprove/alfa/pull/1628))

  ⚠️ This is the first of a series of changes on the internal structure and build process of distributed packages. It is probably better to not use this version and wait until more of these internal changes have been done to jump directly to the final result. We are internally releasing these changes for validation purpose only.

  This should not impact consumers, the `package.json` files should be set correctly to consume these files.

## 0.84.0

## 0.83.1

## 0.83.0

## 0.82.0

### Minor Changes

- **Added:** Verbosity option has been added to JSON serialization of alfa-tree `Node` and to `Outcome` and `Group`. ([#1618](https://github.com/Siteimprove/alfa/pull/1618))

- **Breaking:** Node 18 is no longer supported. ([#1618](https://github.com/Siteimprove/alfa/pull/1618))

## 0.81.0

### Patch Changes

- **Added:** Each package now contains its internal dependency graph in its `docs` directory. ([#1610](https://github.com/Siteimprove/alfa/pull/1610))

## 0.80.0

## 0.79.1

## 0.79.0

## 0.78.2

## 0.78.1

## 0.78.0

### Patch Changes

- **Added:** `Ouctome` can now be produced with a `Mode.Manual`. ([#1587](https://github.com/Siteimprove/alfa/pull/1587))

  This is intended to merge manual testing results into Alfa ones seamlessly.

## 0.77.0

## 0.76.0

## 0.75.2

## 0.75.1

## 0.75.0

## 0.74.0

## 0.73.0

## 0.72.0

## 0.71.1

## 0.71.0

## 0.70.0

## 0.69.0

## 0.68.0

## 0.67.0

## 0.66.0

## 0.65.1

## 0.65.0

## 0.64.0

## 0.63.3

## 0.63.2

## 0.63.1

## 0.63.0

## 0.62.2

## 0.62.1
