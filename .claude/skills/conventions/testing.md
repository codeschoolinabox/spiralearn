# Test conventions

How tests are organised, named and written here. Triangulation and ZOMBIES
sequencing, which shape the suite Phase 0 writes, are in
[the `phase-0` skill § Writing the test suite](../phase-0/SKILL.md#writing-the-test-suite);
pinned expectations and Fake It are in
[DEV.md § Testing Strategy](../../../DEV.md#testing-strategy).

## Test Organization

Unit tests live in a `tests/` subdirectory co-located with the source they test:

```text
src/
  module/
    tests/
      feature.test.ts
    feature.ts
```

- Directory name: `tests/` (plural, always)
- File suffix: `.test.ts` (never `.spec.ts`). `.test.tsx` is acceptable for
  React component tests where JSX in `.ts` files is not supported by the
  project's tsconfig (e.g. when the parent tsconfig sets `jsx: 'preserve'` and
  only `.tsx` files allow JSX syntax).
- Root `/tests/` directory: integration test fixtures (not unit tests)

## Unit Tests

Each exported function has a dedicated test file in the nearest `tests/`
subdirectory:

```typescript
import { expect, test } from 'vitest';

import parseJSON from '../parse-json.js';

test('parses valid JSON string', () => {
	const result = parseJSON('{"a":1}');
	expect(result).toEqual({ a: 1 });
});
```

### One test file per test type — trial work only

Replaces the one test file per exported function above, in work the human runs
as a trial of the drafted governance — its commit bodies carry the dials and no
`ceremony`
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).
It replaces only that rule; the rest of this file binds trial work too. Each
exported function's tests are split by kind, one file per kind, named after the
function's file and kept in the nearest `tests/` folder:

