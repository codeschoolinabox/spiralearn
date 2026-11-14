import type { SexpPath } from '../skimming/types.js';

import type CrossingSide from './types/crossing-side.js';
import type Crossing from './types/crossing.js';

/**
 * Cross a path from one shape's grammar into the other's by span and node
 * class, and say why when it declines.
 *
 * @remarks
 * `from` and `to` are the two shapes of ONE reading of one source — the
 * elements tree and the cons tree re-shaped by `consAsSexp`, each with its
 * spans. A tree nobody typed has no spans; the structural crossings serve it.
 *
 * A sexp's **node class** is one of three: `empty` — the empty branch `[]` or
 * the leaf `'()'`, the empty list in either shape; `leaf` — any other string;
 * `branch` — a branch with at least one member. Two spans are the same span
 * when their `start` and `end` offsets are equal.
 *
 * The rules, tested in this order — the first that applies decides:
 *
 * 1. No sexp at `path` in `from.tree` → declined `'absent'`: `sexpAt` misses,
 *    or `path` is not one `walkSexps` mints — `$` and then one or more steps,
 *    each `.` and an index with no leading zero (`$.00`, `$.0.` and `0.0` are
 *    absent, though `sexpAt` would read them).
 * 2. No span for `path` in `from.spans` → declined `'unanchored'`.
 * 3. The sexp is the leaf `.` → declined `'dot'`.
 * 4. **Match:** among the paths in `to.spans`, those with the same span whose
 *    sexp in `to.tree` has the same node class; the path of most steps wins —
 *    equally, the longest string, since tied paths are an ancestor chain — and
 *    of two of one length the first in `to.spans`' key order. None →
 *    declined `'unwritten'`.
 * 5. **Round trip:** the winner, matched back from `to` into `from` by rule 4,
 *    must win `path` itself; otherwise declined `'unwritten'`. Else crossed,
 *    to the winner.
 *
 * Rule 5 is what keeps a structural pair from crossing silently to the wrong
 * node: a structural pair spans from its car through the last element, so in
 * `(a (b c))` the cons cell `$.0.1`, standing for the sublist `((b c))`
 * nobody wrote, has the span and class of the written `(b c)` — whose own
 * crossing back is the cons `$.0.1.0`. On a span tie the longest path wins
 * because a structural pair is an ancestor of the written node it ties with.
 * The node class decides where the two readers part around a stray dot: in
 * `( . )` the elements reading is a branch holding the dot and the cons
 * reading is `()`, and the class keeps the form from crossing to an empty
 * list.
 *
 * Every crossed path crosses back to itself, by construction. Pure; never
 * throws, whatever string `path` is. The result is a fresh record, frozen
 * with `freezeInPlace`.
 *
 * ⚠ Stated limit (the reasons' own, `./types/decline-reason.ts`): where a `.`
 * stands outside a proper dotted tail, the two readers recover differently,
 * and a node the learner wrote can decline `'unwritten'`.
 */
export default function crossPath(
	_path: SexpPath,
	_from: CrossingSide,
	_to: CrossingSide,
): Crossing {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
