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
 * Rewrite one `let*` form by its R7RS § 7.3 template — (let ((name init)) (let*
 * (rest …) body …)), or (let () body …) for no bindings — or `null` when its
 * shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `let*`, literally):
 * - `(let* () body1 body2 …)` → `(let () body1 body2 …)`;
 * - `(let* ((name1 val1) (name2 val2) …) body1 body2 …)` →
 *   `(let ((name1 val1)) (let* ((name2 val2) …) body1 body2 …))`.
 *
 * So `(let* ((x 1) (y x)) y)` gives `(let ((x 1)) (let* ((y x)) y))`, and a
 * single binding `(let* ((x 1)) x)` gives `(let ((x 1)) (let* () x))` — the
 * inner `(let* () …)` is rewritten again in turn, never simplified away.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `let*`, whose second item passes `isBindings`,
 * and whose remaining items pass `isBody`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. The first binding
 * (the whole `(name1 val1)` piece), the later bindings and each body form are
 * placed exactly as `itemsOf` gave them. The rule introduces the outer `let`
 * branch, its one-binding list, the inner `let*` branch and its binding list
 * (or, for no bindings, the `let` branch and its empty list), and the leaves
 * `let` and `let*`, each made with `mintBranch` / `mintLeaf` and carrying
 * `{ from: F, rule: 'let*' }`, `F` the form's own `from` when copied and its
 * `origin.from` when built. No fresh name is bound.
 *
 * **Termination**: each rewrite leaves one binding fewer in the `let*` it
 * introduces; with none left it steps down to `let`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isBindings`,
 * `isBody`. `avoid` is unused but kept for the table's one signature.
 *
 * Properties: for any well-formed `let*` of n ≥ 1 bindings, the result is a
 * `let` whose binding list holds exactly the first binding, and whose body is
 * one `let*` with n − 1 bindings.
 */
export default function rewriteLetStar(
	form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (items === null || items.length < 3) return null;
	const [keyword, bindings, ...body] = items as readonly [
		Piece,
		Piece,
		...Piece[],
	];
	if (leafTextOf(keyword) !== 'let*') return null;
	const bindingItems = isBindings(bindings) ? itemsOf(bindings) : null;
	if (bindingItems === null || !isBody(body)) return null;

	const origin: Origin = {
		from: form.kind === 'copied' ? form.from : form.origin.from,
		rule: 'let*',
	};
	const [first, ...rest] = bindingItems;

	if (first === undefined) {
		return mintBranch(
			[mintLeaf('let', origin), mintBranch([], origin), ...body],
			origin,
		);
	}
	return mintBranch(
		[
			mintLeaf('let', origin),
			mintBranch([first], origin),
			mintBranch(
				[mintLeaf('let*', origin), mintBranch(rest, origin), ...body],
				origin,
			),
		],
		origin,
	);
}
