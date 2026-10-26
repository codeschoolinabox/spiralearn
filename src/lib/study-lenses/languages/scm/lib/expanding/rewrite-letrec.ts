import type { SexpPath } from '../skimming/types.js';

import isBindings from './is-bindings.js';
import isBody from './is-body.js';
import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import pickFreshNames from './pick-fresh-names.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `letrec` form by its R7RS § 7.3 template — (let ((var
 * <undefined>) …) (let ((temp init) …) (set! var temp) …) (let () body …)),
 * the body wrapped in `(let () …)` as the one stated deviation, and
 * `(let () body …)` for no bindings — or `null` when its shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `letrec`, with the README's one stated deviation —
 * the body wrapped in `(let () …)`, as § 7.3's own `letrec*` wraps it):
 * - `(letrec () body1 body2 …)` → `(let () body1 body2 …)`;
 * - `(letrec ((var1 init1) …) body1 body2 …)` →
 *   `(let ((var1 <undefined>) …) (let ((temp1 init1) …) (set! var1 temp1) …) (let () body1 body2 …))`.
 *
 * So `(letrec ((f (lambda () 1))) (f))` gives
 * `(let ((f <undefined>)) (let ((temp (lambda () 1))) (set! f temp)) (let () (f)))`.
 *
 * **Fresh names**: one temporary per binding, in binding order, from
 * `pickFreshNames('temp', n, avoid, form)` — `temp`, `temp1`, … unless the
 * input or the form already holds them.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `letrec`, whose second item passes
 * `isBindings`, and whose remaining items pass `isBody`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each `var`, each
 * `init` and each body form are placed exactly as `itemsOf` gave them; each
 * `var` piece is placed twice — in the outer binding and in its `set!` — so two
 * output nodes share its origin. Every other node — the three `let` branches,
 * their binding lists and bindings, each `set!` branch, and the leaves `let`,
 * `set!`, `<undefined>` and each temporary (each temporary leaf made once per
 * place it appears) — is made with `mintBranch` / `mintLeaf` and carries
 * `{ from: F, rule: 'letrec' }`, `F` the form's own `from` when copied and
 * its `origin.from` when built.
 *
 * **Termination**: `letrec` steps down to `let`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isBindings`,
 * `isBody`, `pickFreshNames`.
 *
 * Properties: for any well-formed `letrec` of n ≥ 1 bindings, the result is a
 * `let` of n `<undefined>` bindings followed by exactly two forms; and no
 * temporary is a leaf of the input form or a name in `avoid`.
 */
export default function rewriteLetrec(
	form: Piece,
	avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (items === null || items.length < 3) {
		return null;
	}
	const [keyword, bindingList, ...body] = items as readonly [
		Piece,
		Piece,
		...Piece[],
	];
	if (
		leafTextOf(keyword) !== 'letrec' ||
		!isBindings(bindingList) ||
		!isBody(body)
	) {
		return null;
	}

	const origin: Origin = { from: writtenPathOf(form), rule: 'letrec' };
	const bindings = itemsOf(bindingList) as readonly Piece[];

	if (bindings.length === 0) {
		return mintBranch(
			[mintLeaf('let', origin), mintBranch([], origin), ...body],
			origin,
		);
	}

	const temps = pickFreshNames('temp', bindings.length, avoid, form);
	const pairs = bindings.map((binding, index) => pairOf(binding, temps[index]));
	const declarations = pairs.map(({ name }) =>
		mintBranch([name, mintLeaf('<undefined>', origin)], origin),
	);
	const initializations = pairs.map(({ temporary, init }) =>
		mintBranch([mintLeaf(temporary, origin), init], origin),
	);
	const assignments = pairs.map(({ name, temporary }) =>
		mintBranch(
			[mintLeaf('set!', origin), name, mintLeaf(temporary, origin)],
			origin,
		),
	);

	return mintBranch(
		[
			mintLeaf('let', origin),
			mintBranch(declarations, origin),
			mintBranch(
				[
					mintLeaf('let', origin),
					mintBranch(initializations, origin),
					...assignments,
				],
				origin,
			),
			mintBranch(
				[mintLeaf('let', origin), mintBranch([], origin), ...body],
				origin,
			),
		],
		origin,
	);
}

/** One `(var init)` binding, already checked by `isBindings`, with its temporary. */
function pairOf(
	binding: Piece,
	temporary: string,
): {
	readonly name: Piece;
	readonly init: Piece;
	readonly temporary: string;
} {
	const [name, init] = itemsOf(binding) as readonly [Piece, Piece];
	return { name, init, temporary };
}

/** The input path of the written form: a copied form's own, a built form's origin. */
function writtenPathOf(form: Piece): SexpPath {
	return form.kind === 'copied' ? form.from : form.origin.from;
}
