import type EnvironmentOptions from './types/environment-options.js';
import type ResolvedEnvironmentOptions from './types/resolved-environment-options.js';

/**
 * A consumer's options with every gate stated, or the reason they cannot be
 * resolved.
 *
 * @remarks
 * The gates are the fifteen moments of
 * [`notional-machine.md`](./notional-machine.md), one for one: `form`,
 * `lookup`, `procedure`, `call`, `primitive`, `mutate`, `let`, `define`,
 * `assign`, `return`, `delay`, `force`, `remember`, `value`, `error`. Keys are
 * checked as own keys against them, so an inherited name such as `toString`
 * or `__proto__` is an unknown key, refused.
 *
 * The rules — the options arrive from a consumer, typed or not, so every shape
 * is checked:
 *
 * - **`undefined`, or `{}`** — every gate on.
 * - **A gate** — `true` or `false` sets it, its value read once; absent, or
 *   present with the value `undefined`, leaves it on. There are no nested
 *   gates: a moment of the
 *   substitution evaluator this machine does not have — `rewrite`,
 *   `modelBreak` — is an unknown key.
 * - **What counts as an object**: a value whose `typeof` is `'object'`, not
 *   `null` and not an array (a `Map` or a `Date` is one, and is read by its
 *   own keys). Its keys are its `Object.keys` — own, enumerable string keys; a
 *   symbol key is never read.
 * - **Refusals** — one string is returned; nothing is resolved from a refused
 *   object. The keys are read in `Object.keys` order; the first key with any
 *   fault decides the refusal, whichever kind of fault it is, and the value of
 *   an unknown key is never read:
 *   - options that are not an object (`null`, an array, a function, a number,
 *     a string…): `options must be an object`;
 *   - an own key that is not a gate: `unknown option "<key>"`;
 *   - a gate whose value is neither a boolean nor `undefined`:
 *     `option "<key>" must be a boolean`;
 *   - options whose keys, or a gate's value, cannot be read — a getter or a
 *     `Proxy` trap that throws: `options could not be read`. So it never
 *     throws, as `main` must not ([`DOCS.md`](./DOCS.md) § Structural
 *     constraints).
 * - **The result** is a new object holding all fifteen gates and nothing else,
 *   frozen; the options passed in are not touched.
 *
 * The bounds (`seconds`, `steps`) are not options: they are checked where the
 * spec is posed (`index.ts`).
 */
export default function resolveOptions(
	_input: EnvironmentOptions | undefined,
): ResolvedEnvironmentOptions | string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
