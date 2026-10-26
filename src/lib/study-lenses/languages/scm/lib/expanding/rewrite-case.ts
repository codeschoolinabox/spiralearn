import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import pickFreshNames from './pick-fresh-names.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

type Clause = {
	readonly lead: Piece;
	readonly receiver: Piece | null;
	readonly results: readonly Piece[];
};

type CaseShape = {
	readonly key: Piece;
	readonly clauses: readonly Piece[];
	readonly first: Clause;
	readonly rest: readonly Piece[];
};

/**
 * Rewrite one `case` form by its R7RS § 7.3 template — nested ifs over (memv
 * key '(datum …)), a non-leaf key first bound to a fresh name — or `null` when
 * its shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `case`, literally — one rewrite handles the key
 * binding or the first clause; the rest stay a `case` the walk rewrites
 * again):
 * - a key that is a branch: `(case (k …) c …)` →
 *   `(let ((atom-key (k …))) (case atom-key c …))`;
 * - with a leaf key, by the first clause:
 *   - `(case key (else => f))` → `(f key)`;
 *   - `(case key (else r1 r2 …))` → `(begin r1 r2 …)`;
 *   - `(case key ((d …) r1 r2 …))` → `(if (memv key '(d …)) (begin r1 r2 …))`;
 *   - `(case key ((d …) => f))` → `(if (memv key '(d …)) (f key))`;
 *   - followed by more clauses `c …`, each of the last two gains the
 *     alternative `(case key c …)`.
 *
 * The quotation is introduced as the abbreviation `'`, a two-item branch
 * `["'", (d …)]`, as skimming would type it.
 *
 * **Fresh names**: a branch key binds one name, from
 * `pickFreshNames('atom-key', 1, avoid, form)`.
 *
 * **Shape** — anything else gives `null`: a branch whose first item is the
 * leaf `case`, then a key that is not the leaf `.`, then at least one clause;
 * every clause a branch of at least two items holding no `.` leaf among them,
 * whose first item is the leaf `else` (allowed only in the last clause) or a
 * branch of data (possibly empty) holding no `.` leaf — a dotted data list,
 * `((1 . 2) a)`, is a syntax error in a Scheme, so `null` (the human's answer
 * of 2026-10-25); a clause whose second item is the leaf `=>`
 * has exactly three items. `(case)`, `(case k)`, `(case k x)`, `(case k (1))`,
 * `(case k (else 1) ((2) 3))` and `(case k ((1) => f g))` give `null`. A
 * key is any piece but the leaf `.`: a leaf key `else` or `=>` is a key like
 * any other. The shape follows R7RS's grammar (§ 4.2.1, § 7.1.3), the
 * human's reading of 2026-10-25.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. The key, each
 * data list, each datum, receiver, result and later clause is placed exactly as
 * `itemsOf` gave it; a leaf key is placed in every place the template names
 * it. Every node the template adds — the `let`, `if`, `begin`, `memv` and
 * inner `case` branches, the quotation branch, the receiver call, the binding
 * list and binding, and the leaves `let`, `if`, `begin`, `memv`, `'`, `case`
 * and each use of the fresh name — is made with `mintBranch` / `mintLeaf` and
 * carries `{ from: F, rule: 'case' }`, `F` the form's own `from` when copied
 * and its `origin.from` when built. The data are never walked.
 *
 * **Termination**: a branch key becomes a leaf key; with a leaf key each
 * rewrite leaves one clause fewer in the `case` it introduces.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `pickFreshNames`.
 *
 * Properties: for any well-formed `case` with a leaf key and n ≥ 2 data
 * clauses, the result is an `if` whose test quotes the first clause's data
 * and whose last item is a `case` of n − 1 clauses on the same key.
 */
export default function rewriteCase(
	form: Piece,
	avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	const shape = items === null ? null : readShape(items);
	if (shape === null) {
		return null;
	}

	const origin: Origin = {
		from: form.kind === 'copied' ? form.from : form.origin.from,
		rule: 'case',
	};

	return leafTextOf(shape.key) === null
		? bindKey(form, shape, avoid, origin)
		: rewriteFirstClause(shape, origin);
}

// `(case (k …) c …)` → `(let ((atom-key (k …))) (case atom-key c …))`
function bindKey(
	form: Piece,
	{ key, clauses }: CaseShape,
	avoid: AvoidNames,
	origin: Origin,
): Piece {
	const [name] = pickFreshNames('atom-key', 1, avoid, form);

	return mintBranch(
		[
			mintLeaf('let', origin),
			mintBranch([mintBranch([mintLeaf(name, origin), key], origin)], origin),
			mintBranch(
				[mintLeaf('case', origin), mintLeaf(name, origin), ...clauses],
				origin,
			),
		],
		origin,
	);
}

function rewriteFirstClause(
	{ key, first, rest }: CaseShape,
	origin: Origin,
): Piece {
	if (leafTextOf(first.lead) === 'else') {
		return resultOf(first, key, origin);
	}

	const quotation = mintBranch([mintLeaf("'", origin), first.lead], origin);
	const test = mintBranch([mintLeaf('memv', origin), key, quotation], origin);
	const alternative =
		rest.length === 0
			? []
			: [mintBranch([mintLeaf('case', origin), key, ...rest], origin)];

	return mintBranch(
		[
			mintLeaf('if', origin),
			test,
			resultOf(first, key, origin),
			...alternative,
		],
		origin,
	);
}

// `(f key)` for a `=>` clause, `(begin r1 r2 …)` otherwise
function resultOf(clause: Clause, key: Piece, origin: Origin): Piece {
	return clause.receiver === null
		? mintBranch([mintLeaf('begin', origin), ...clause.results], origin)
		: mintBranch([clause.receiver, key], origin);
}

function readShape(items: readonly Piece[]): CaseShape | null {
	if (items.length < 3) {
		return null;
	}
	const [head, key, ...clauses] = items;
	if (leafTextOf(head) !== 'case' || leafTextOf(key) === '.') {
		return null;
	}
	const [firstClause, ...rest] = clauses;
	const first = readClause(firstClause, rest.length === 0);
	const isRestShaped = rest.every(
		(clause, index) => readClause(clause, index === rest.length - 1) !== null,
	);

	return first !== null && isRestShaped ? { key, clauses, first, rest } : null;
}

function readClause(clause: Piece, isLast: boolean): Clause | null {
	const parts = itemsOf(clause);
	if (parts === null || parts.length < 2 || hasDot(parts)) {
		return null;
	}
	const [lead, second, ...others] = parts;
	if (!isLead(lead, isLast)) {
		return null;
	}
	if (leafTextOf(second) !== '=>') {
		return { lead, receiver: null, results: [second, ...others] };
	}
	const [receiver] = others;

	return others.length === 1 ? { lead, receiver, results: [] } : null;
}

// `else` only in the last clause; otherwise a list of data with no `.`
function isLead(lead: Piece, isLast: boolean): boolean {
	if (leafTextOf(lead) === 'else') {
		return isLast;
	}
	const data = itemsOf(lead);

	return data !== null && !hasDot(data);
}

function hasDot(pieces: readonly Piece[]): boolean {
	return pieces.some((piece) => leafTextOf(piece) === '.');
}
