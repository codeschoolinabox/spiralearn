import type RewriteRule from '../../lib/substituting/types/rewrite-rule.js';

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
	input: SubstitutionOptions | undefined,
): ResolvedSubstitutionOptions | string {
	// The options arrive from a consumer, typed or not: read them as unknown.
	const options: unknown = input;
	if (options === undefined) {
		return freezeResolved(allGatesOn(), rulesAll(true));
	}
	if (!isObject(options)) {
		return 'options must be an object';
	}
	// Local accumulators, never shared: filled while the keys are read.
	const gates = allGatesOn();
	let rewrite = rulesAll(true);
	for (const key of Object.keys(options)) {
		if (key === 'rewrite') {
			const resolved = resolveRewrite(options[key]);
			if (typeof resolved === 'string') {
				return resolved;
			}
			rewrite = resolved;
		} else {
			const refusal = readGate(gates, key, options);
			if (refusal !== undefined) {
				return refusal;
			}
		}
	}
	return freezeResolved(gates, rewrite);
}

type Gate = 'form' | 'define' | 'value' | 'modelBreak' | 'error';

const GATES: readonly Gate[] = [
	'form',
	'define',
	'value',
	'modelBreak',
	'error',
];

const RULES: readonly RewriteRule[] = [
	'primitive',
	'compound',
	'apply',
	'name',
	'lambda',
	'quote',
	'if',
	'cond',
	'and',
	'or',
	'let',
	'begin',
];

/** Sets one top-level gate in `gates`; the refusal, or undefined. */
function readGate(
	gates: Record<Gate, boolean>,
	key: string,
	options: Record<string, unknown>,
): string | undefined {
	if (!isGate(key)) {
		return `unknown option "${key}"`;
	}
	const value = options[key];
	if (value === undefined) {
		return undefined;
	}
	if (typeof value !== 'boolean') {
		return `option "${key}" must be a boolean`;
	}
	// eslint-disable-next-line functional/immutable-data -- a fresh local object
	gates[key] = value;
	return undefined;
}

function isGate(key: string): key is Gate {
	return (GATES as readonly string[]).includes(key);
}

function isRule(key: string): key is RewriteRule {
	return (RULES as readonly string[]).includes(key);
}

function allGatesOn(): Record<Gate, boolean> {
	return {
		form: true,
		define: true,
		value: true,
		modelBreak: true,
		error: true,
	};
}

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function rulesAll(on: boolean): Record<RewriteRule, boolean> {
	return {
		primitive: on,
		compound: on,
		apply: on,
		name: on,
		lambda: on,
		quote: on,
		if: on,
		cond: on,
		and: on,
		or: on,
		let: on,
		begin: on,
	};
}

function resolveRewrite(value: unknown): Record<RewriteRule, boolean> | string {
	if (value === undefined) {
		return rulesAll(true);
	}
	if (typeof value === 'boolean') {
		return rulesAll(value);
	}
	if (!isObject(value)) {
		return 'option "rewrite" must be a boolean or an object of rule gates';
	}
	const rules = rulesAll(true);
	for (const key of Object.keys(value)) {
		if (!isRule(key)) {
			return `unknown rewrite rule "${key}"`;
		}
		const gate = value[key];
		if (gate !== undefined) {
			if (typeof gate !== 'boolean') {
				return `option "rewrite.${key}" must be a boolean`;
			}
			// eslint-disable-next-line functional/immutable-data -- a fresh local object
			rules[key] = gate;
		}
	}
	return rules;
}

function freezeResolved(
	gates: Record<Gate, boolean>,
	rewrite: Record<RewriteRule, boolean>,
): ResolvedSubstitutionOptions {
	return Object.freeze({
		...gates,
		rewrite: Object.freeze(rewrite),
	});
}
