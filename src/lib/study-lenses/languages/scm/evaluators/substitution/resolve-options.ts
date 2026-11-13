import type ResolvedSubstitutionOptions from './types/resolved-substitution-options.js';
import type SubstitutionOptions from './types/substitution-options.js';

/**
 * The options with every gate stated, or the reason they cannot be.
 *
 * @remarks
 * Keys are checked as own keys against the known gates, so an inherited name
 * such as `toString` or `__proto__` is an unknown key, refused.
 *
 * The rules — the options arrive from a consumer, typed or not, so every shape
 * is checked:
 *
 * - **`undefined`, or `{}`** — every gate on: `form`, `define`, `value`,
 *   `modelBreak`, `error` and all twelve `rewrite` rules `true`.
 * - **A top-level gate** (`form`, `define`, `value`, `modelBreak`, `error`) —
 *   `true` or `false` sets it; absent, or present with the value `undefined`,
 *   leaves it on.
 * - **`rewrite`** — `true` or `false` sets all twelve rules; an object sets
 *   each rule it names to its `true` or `false`, every rule it does not name
 *   staying on; absent or `undefined` leaves all on.
 * - **What counts as an object**, at both levels: a value whose `typeof` is
 *   `'object'`, not `null` and not an array (a `Map` or a `Date` is one, and
 *   is read by its own keys). Its keys are its `Object.keys` — own, enumerable
 *   string keys; a symbol key is never read.
 * - **Refusals** — one string is returned; nothing is resolved from a refused
 *   object. The keys are read in `Object.keys` order, a `rewrite` object's
 *   rules read where `rewrite` stands, also in their `Object.keys` order; the
 *   first key with any fault decides the refusal, whichever kind of fault it
 *   is:
 *   - options that are not an object (`null`, an array, a function, a number,
 *     a string…): `options must be an object`;
 *   - an own key that is not a gate: `unknown option "<key>"`;
 *   - a rule key under `rewrite` that is not a {@link RewriteRule}:
 *     `unknown rewrite rule "<key>"`;
 *   - a gate whose value is neither a boolean nor `undefined`:
 *     `option "<key>" must be a boolean` (for a rule, `<key>` is
 *     `rewrite.<rule>`);
 *   - a `rewrite` that is neither a boolean, `undefined` nor an object
 *     (`null`, arrays and functions included): `option "rewrite" must be a
 *     boolean or an object of rule gates`.
 * - **The result** is a new object, deep-frozen; the options passed in are
 *   not touched.
 *
 * The bounds (`seconds`, `steps`) are not options: they are checked where the
 * spec is posed (`index.ts`).
 */
export default function resolveOptions(
	_options: SubstitutionOptions | undefined,
): ResolvedSubstitutionOptions | string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
