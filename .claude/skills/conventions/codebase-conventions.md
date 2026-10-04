# Codebase conventions

The full rules behind [the conventions summary](./SKILL.md#conventions-summary).

## 1. Export Conventions

**CRITICAL**: All internal files use default-only exports. The export form is a
**file-kind signal**: function files export inline at the top; constant files
keep the named-then-export form at the bottom. A top inline export marks a
behavior file; a bottom name-export marks a value file.

```javascript
// ✅ CORRECT - Function file: inline default export opens the file
export default function myFunction() { ... }

// ✅ CORRECT - Constant file: named, then export at bottom
// (`export default const` is invalid syntax, and an anonymous value would
// have no binding for internal reference — the asymmetry is the signal)
const MY_CONSTANT = Symbol('description');

export default MY_CONSTANT;

// ❌ WRONG - Anonymous default export (no binding; nothing can reference it)
export default function () { ... }

// ❌ WRONG - Named exports in internal files
export function myFunction() { ... }
```

**NO BARREL FILES**: Import directly from the source file. No internal
`index.ts` re-exports.

```javascript
// ✅ CORRECT - Direct imports
import createConfig from './configuring/create.js';
import applyPreset from './configuring/apply-preset.js';

// ❌ WRONG - Barrel imports
import { createConfig, applyPreset } from './configuring/index.js';

// ✅ EXCEPTION - Public API only
import { doThing } from '@study-lenses/this-package';
```

**Import naming**: import under the export's canonical name by default; rename
at the import site only when it genuinely clarifies the consumption context.
(The import path always carries the canonical filename, so provenance greps stay
safe either way.)

## 2. Type Location Convention

Types live **with their module**, not in a centralized location.

| Location                | Purpose                               |
| ----------------------- | ------------------------------------- |
| `src/<module>/types.ts` | Types for that module                 |
| `src/index.ts`          | Re-exports consumer-facing types flat |

<strong>Rules:</strong>

1. Each module has its own `types.ts` (if needed)
2. Types stay with the code they document (transparency, portability)
3. Internal code imports directly from module's `types.ts`
4. `/src/index.ts` re-exports consumer-facing types (flat, no namespace)

Work the human runs as a trial of the drafted governance places types by
[§ Data types and code types](#data-types-and-code-types) instead.

## 2.5. When `any` is OK

The `@typescript-eslint/no-explicit-any` rule is set to **warn** (not error)
because `any` has legitimate uses. All `any` usage MUST be justified during code
review. In `src/lib/study-lenses/**` it is an error, though not in test files
([the lint map](./SKILL.md#what-lint-enforces-and-where)).

<strong>Acceptable uses:</strong>

1. **Dynamic runtime values** — data parsed from JSON, user input, or eval
   results
2. **Untyped library boundaries** — wrapping third-party libraries without type
   definitions
3. **Generic utilities** — functions operating on arbitrary structures
4. **Test fixtures** — intentionally breaking types to test error handling
5. **Stub implementations** — temporary mock data during TDD cycles

<strong>Unacceptable uses:</strong>

- Business logic with known types (use proper interfaces)
- Public API parameters (force callers to use correct types)
- Return values from internal functions (be explicit)
- Lazy typing ("I don't know the type so I'll use `any`")

**Code review requirement:** Every `any` type must have a comment explaining WHY
it's necessary.

## 2.6. Using `eslint-disable` Comments

`eslint-disable` comments are a code review tool, NOT a development shortcut.

<strong>Rules:</strong>

1. **Never add `eslint-disable` in initial implementation** — fix the violation
   instead
2. **Only add during code review** — after discussing with reviewer
3. **Require justification comment** — explain WHY the rule doesn't apply

<strong>Format:</strong>

```typescript
// eslint-disable-next-line rule-name -- Justification for disabling
const problematicCode = ...;
```

## 3. Object-Threading Pattern

Functions accept and return objects with predetermined keys:

```javascript
// Input object with known keys
const input = { code: 'let x = 5', config: expandedConfig };

// Function adds new keys while preserving input
const output = process(input);
// Returns: { code, config, result }
```

## 4. Pure Functional Approach

- No mutations — always return new objects
- No side effects in core functions
- State passed explicitly through parameters
- Deterministic behavior for testing
- Prefer `const`; use `let` only when reassignment is genuinely needed (loop
  counters, accumulators)

## 5. Error Handling Strategy

**Error Classes**: Library errors extend a base error class. This enables
catch-all handling while preserving specific error discrimination via
`instanceof`.

```javascript
// Catch-all for any library error
try {
	const result = await doThing(input);
} catch (error) {
	if (error instanceof BaseError) {
		showUserError(error.message); // Library error - handle gracefully
	} else {
		throw error; // Not ours - propagate
	}
}
```

**General Patterns**:

```javascript
// Graceful degradation for config errors
if (invalidConfig) {
	console.warn('Invalid config value, using default');
	return defaultValue;
}

// Fail fast for critical errors (use specific error classes)
if (!input) {
	throw new ArgumentInvalidError('input', 'Input is required');
}
```

## 6. Function Conventions

Use **named `function` declarations** by default. Arrow functions (`=>`) are
allowed only as short, single-expression forms with implicit return.

### Arrow Functions: When They're Fine

Arrow functions are allowed **only** as anonymous inline callbacks when **all**
of these hold:

1. **Single expression** with implicit return (no `{` body block)
2. **At a glance** — you can read it without slowing down
3. **Inline as a callback** — not assigned to a variable

```javascript
// ✅ — trivial transforms and predicates, inline
users.map((user) => user.id);
items.filter((item) => item.enabled);
values.some((v) => v === null);
amounts.reduce((sum, n) => sum + n, 0);
```

```javascript
// ❌ — assigned to a variable: use a named function declaration
const extractId = (user) => user.id;

// ❌ — has a body block: use a named function declaration
const process = (config) => {
	const expanded = expandShorthand(config);
	return applyPreset(expanded);
};
```

### Named `function` Declarations: Everything Else

```javascript
// ✅ — named function declaration
function processConfig(config) {
	const expanded = expandShorthand(config);
	return applyPreset(expanded);
}
```

### Callbacks Longer Than a Quick Expression

When a callback grows beyond a simple expression, **extract it** as a named
`function` declaration and pass the name into the chain.

```javascript
// ✅ — extracted named functions, passed by name
const results = users.filter(isActiveAdmin).map(formatUserSummary);

function isActiveAdmin(user) {
	return user.status === 'active' && user.role === 'admin' && !user.suspended;
}

function formatUserSummary(user) {
	return {
		id: user.id,
		display: `${user.firstName} ${user.lastName}`,
		since: user.createdAt.toISOString(),
	};
}
```

### File Anatomy: Newspaper Order

Files read top-down like a newspaper: **imports → main → consts → hoisted
helpers**. The main function is the first thing after imports — for function
files it carries the inline `export default`, so the export marker and the main
marker are the same line. Helpers are supporting details, defined below. This is
safe because `function` declarations hoist (and arrows assigned to variables are
banned, so there is nothing in the file that doesn't).

Module-level constants live directly below `main`, above the helpers (imports →
main → consts → helpers). This is safe because a `const` is read only inside a
function body, which runs at call time, after the module has fully evaluated;
`function` declarations hoist, so main and the helpers can read any const
regardless of source position. Consts that reference each other must still be
ordered among themselves.

```javascript
// ✅ — main flow reads top-down, then consts, then helpers below
export default function processCode(config, code) {
	const pipeline = buildPipeline(config);
	const result = executePipeline(pipeline, code);
	return formatOutput(result);
}

const DEFAULT_STAGES = ['parse', 'lint', 'emit'];

function buildPipeline(config) { ... }
function executePipeline(pipeline, code) { ... }
function formatOutput(result) { ... }
```

Work the human runs as a trial of the drafted governance puts types between the
imports and main: [§ Types before main](#types-before-main).

## 7. No `this` Keyword

This is a functional codebase. The `this` keyword is banned.

**Exception**: Low-level code may use `this` when interfacing with libraries
that require it. These modules should be clearly marked.

## 8. No Mutable Closures

Closures over **mutable** variables (`let`, reassigned bindings) are banned in
core code.

```javascript
// ✅ OK - closure over immutable values
function embodyWithClosedConfig({ code }) {
	// cachedConfig was set once and never changes
	return trace({ code, config: cachedConfig });
}

// ❌ BANNED - closure over mutable state
function createCounter(initialCount = 0) {
	let count = initialCount;
	return {
		increment() {
			count++;
			return count;
		},
	};
}
```

**Exception**: Low-level code may use mutable closures when interfacing with
libraries that require stateful patterns. Same boundary as the `this` exception.

## 9. Method Shorthand, Default Empty Object, const

**Method shorthand**: Use method shorthand syntax in object literals.

```javascript
// ✅ CORRECT
const pipeline = {
  process() { ... },
  validate() { ... },
};

// ❌ AVOID
const pipeline = {
  process: function process() { ... },
};
```

**Default empty object**: All functions that destructure object parameters
should provide a default empty object.

```javascript
// ✅ CORRECT
function processConfig({ preset = 'detailed', variables = true } = {}) {}

// ❌ AVOID - no default
function processConfig({ preset = 'detailed', variables = true }) {}
```

**Prefer `const`**: Use `let` only when reassignment is genuinely needed.

## 10. Naming

<strong>Functions: verb first</strong>

```javascript
// ✅ CORRECT
function extractId(user) {}
function isActive(item) {}
function hasPermission(user, action) {}
function createConfig(options) {}
```

**Predicates**: Boolean-returning functions start with `is`, `has`, `can`,
`should`.

**Callbacks: describe the transform** (`extractId` not `mapUser`, `isEnabled`
not `filterItem`).

## 11. Imports, Types, Comments

**Imports**: Always include `.js` extension. Group and order:

```javascript
// 1. External dependencies (node_modules)
import { describe, it } from 'vitest';

// 2. Internal modules (relative paths)
import processConfig from './process-config.js';
import validateInput from '../helpers/validate-input.js';

// 3. Type imports (last)
import type { Config } from './types.js';
```

**DOCS-FLAG**: this example predates the `import/order` config, which orders
`builtin → external → internal → parent → sibling → index`, alphabetized within
each group with a blank line between groups; in `src/**/*.ts(x)` the rule
decides. The fix is to rewrite the example to the config's groups.

**Types**: Prefer `type` over `interface`. Each module can have a `types.ts`
file. Work the human runs as a trial of the drafted governance places types by
[§ Data types and code types](#data-types-and-code-types) instead.

```typescript
// ✅ PREFERRED
type Config = {
	preset: string;
	variables: boolean;
};
```

**Comments**: JSDoc/TSDoc for public functions. Use `@remarks` for
consumer-facing "why" context that should appear in generated API documentation.
Inline comments explain **why**, not what.

```javascript
// ❌ WRONG - says what (obvious from code)
// Loop through users
for (const user of users) {
}

// ✅ CORRECT - says why (not obvious)
// Skip inactive users to avoid rate limiting on the API
for (const user of users.filter(isActive)) {
}
```

A comment — JSDoc included — names no task: no review or finding, no ruling or
its date, no campaign or increment. It says why the code is right as it stands;
who decided it, and when, is in the commit body
([DEV.md § No task references in module docs or code](../../../DEV.md#no-task-references-in-module-docs-or-code),
which also says what a touched file owes).

## 12. Readability Patterns

These patterns shape how code reads, not just what it does. The goal: a reader
should be able to follow a function without holding the whole thing in their
head. Full guide with worked before/after examples:
[readability.md](./readability.md).

## 13. Deep Freeze Return Values

Objects and arrays returned from functions must be deep frozen before leaving
the function boundary. These libraries are consumed by LLMs — freezing catches
accidental mutation at the return boundary rather than producing silent bugs
downstream.

Use the freeze utilities from this package's shared utilities:

```typescript
// One default export per file, no barrel (see § 1. Export Conventions):
import freezeInPlace from '@utils/freeze-in-place.js';
import cloneAndFreeze from '@utils/clone-and-freeze.js';
```

<strong>Two operations, one ownership rule:</strong>

| Operation        | When to use                                         | Behavior                      |
| ---------------- | --------------------------------------------------- | ----------------------------- |
| `freezeInPlace`  | Objects we just built (fresh results, new wrappers) | Freezes in place, same ref    |
| `cloneAndFreeze` | Objects we don't own (caller-provided, external)    | Clones first, returns new ref |

The distinction is about **ownership**: if you just constructed the object
(e.g., a spread result, a new config wrapper), freeze it in place — there's no
reason to clone something nobody else has a reference to. If the object came
from outside (a parameter, imported data), clone-then-freeze to avoid mutating
the caller's data.

<strong>What to freeze:</strong>

- All function return values that are objects or arrays
- Config objects and resolved options
- Constants and shared defaults
- Module-level data structures

<strong>Shape frozen data as plain objects and arrays — not
`Map`/`Set`.</strong>

`Object.freeze` **cannot** make a `Map` or `Set` immutable: their entries live
in internal slots, not ordinary properties, so `Object.freeze(map)` freezes the
container object while `map.set(…)` / `set.add(…)` / `.delete()` / `.clear()`
still succeed (`Date` setters have the same trap). A "frozen" `Map`/`Set` is
therefore a **false immutability guarantee**. Two more strikes at the
serialization boundary: `Map`/`Set` are **silently lossy under
`JSON.stringify`** (`JSON.stringify(new Map([['a', 1]]))` → `'{}'`), and
although they _do_ survive `structuredClone`/`postMessage`, they clone back **as
a `Map`/`Set`** — not the plain-`Record`/array shape this package standardizes
on. Plain objects and arrays freeze hard, `JSON` round-trip, and clone to a
stable shape.

**The rule:** any value that will be **deep-frozen or serialized** (a return
value, a fact, anything that crosses a `postMessage` boundary) uses a
`Record`/plain object (string keys) and arrays — never a `Map`/`Set`. Index by a
stable string key (a path, an id) instead of by object identity. Store
timestamps as epoch numbers or ISO strings, not `Date` (same frozen-slot
mutability, and it does not `JSON` round-trip back to a `Date`). When you hold a
foreign object whose own shape uses `Map`/`Set` (a parser's or analyzer's
internal node), **project the fields you expose into your own plain objects**
rather than holding the foreign object by reference — the projection is what
your freeze can actually guarantee, and it keeps the library's private
bookkeeping off your contract. (Canonical example: `embody`'s
`Entwined`/`Environment` facts expose `byPath` / `byOffset` as frozen
`Record`/array projections keyed by a node path — never the analyzer's `Map`s.)

`Map`/`Set` remain the right tool for **transient, internal computation** that
is never frozen and never serialized — e.g. a build-time `Map<Node, string>`
keyed by object identity, used and discarded within one pass. There,
object-identity keys are a genuine need a `Record` cannot serve, and
immutability is not claimed. (`WeakMap`/`WeakSet` are transient-only by
construction — not enumerable, not serializable — so they never reach a frozen
surface anyway, and they are the natural choice when this case needs
object-identity keys without iteration.) If a `Map`/`Set` ever does end up
inside owned-then-frozen data, document the limitation at that site (the freeze
does not reach its entries). A compile-time `ReadonlyMap` type is **not** a
substitute for projection: it binds only well-typed callers, whereas this freeze
is a runtime guarantee against the untyped LLM consumer
[§ 13. Deep Freeze Return Values](#13-deep-freeze-return-values) exists to
protect — a type annotation cannot enforce it, and it does nothing for `JSON`
serialization.

**Exception:** Performance-critical hot paths where profiling shows freeze
overhead is unacceptable. Document with a `// perf: skip freeze — [reason]`
comment.

```typescript
// ✅ — freshly built result, freeze in place
function createResult(steps, meta) {
	const result = { ok: true, steps, meta };
	return freezeInPlace(result);
}

// ✅ — caller-provided config, clone + freeze
function resolveConfig(userConfig) {
	const resolved = merge(defaults, userConfig);
	return cloneAndFreeze(resolved);
}

// ❌ — returned object is mutable; LLM consumer can accidentally mutate
function createResult(steps, meta) {
	return { ok: true, steps, meta };
}
```

**Freezing does not type-check the shape it freezes, and a union arm needs its
own annotation.** `freezeInPlace<T>(value: T)` infers `T` from whatever it is
handed, so `return freezeInPlace({ ... })` gets **no** excess-property check — a
stray field on the literal is silently legal. Where the return type is a
discriminated union, annotate each arm at construction:

```typescript
// ✅ — the annotation is the guard; a stray field here is a compile error
const bare: Station = { phase, standing: 'bare' };
return freezeInPlace(bare);

// ✅ — equivalent, one line
return freezeInPlace({ phase, standing: 'bare' } satisfies Station);

// ❌ — infers through the generic; `bogus` type-checks clean
return freezeInPlace({ phase, standing: 'bare', bogus: 1 });
```

The annotation reaches **object literals only**. A spread of the same wrong
shape — `{ ...source, standing }` — type-checks clean either way, so where a
union arm is built by spreading, a runtime test is the only guard. Measured
against three region derivers, which had three different idioms and no rule
distinguishing them (`orchestrate ux`, 2026-09-09).

## Drafted rules — trial work only

The rules in this section apply only to work the human runs as a trial of the
drafted governance — its commit bodies carry the dials and no `ceremony`
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).
Each names the rule it replaces in that work; everywhere else, the replaced rule
binds. They replace only the rules they name: the shelf rule
([DEV.md § Module Boundaries](../../../DEV.md#module-boundaries)) and the
artifacts Phase 0 writes at the `ddd` dial's setting still bind trial work,
except that Phase 0's `types.ts` follows
[§ Data types and code types](#data-types-and-code-types).

### Data types and code types

Replaces [§ 2. Type Location Convention](#2-type-location-convention) in trial
work. Which kind of type it is decides where it lives:

- **A type for something statically defined in TypeScript** — a function, a
  constant, an exported object literal — lives in that code's file, unexported,
  between the imports and main. A consumer derives it from the code rather than
  importing it: `typeof value`, `Parameters<typeof fn>`,
  `ReturnType<typeof fn>`.
- **A type for dynamic data** — data the code consumes or creates at run time —
  lives in a `types/` folder, one type per file, the file named after the type
  in kebab-case. It is default-exported the way a constant file is:
  `type Thing = …;`, then `export default Thing;` at the bottom — imported, for
  example, as `import type Thing from './types/thing.js';`. A `types/` folder
  inside a door folder is behind its door
  ([§ Folder signals and the index door](#folder-signals-and-the-index-door)).
- A `types/` file holds a plain shape — never a `Map`, `Set` or `Date`
  ([§ 13. Deep Freeze Return Values](#13-deep-freeze-return-values)).
- `src/lib/study-lenses/contracts/` stays the package's shelf of shared types.
  Whether its `types.ts` files split into one-type files is not ruled yet: leave
  them as they are.
- An existing `types.ts` outside `src/lib/study-lenses/contracts/` migrates on
  touch: a commit that changes it moves its types to where this rule puts them.
- `export default Thing` of a type compiles only while `verbatimModuleSyntax`
  stays off (TS1284 under it); the repository's `tsconfig.json` leaves it off.

### Folder signals and the index door

Replaces, in trial work, the `README.md` and `DOCS.md` mandates of
[DEV.md § Directory Documentation Convention](../../../DEV.md#directory-documentation-convention).

- `README.md`, `DOCS.md`, `index.*`, `lib/` and `components/` are **signals**:
  each tells a reader what a folder is likely to hold. None is owed by what the
  folder is — the `ddd` dial decides what Phase 0 writes. The shelf rule still
  binds every shelf in `src/lib/study-lenses/`
  ([DEV.md § Module Boundaries](../../../DEV.md#module-boundaries)).
- **Beyond the shelf rule, only `index.*` carries a contract — the index door.**
  A folder with an `index.*` keeps its main function there, and the folder's
  name names that function. A source file outside the folder enters it only
  through its `index.*`. Tests are exempt, and so are the deprecated trees:
  `src/lib/embody--deprecated/`,
  `src/lib/study-lenses--deprecated-architecture/` and
  `src/lib/study-lenses/evaluators-deprecated/`. An `index.*` that only
  re-exports is a barrel, and refused
  ([§ 1. Export Conventions](#1-export-conventions)).

### Types before main

Replaces, in trial work, the order in
[§ File Anatomy: Newspaper Order](#file-anatomy-newspaper-order): imports →
types → main → constants → helpers. A reader meets the shapes before the flow
that moves them.
