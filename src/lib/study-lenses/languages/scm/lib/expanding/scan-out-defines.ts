import type { SexpPath } from '../skimming/types.js';

import type Piece from './types/piece.js';

/**
 * Rewrite a checked body's leading internal definitions into one `letrec*`
 * form by R7RS § 5.3.2's equivalence, desugaring each procedure definition
 * itself — or return the body unchanged when any of its definitions is
 * malformed or headed by an unknown keyword; every node it introduces carries
 * `from` — the written form that owns the body — and the rule `scan-out`.
 *
 * @remarks
 * **Equivalence** (R7RS § 5.3.2):
 * `body = (define var1 init1) … expr1 expr2 …` →
 * `[(letrec* ((var1 init1) …) expr1 expr2 …)]` — the body becomes one form.
 * A procedure definition becomes its binding desugared by § 5.3.1, as
 * `rewriteDefineProcedure` would: `(define (f x) b …)` gives the binding
 * `(f (lambda (x) b …))`, `(define (f . r) b …)` gives `(f (lambda r b …))`.
 * So `[(define y 2) (define (g z) z) (g y)]` gives
 * `[(letrec* ((y 2) (g (lambda (z) z))) (g y))]`.
 *
 * **When it changes nothing** — it returns the given array itself, unchanged:
 * - the body's first form is not a definition (there is nothing to scan);
 * - any definition in the body is headed by `define-syntax`,
 *   `define-record-type` or `define-values`;
 * - any `define` in the body fails `isDefinition`.
 * The definitions are the body's leading branches headed `define`,
 * `define-syntax`, `define-record-type` or `define-values` (the body is
 * already checked by `isBody`, so none follows an expression).
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each variable,
 * init, procedure name, formal, `.` and `rest` leaf, procedure body form and
 * expression is placed exactly as `itemsOf` gave it; a definition's own
 * `define` leaf is dropped. The rule introduces the `letrec*` branch, its
 * binding list, each binding, each `lambda` branch and formals branch, and
 * the leaves `letrec*` and `lambda`, each made with `mintBranch` / `mintLeaf`
 * and carrying `{ from, rule: 'scan-out' }`, `from` the parameter — the input
 * path of the written form that owns the body. The result is a new frozen
 * array of one piece. No fresh name is bound.
 *
 * **Termination**: the result holds no internal definition of the body; the
 * `letrec*` it introduces steps down to `let`.
 *
 * The body array and its pieces are never frozen or mutated.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isDefinition`.
 *
 * Properties: for any body of k ≥ 1 well-formed variable definitions and m ≥ 1
 * expressions, the result is one `letrec*` branch of m + 2 items whose binding
 * list has k bindings; for any body whose first form is an expression, the
 * result is the given array.
 */
export default function scanOutDefines(
	_body: readonly Piece[],
	_from: SexpPath,
): readonly Piece[] {
	throw new Error('not implemented');
}
