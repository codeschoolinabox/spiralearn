# utils/

Pure utility functions for deep object operations, plus a few small
cross-cutting helpers. No DOCS.md: no data crosses this module's files.
JavaScript's built-in object tools (`Object.assign`, spread, `Object.freeze`)
are all shallow — most of these utilities fill that gap for immutable-style
programming with nested data structures; `debounce` and `freezeInPlace` are the
stateful exceptions (see Design Principles).

## Utilities

### deep-clone

Creates a deep copy of any JavaScript value. Handles nested objects, arrays, and
special types (Date, RegExp, Set, Map) while detecting circular references.

Functions (including async functions and class constructors) are passed through
by reference — the clone contains the same callable function as the original.
All other non-primitive types are deeply cloned into new references.

```typescript
import deepClone from './deep-clone.js';

const original = { date: new Date(), nested: { value: 1 } };
const cloned = deepClone(original);
// cloned.date is a new Date instance
// cloned.nested is a different reference from original.nested

const withFn = { transform: (x: string) => x.toUpperCase() };
const clonedWithFn = deepClone(withFn);
// clonedWithFn.transform === withFn.transform  (same reference, callable)
```

### deep-freeze

Recursively freezes a deep copy of an object. Unlike `Object.freeze` which is
shallow and mutates in-place, this creates a clone and freezes the clone — the
original is untouched.

```typescript
import deepFreeze from './deep-freeze.js';

const original = { nested: { value: 1 } };
const frozen = deepFreeze(original);

original.nested.value = 2; // still works — original not frozen
frozen.nested.value = 3; // TypeError in strict mode
```

### deep-freeze-in-place

Freezes an object and all nested objects/arrays IN PLACE — no clone, no copy.
The input reference IS the frozen result. Use for objects you just built; never
for caller-provided data.

```typescript
import deepFreezeInPlace from './deep-freeze-in-place.js';

const result = { meta: { preset: 'detailed' }, options: { limit: 100 } };
const frozen = deepFreezeInPlace(result);

console.log(frozen === result); // true — same reference
frozen.meta.preset = 'overview'; // TypeError in strict mode
```

