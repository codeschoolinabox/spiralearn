import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import pickFreshNames from './pick-fresh-names.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `cond` form by its R7RS § 7.3 template — nested ifs, a fresh
 * temporary for each `=>` clause and each test-only clause that is not last —
 * or `null` when its shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `cond`, literally — one rewrite handles the first
 * clause; the rest stay a `cond` the walk rewrites again):
 * - `(cond (else r1 r2 …))` → `(begin r1 r2 …)`;
 * - `(cond (test => f))` → `(let ((temp test)) (if temp (f temp)))`;
 * - `(cond (test => f) c …)` → `(let ((temp test)) (if temp (f temp) (cond c …)))`;
 * - `(cond (test))` → `test`, the test piece itself;
 * - `(cond (test) c …)` → `(let ((temp test)) (if temp temp (cond c …)))`;
 * - `(cond (test r1 r2 …))` → `(if test (begin r1 r2 …))`;
 * - `(cond (test r1 r2 …) c …)` → `(if test (begin r1 r2 …) (cond c …))`.
 *
 * **Fresh names**: one temporary for an `=>` clause or a test-only clause
 * followed by others, from `pickFreshNames('temp', 1, avoid, form)`.
 *
 * **Shape** — anything else gives `null`: a branch whose first item is the leaf
 * `cond`, with at least one clause after it; every clause a non-empty branch
 * holding no `.` leaf among its items; a clause whose first item is the leaf
 * `else` is the last clause and has at least one more item, its second item not
 * the leaf `=>`; a clause whose second item is the leaf `=>` has exactly three
 * items. `(cond)`, `(cond x)`, `(cond (else))`, `(cond (else 1) (x 2))`, `(cond
 * (x =>))`, `(cond (x => f g))` and `(cond (else => f))` give `null`. The shape
 * follows R7RS's grammar (§ 4.2.1, § 7.1.3), not a literal match of § 7.3's
 * syntax-rules patterns — the human's reading of 2026-10-25 — so a Scheme would
 * reject what gives `null`; a test that is the leaf `=>`, as in `(cond (=>
 * x))`, is a test like any other.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each test,
 * receiver, result and later clause is placed exactly as `itemsOf` gave it; a
 * test is placed once (into the temporary's binding when there is one). Every
 * node the template adds — the `let`, `if`, `begin` and inner `cond`
 * branches, the binding list and binding, the receiver call `(f temp)`, and
 * the leaves `let`, `if`, `begin`, `cond` and each use of the temporary — is
 * made with `mintBranch` / `mintLeaf` and carries `{ from: F, rule: 'cond' }`,
 * `F` the form's own `from` when copied and its `origin.from` when built.
 *
 * **Termination**: each rewrite leaves one clause fewer in the `cond` it
 * introduces, and none after the last.
 *
 * The form and `avoid` are never frozen or mutated; a result the rule builds is
 * frozen, and an operand returned as itself is returned as it is.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `pickFreshNames`.
 *
 * Properties: for any well-formed `cond` of n ≥ 2 clauses with no `=>` and
 * no test-only clause, the result is an `if` whose last item is a `cond` of
 * n − 1 clauses.
 */
export default function rewriteCond(
	form: Piece,
	avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (items === null) {
		return null;
	}
	const [keyword, clause, ...later] = items;
	if (clause === undefined || !isLeaf(keyword, 'cond')) {
		return null;
	}
	const parts = itemsOf(clause);
	if (!isClause(parts, later.length === 0) || !hasClauseShapes(later)) {
		return null;
	}

	const origin: Origin = {
		from: form.kind === 'copied' ? form.from : form.origin.from,
		rule: 'cond',
	};
	const rest = later.length === 0 ? [] : [restOf(later, origin)];

	if (isLeaf(parts[0], 'else')) {
		return mintBranch([mintLeaf('begin', origin), ...parts.slice(1)], origin);
	}
	if (isLeaf(parts[1], '=>')) {
		const temporary = freshTemporary(avoid, form);

		return bindTemporary(
			temporary,
			parts[0],
			[
				mintLeaf('if', origin),
				mintLeaf(temporary, origin),
				mintBranch([...parts.slice(2), mintLeaf(temporary, origin)], origin),
				...rest,
			],
			origin,
		);
	}
	if (parts.length === 1) {
		if (later.length === 0) {
			return parts[0];
		}
		const temporary = freshTemporary(avoid, form);

		return bindTemporary(
			temporary,
			parts[0],
			[
				mintLeaf('if', origin),
				mintLeaf(temporary, origin),
				mintLeaf(temporary, origin),
				...rest,
			],
			origin,
		);
	}

	return mintBranch(
		[
			mintLeaf('if', origin),
			parts[0],
			mintBranch([mintLeaf('begin', origin), ...parts.slice(1)], origin),
			...rest,
		],
		origin,
	);
}

/** Whether a clause's items are a clause, `isLast` saying whether it is the last one. */
function isClause(
	parts: readonly Piece[] | null,
	isLast: boolean,
): parts is readonly [Piece, ...Piece[]] {
	if (
		parts === null ||
		parts.length === 0 ||
		parts.some((part) => isLeaf(part, '.'))
	) {
		return false;
	}
	if (isLeaf(parts[0], 'else')) {
		return isLast && parts.length >= 2 && !isLeaf(parts[1], '=>');
	}

	return !isLeaf(parts[1], '=>') || parts.length === 3;
}

/** Whether every clause in the list is a clause, the last one judged as last. */
function hasClauseShapes(clauses: readonly Piece[]): boolean {
	return clauses.every((clause, index) =>
		isClause(itemsOf(clause), index === clauses.length - 1),
	);
}

/** Whether a piece is the leaf with exactly this text. */
function isLeaf(piece: Piece | undefined, text: string): boolean {
	return piece !== undefined && leafTextOf(piece) === text;
}

/** The one name `pickFreshNames` gives for count 1, as a string. */
function freshTemporary(avoid: AvoidNames, form: Piece): string {
	return pickFreshNames('temp', 1, avoid, form).join('');
}

/** `(cond c …)`: the clauses after the first, as the cond the walk rewrites again. */
function restOf(later: readonly Piece[], origin: Origin): Piece {
	return mintBranch([mintLeaf('cond', origin), ...later], origin);
}

/** `(let ((temporary test)) (if …))`, the `if` given as its items. */
function bindTemporary(
	temporary: string,
	test: Piece,
	ifItems: readonly Piece[],
	origin: Origin,
): Piece {
	return mintBranch(
		[
			mintLeaf('let', origin),
			mintBranch(
				[mintBranch([mintLeaf(temporary, origin), test], origin)],
				origin,
			),
			mintBranch(ifItems, origin),
		],
		origin,
	);
}
