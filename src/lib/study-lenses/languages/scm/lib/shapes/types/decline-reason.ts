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
 * 4. `'unwritten'` — the sexp is a node nobody wrote, so no node in the other
 *    shape stands for it alone: a structural pair standing for a sublist (an
 *    abbreviation's tail among them) — which can share its span with the
 *    written list it ends in — or the terminator a close delimiter
 *    synthesizes, whose span is zero-width.
 *
 * The four are exhaustive: a crossing that declines returns exactly one.
 *
 * ⚠ Stated limit: where a `.` stands outside a proper dotted tail — `(. a)`,
 * `' .` — the two readers recover differently, and a node the learner wrote
 * there can have no node in the other shape; it declines as `'unwritten'`,
 * which is untrue of it, and a stray `.` itself declines as `'dot'`, though it
 * is no improper list's. Nothing is mistranslated — by construction, every
 * crossing is a match that crosses back — only the reason is wrong.
 *
 * The empty list is NOT a decline: it is a branch under one shape and a leaf
 * under the other, and the crossing matches it as its own node class. The
 * exact rules are the crossing's own (`../cross-path.ts`).
 */
type DeclineReason = 'absent' | 'unanchored' | 'dot' | 'unwritten';

export default DeclineReason;