Contrast with `deepFreeze` which clones first (for objects you don't own).

### freeze-in-place

`freezeInPlace(value)` freezes an object and every object or array reachable
through `Object.values` IN PLACE and returns the same reference — the freeze for
objects you just built (`cloneAndFreeze` is the one for objects you don't own).
It is safe on cycles, and returns primitives and `null` unchanged.

- **No depth limit**: the walk keeps its own stack, so a chain nested 100,000
  deep freezes without overflowing the stack.
- **An exact skip**: every object a call walked is recorded once the call
  returns, and a later call skips a recorded object and everything under it.
  Freezing a new node that holds children an earlier call froze costs the new
  node, not the children. An object frozen some other way (a shallow
  `Object.freeze`) is not recorded, so it is still walked and its children still
  frozen.

Its stated limits:

- An enumerable getter is read by the first call that freezes its object only; a
  later call neither reads it again nor freezes what it now returns, so it no
  longer throws where that read would. A Proxy is read the same way: a recorded
  Proxy revoked since is skipped, not thrown on.
- Non-enumerable properties, `Symbol` keys, function values and the contents of
  a `Map` or `Set` are not walked, so they are not frozen.
- A call that throws — `Object.freeze` throws on a non-empty typed array —
  leaves an unspecified part of the graph frozen and records nothing.
- Recording slows superlinearly past about a million live recorded objects.
- Each copy of `freeze-in-place.ts` (in `src/lib/utils/` and
  `src/lib/study-lenses/lib/utils/`) keeps its own record: a graph one copy
  froze is walked again by the other — the same result, more work.
- Beside `deepFreezeExcept`, it is the only freeze here without a depth limit:
  `deepFreezeInPlace`, `deepFreeze` and the clone step of `cloneAndFreeze`
  (`deepClone`) still recurse, so a deep enough chain overflows the stack, and
  what they freeze is not recorded.

```typescript
import freezeInPlace from './freeze-in-place.js';

const shared = freezeInPlace({ deep: { value: 1 } });
const wrapper = freezeInPlace({ shared }); // walks wrapper, skips shared

console.log(wrapper.shared === shared); // true — shared by identity
```

### deep-merge

Recursively merges two objects with the second (user) taking precedence. Arrays
are replaced completely — no element-by-element merging.

```typescript
import deepMerge from './deep-merge.js';

const preset = { vars: { read: false, write: true } };
const user = { vars: { read: true } };
const result = deepMerge(preset, user);
// result: { vars: { read: true, write: true } }
```

### deep-equal

Recursively compares two values for structural equality. Handles the same type
universe as `deepClone`: primitives, Date, RegExp, Array, Set, Map, and plain
objects.

```typescript
import deepEqual from './deep-equal.js';

deepEqual({ a: 1, b: [2, 3] }, { a: 1, b: [2, 3] }); // true
deepEqual(new Date('2024-01-01'), new Date('2024-01-01')); // true
deepEqual([1, 2], [1, 2, 3]); // false
```

### is-plain-object

Predicate that returns true only for `{}` literals and
`Object.create(Object.prototype)`. Class instances (Date, RegExp, Set, Map,
custom classes) and `Object.create(null)` are not plain objects.

```typescript
import isPlainObject from './is-plain-object.js';

isPlainObject({}); // true
isPlainObject(new Date()); // false
isPlainObject([]); // false
isPlainObject(null); // false
```

Used internally by `deepMerge` and `deepEqual` to distinguish plain objects from
other object types before attempting recursive structural operations.

### debounce

Trailing-edge debounce. Wraps a function so it runs once after `ms` of idle;
rapid calls within the window reset the timer and the last call's arguments win.
The returned wrapper carries a `.cancel()` method that drops any pending
invocation (a no-op when nothing is pending) — safe to call from a React effect
cleanup. The deferred call returns `void` (there is no synchronous result).

```typescript
import debounce from './debounce.js';

const refresh = debounce(loadData, 200);
refresh('a');
refresh('b'); // only the 'b' call survives
// ...200ms later → loadData('b') runs once

refresh.cancel(); // drop a pending invocation
```

### seeded-random

The nth value of a reproducible pseudo-random series in `[0, 1)`, from a seed —
mulberry32 written as a pure function of `(seed, index)`, so any value can be
asked for without producing the ones before it. Two callers handed the same seed
draw the same series, which is what lets a lens re-roll an exercise on purpose
and reproduce a failing one from its seed alone. It knows no language and no
lens, so every lens reaches it here.

```typescript
import seededRandom from './seeded-random.js';

const series = (index: number) => seededRandom(42, index);
series(4); // the fifth value, without the first four
```

## Design Principles

- **Pure functions**: No side effects, same input always produces same output.
  **Exceptions**: `deepFreezeInPlace` intentionally mutates its input —
  acceptable because it's only used on freshly-built objects we own, before any
  reference escapes; `freezeInPlace` freezes its input in place for the same
  reason, and keeps one module-level `WeakSet` of the objects its completed
  calls froze — hidden state shared by every caller, the only module-level state
  here. The set changes how much a call walks, never the reference it returns
  or, for data properties, what ends up frozen; a getter or Proxy it no longer
  reads can no longer throw. It holds its entries weakly, so it keeps nothing
  alive. `debounce` is stateful by nature: it holds the pending timer in a
  mutable closure (the deliberate low-level exception in DEV.md §8) and
  schedules a deferred side-effecting call
- **Browser-compatible**: No `structuredClone` — works in all modern browsers
- **Type-preserving**: Generics maintain TypeScript types through operations
- **Circular reference safety**: `deepClone` detects cycles; `deepEqual` tracks
  visited pairs to handle circular references in distinct objects;
  `freezeInPlace` skips an object it has already walked in the same call
