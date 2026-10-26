import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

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
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
