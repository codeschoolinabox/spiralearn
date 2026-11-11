import type { SexpPath } from '../skimming/types.js';

import isBindings from './is-bindings.js';
import isBody from './is-body.js';
import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `named-let` form by its R7RS § 7.3 template — ((letrec ((tag
 * (lambda (name …) body …))) tag) init …) — or `null` when its shape does not
 * match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, named `let`, literally):
 * `(let tag ((name val) …) body1 body2 …)` →
 * `((letrec ((tag (lambda (name …) body1 body2 …))) tag) val …)`.
 * So `(let loop ((i 0)) (loop i))` gives
 * `((letrec ((loop (lambda (i) (loop i)))) loop) 0)`.
 *
 * **Shape** — anything else gives `null`: a branch of at least four items
 * whose first item is the leaf `let`, whose second item is a leaf other than
 * `.` (the tag), whose third item passes `isBindings`, and whose remaining
 * items pass `isBody`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. The tag, each
 * `name`, each `val` and each body form are placed exactly as `itemsOf` gave
 * them; the tag piece is placed twice — as the `letrec` binder and as the
 * `letrec` body — so two output nodes share its origin. The rule introduces
 * the outer branch, the `letrec` branch, its binding list, the one binding,
 * the `lambda` branch, the formals branch and the leaves `letrec` and
 * `lambda`, each made with `mintBranch` / `mintLeaf` and carrying
 * `{ from: F, rule: 'named-let' }`, `F` the form's own `from` when copied and
 * its `origin.from` when built. No fresh name is bound: the tag is the
 * source's.
 *
 * **Termination**: named `let` steps down to `letrec`, which is lower in the
 * order `do`, named `let` → `letrec`, `letrec*` → `let` → `lambda`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isBindings`,
 * `isBody`. `avoid` is unused (no fresh name) but kept for the table's one
 * signature.
 *
 * Properties: for any well-formed named `let` of n bindings, the result is a
 * branch of n + 1 items, and its first item's last item is the tag.
 */
export default function rewriteNamedLet(
	form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (items === null || items.length < 4) return null;
	const [head, tag, bindings, ...body] = items as readonly [
		Piece,
		Piece,
		Piece,
		...Piece[],
	];
	if (
		leafTextOf(head) !== 'let' ||
		!isTagLeaf(tag) ||
		!isBindings(bindings) ||
		!isBody(body)
	) {
		return null;
	}

	const origin: Origin = { from: writtenPathOf(form), rule: 'named-let' };
	// `isBindings` passed: a branch of two-item branches.
	const pairs = (itemsOf(bindings) as readonly Piece[]).map(
		(binding) => itemsOf(binding) as readonly [Piece, Piece],
	);
	const names = pairs.map(([name]) => name);
	const inits = pairs.map(([, init]) => init);
	const procedure = mintBranch(
		[mintLeaf('lambda', origin), mintBranch(names, origin), ...body],
		origin,
	);
	const letrec = mintBranch(
		[
			mintLeaf('letrec', origin),
			mintBranch([mintBranch([tag, procedure], origin)], origin),
			tag,
		],
		origin,
	);
	return mintBranch([letrec, ...inits], origin);
}

/** Whether a piece is a leaf other than `.`: the name a named `let` loops under. */
function isTagLeaf(piece: Piece): boolean {
	const text = leafTextOf(piece);
	return text !== null && text !== '.';
}

/** The input path of the written form: a copied piece's own, a built one's origin. */
function writtenPathOf(form: Piece): SexpPath {
	return form.kind === 'copied' ? form.from : form.origin.from;
}