- `<name>.test.ts` — the example tests, at every `tests` level.
- `<name>.property.test.ts` — the property tests, written with fast-check, at
  every `tests` level. A function with no property worth stating says why in its
  stub's JSDoc instead (`@remarks No property tests: <reason>.`), with a reason
  from the list in
  [the `phase-0` skill § Test files and opt-outs at Phase 0](../phase-0/SKILL.md#test-files-and-opt-outs-at-phase-0).
- `<name>.fuzz.ts` — at `tests: full`, a Jazzer.js fuzz harness, or a reason in
  the stub's JSDoc why there is none, from the list in
  [the `phase-0` skill § Test files and opt-outs at Phase 0](../phase-0/SKILL.md#test-files-and-opt-outs-at-phase-0).
  It is not a `*.test.ts`, so vitest never runs it; until `tests: full` includes
  the fuzz step
  ([the `commit` skill's `tests` row](../commit/SKILL.md#the-settings-line)), no
  harness and no reason is owed. Which of the rules below bind a harness is
  settled when the fuzz step lands, on the first real harness.

A `<name>.browser.test.ts` is an environment split, not a kind of test: it holds
the tests that need a browser, beside the file of their kind.

A property test file follows the rest of this file, read for fast-check: one
claim per property and one property per `it`
([§ One Assertion Per Test](#one-assertion-per-test)); the property's
arbitraries built inside that `it` ([§ Test Data](#test-data)); and in its
predicate only the claim, returned or asserted with `expect`, with a
precondition in the arbitrary or in `fc.pre`, never in an `if`
([§ Minimal Logic in Tests](#minimal-logic-in-tests)) — a predicate that neither
returns nor asserts passes whatever it states.

## Testing Conventions

### Test Naming

Use direct description. Implicit arrows (`→`) for compactness when input/output
is clear.

```typescript
// Standard — describes what happens
it('returns expanded config with all defaults', () => {...});

// Compact with arrow — input → output
it('string input → parsed object', () => {...});
```

### Describe Block Structure

Top-level `describe` = function name. Nest freely for clarity.

```typescript
describe('createConfig', () => {
  describe('preset application', () => {
    describe('overview preset', () => {
      it('sets variables.read to false', () => {...});
    });
  });

  describe('boolean shorthand expansion', () => {
    describe('happy path', () => {...});
    describe('edge cases', () => {...});
    describe('errors', () => {...});
  });
});
```

### Test Ordering

Within each describe block: **feature/behavior → happy path → edge cases →
errors → performance**

### One Assertion Per Test

Use nested `describe` blocks instead of multiple assertions in one `it`.

```typescript
// ❌ WRONG — multiple assertions hide which failed
it('returns complete config', () => {
	expect(result.preset).toBe('detailed');
	expect(result.variables).toBe(true);
});

// ✅ CORRECT — one assertion, grouped by describe
describe('returns complete config', () => {
	it('preset = "detailed"', () => {
		expect(result.preset).toBe('detailed');
	});

	it('variables = true', () => {
		expect(result.variables).toBe(true);
	});
});
```

### Error Testing

Always use `.toThrow()`. Never use try-catch in tests.

```typescript
// ✅ Basic
it('throws on invalid input', () => {
	expect(() => parseJSON('{bad}')).toThrow();
});

// ✅ With message substring
it('error mentions function name', () => {
	expect(() => processConfig()).toThrow('processConfig');
});
```

### Test Data

Inline only. No shared fixtures. Each test is self-contained and independently
understandable.

### Minimal Logic in Tests

Tests should contain only the function being tested and bare minimum data setup
(inline). No `if`, no loops, no try-catch. For multiple values, use `it.each`:

```typescript
// ✅ CORRECT
it.each([
	[false, false],
	[0, false],
	['', false],
	[null, false],
])('%p → Boolean coercion = %p', (value, expected) => {
	expect(Boolean(value)).toBe(expected);
});
```

### No Comments in Tests

Test names and describe blocks are executable documentation. Three sanctioned
exceptions — the first machine-checked:

- **The `// PINNED(<the rule>)` marker**
  ([DEV.md § Pinned expectations](../../../DEV.md#pinned-expectations)) — a
  settled-expectation marker the commit-msg hook's pin check counts, not
  commentary.
- **A hazard-context header** — a module-scope header comment placed above the
  construct it explains (the mock, the guard, the `describe`), on a test file
  whose method or existence is not readable from its rows alone (a mock-forced
  defect suite, a source-form guard): it records why the file exists and the
  limits it was accepted with. The criterion governs — the first instances,
  under `src/lib/study-lenses/languages/js/embodiments/js/tests/`
  (`derive-tokens-defect.test.ts`, `derive-ast-defect.test.ts`,
  `derive-tokens-drain-guard.test.ts`), are ruled cases, not a whitelist.
- **A WHY comment, inline or module-scope** — the why-not-what rule
  ([§ 11. Imports, Types, Comments](./codebase-conventions.md#11-imports-types-comments)
  **Comments**) applies inside tests too: a constraint the assertion cannot
  state (why the inline test data is shaped as it is, what a passing run
  actually proves). Judge the comment as a whole — a WHAT clause that exists to
  carry its WHY is part of it; a comment that is only WHAT, narrating the next
  line or restating its test's name, remains the defect this section exists to
  catch.

### Assertions that pass without asserting

Two shapes measured in this repo look like coverage and are not. Both were found
only because a reviewer re-ran the suite and read what it actually proved:

- **`expect(act(…)).rejects…` is a silent false positive.** React's `act`
  returns a thenable that is not a rejected promise in the shape the matcher
  expects, so the assertion resolves whatever the code under test does — three
  tests passed vacuously before this was caught. Assert the rejection from the
  awaited call itself, outside `act`.
- **Read all three vitest summary lines, not the first.** `Test Files`, `Tests`,
  and `Errors` are independent: an unhandled error fails the FILE while every
  named test still reports passed, so a run can read green in the line most
  people quote and be red one line down.

### Dependency-order coverage

Where a test sits in the dependency graph changes what kind of test it should
be. The rule for this codebase is **bottom-up**:

1. **Leaves first**: pure helpers and protocol primitives (`worker-protocol`,
   `create-worker-script`, `guard-loops`, etc.) get unit tests against real
   inputs. No siblings involved.
2. **Engines next**: modules that compose leaves into behavior
   (`evaluating/run`, `evaluating/trace`) get integration tests against the
   _real_ leaves already covered in step 1. Browser environment if the engine
   requires `Worker` + `SharedArrayBuffer`.
3. **API layer last**: wrappers that layer validation / format / config
   resolution over an engine (`api/run`, `api/trace`) get tests against the
   _real_ engine already covered in step 2. Again, browser environment when the
   engine requires it.

The practical consequence: `vi.mock('./sibling')` in a consumer's test is almost
never correct. If step N's test needs step N−1 to be trustworthy, finish step
N−1's coverage first. Mocks paper over missing coverage with duplicate behavior;
the duplicate eventually drifts from reality and the mocked test starts passing
on production-broken code.

This is also a **development order constraint**. When adding new behavior,
implement and test inside-out: leaf → engine → API. When an existing feature is
being refactored and one layer's tests are broken (mocks have drifted, or the
underlying contract changed), fix the innermost layer first — outer-layer fixes
become trivial once the inner layer is stable.

**Exceptions are narrow and explicit**. The environment boundary (node vs.
browser) is crossed by _moving the test file_, not by mocking the environment
away. Third-party boundaries (network, filesystem, random clocks) may be
stubbed, but `vi.mock` of an internal sibling in this package is a code smell —
treat it as a TODO to finish the sibling's coverage.

### Complete Example

```typescript
import { describe, expect, it } from 'vitest';

import parseJSON from '../parse-json.js';

describe('parseJSON', () => {
	describe('valid JSON string', () => {
		describe('happy path', () => {
			it('object string → parsed object', () => {
				expect(parseJSON('{"a":1}')).toEqual({ a: 1 });
			});
		});

		describe('edge cases', () => {
			it('empty object string → empty object', () => {
				expect(parseJSON('{}')).toEqual({});
			});
		});
	});

	describe('invalid input', () => {
		describe('errors', () => {
			it('malformed JSON → throws', () => {
				expect(() => parseJSON('{bad}')).toThrow();
			});
		});
	});
});
```
