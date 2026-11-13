/**
 * Why a crossing found no node in the other shape, named for what a learner
 * is told.
 *
 * @remarks
 * A decline is a result, not a fault — but a result of nothing cannot be
 * announced: a learner shown *"that target cannot be drawn here"* with no
 * reason cannot tell *this drawing has no cell for it* from *I did something
 * wrong*. Four reasons, **tested in this order**, so no two overlap:
 *
 * 1. `'absent'` — no sexp stands at the path on the side it crosses from: the
 *    path is stale.
 * 2. `'unanchored'` — a sexp is there and has no span: a tree nobody typed.
 *    The structural crossings serve it instead.
 * 3. `'dot'` — the sexp is the dot of an improper list, which the cons grammar
 *    consumes as syntax and gives no node.
 * 4. `'unwritten'` — the sexp is a node nobody wrote, so no element node spans
 *    it: a structural pair standing for a sublist (an abbreviation's tail
 *    among them), or the terminator a close delimiter synthesizes, whose span
 *    is zero-width.
 *
 * The four are exhaustive: a crossing that declines returns exactly one.
 *
 * The empty list is NOT a decline: it is a branch under one shape and a leaf
 * under the other, and the crossing matches it as its own node class. The
 * exact rules are the crossing's own (`../cross-path.ts`).
 */
type DeclineReason = 'absent' | 'unanchored' | 'dot' | 'unwritten';

export default DeclineReason;
