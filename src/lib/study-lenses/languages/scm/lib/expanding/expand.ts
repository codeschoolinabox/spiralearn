import cloneAndFreeze from '../../../../lib/utils/clone-and-freeze.js';
import type { Sexp, SkimResult } from '../skimming/types.js';

import collectLeaves from './collect-leaves.js';
import expandSexp from './expand-sexp.js';
import projectPieces from './project-pieces.js';
import RULE_NAMES from './rule-names.js';
import type CopiedPiece from './types/copied-piece.js';
import type ExpandOptions from './types/expand-options.js';
import type ExpandResult from './types/expand-result.js';
import type RuleName from './types/rule-name.js';
import type WalkContext from './types/walk-context.js';

/**
 * Expand a skimmed Scheme program by hand, as R7RS writes the derived forms —
 * or refuse a skim with failures.
 *
 * @remarks
 * The phases of DOCS § Execution phases, in order, its first phase ("Guard
 * and refuse") split in two:
 *
 * 1. **Guard** — it throws a `TypeError` when `skimmed` is not a skim result
 *    of the element shape: anything but a non-null object whose `ok` is a
 *    boolean, whose `failures` is an array, and whose `tree` is an array
 *    holding, at every depth, only strings and arrays — a hole is neither. So
 *    a `skimCons` result whose tree holds a proper list, whose terminator is
 *    `null`, throws. Then it throws a `TypeError` when `options.forms` is
 *    present — anything but `undefined`, `null` included — and is not an array
 *    (`Array.isArray`), or holds an entry that is not a name of `RULE_NAMES`, a
 *    hole counting as such an entry. The whole guard runs first, for every
 *    skim, a skim with failures included. `spans` and `ok`'s agreement with
 *    `failures` are not read. `options` is an object or omitted; `null` is
 *    left to the types (reading its `forms` throws a `TypeError`).
 * 2. **Refuse** — a skim whose `failures` holds any entry gives
 *    `{ ok: false, failures }`, frozen, `failures` a deep frozen copy of the
 *    skim's (`cloneAndFreeze`): a new array of new failure records, each with a
 *    new copy of its span, deep-equal to the skim's and frozen at every depth.
 *    No tree is walked.
 * 3. **Prepare** — each form of `tree`, at index `i`, is held as a copied piece
 *    `{ kind: 'copied', sexp, from: '$.i', flag: null }`, frozen shallowly
 *    (`Object.freeze`), its `sexp` the skim's own value, never cloned or
 *    frozen. The walk context is `{ avoid, forms }`, frozen: `avoid`
 *    is `collectLeaves` of those pieces; `forms` is a null-prototype record,
 *    frozen, holding `true` under each admitted rule name — every name of
 *    `options.forms` when it is given, every name of `RULE_NAMES` when it is
 *    not. `forms: []` admits nothing.
 * 4. **Walk** — each piece is handed to `expandSexp(piece, context)`, in
 *    order.
 * 5. **Project** — `projectPieces` of the walked pieces gives `tree`,
 *    `provenance` and `flags`; the result is `{ ok: true, tree, provenance,
 *    flags }`, those four keys in that order, frozen. An empty `tree` gives an
 *    empty tree, an empty provenance and no flags.
 *
 * Nothing handed in — the skim object, its tree, failures and spans, the
 * options object and its `forms` array, in its order — is frozen or mutated,
 * at any depth; the published tree shares no array with the input.
 *
 * Imports `RULE_NAMES`, `collectLeaves`, `expandSexp`, `projectPieces`,
 * `cloneAndFreeze`.
 *
 * Properties: for any ok skim whose forms hold no derived form, no definition
 * in a body, and no form the walk flags — no unknown form and no malformed
 * form (README § Ubiquitous language) — the tree comes back deep-equal to the
 * skim's, every provenance entry is `{ from: <its own path>, rule: null }`,
 * the provenance's keys are exactly `spans`' keys, and there are no flags;
 * and under `forms: []`, for any ok skim at all, the tree comes back
 * deep-equal to the skim's and the provenance's keys are exactly `spans`'
 * keys.
 *
 * @throws {TypeError} If `skimmed` is not a skim result of the element shape,
 *   or `forms` is present and is not an array or names a rule outside the
 *   macro set.
 */
export default function expand(
	skimmed: SkimResult,
	options: ExpandOptions = {},
): ExpandResult {
	if (!isSkimResult(skimmed)) {
		throw new TypeError('expand: the argument is not a skim result');
	}
	const { forms } = options;
	if (forms !== undefined && !isRuleNames(forms)) {
		throw new TypeError('expand: forms is not an array of rule names');
	}

	if (skimmed.failures.length > 0) {
		return Object.freeze({
			ok: false,
			failures: cloneAndFreeze(skimmed.failures),
		});
	}

	const pieces = skimmed.tree.map((sexp, index) => toCopiedPiece(sexp, index));
	const context: WalkContext = Object.freeze({
		avoid: collectLeaves(pieces),
		forms: admittedForms(forms ?? RULE_NAMES),
	});
	const walked = pieces.map((piece) => expandSexp(piece, context));

	return Object.freeze({ ok: true, ...projectPieces(walked) });
}

/** An object with a boolean `ok`, an array `failures` and a tree of strings and arrays. */
function isSkimResult(value: unknown): value is SkimResult {
	if (typeof value !== 'object' || value === null) {
		return false;
	}
	const { ok, failures, tree } = value as Record<string, unknown>;

	return (
		typeof ok === 'boolean' && Array.isArray(failures) && isElementTree(tree)
	);
}

/** An array holding, at every depth, only strings and arrays — a hole is neither. */
function isElementTree(tree: unknown): tree is readonly Sexp[] {
	return (
		Array.isArray(tree) &&
		[...(tree as readonly unknown[])].every(
			(node) => typeof node === 'string' || isElementTree(node),
		)
	);
}

/** An array whose every entry, a hole included, names a rule of the macro set. */
function isRuleNames(forms: unknown): forms is readonly RuleName[] {
	return (
		Array.isArray(forms) &&
		[...(forms as readonly unknown[])].every((name) =>
			(RULE_NAMES as readonly unknown[]).includes(name),
		)
	);
}

/** The form at index `index` of the tree, held whole at its input path. */
function toCopiedPiece(sexp: Sexp, index: number): CopiedPiece {
	return Object.freeze({
		kind: 'copied',
		sexp,
		from: `$.${index}`,
		flag: null,
	});
}

/** A frozen null-prototype record holding `true` under each admitted name. */
function admittedForms(names: readonly RuleName[]): WalkContext['forms'] {
	return Object.freeze(
		Object.assign(
			Object.create(null) as Record<string, true>,
			Object.fromEntries(names.map((name) => [name, true as const])),
		),
	);
}
