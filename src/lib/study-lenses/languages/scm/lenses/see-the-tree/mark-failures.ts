import type { SkimResult } from '../../lib/skimming/types.js';
import type Annotation from '../components/drawings/types/annotation.js';

/**
 * A `wrong` mark on the innermost part covering each place the reader failed.
 *
 * @remarks
 * For each failure in `skim.failures`, in order:
 *
 * 1. A failure whose span has no width (`span.end <= span.start`) marks
 *    nothing.
 * 2. Otherwise its part is the deepest sexp of `skim.tree` — a form or a
 *    leaf, leaves included — whose span in `skim.spans` contains the
 *    failure's whole span (`start <= failure.start` and
 *    `failure.end <= end`); among equally deep ones, the first in
 *    `walkSexps`' order. A sexp with no span is never a part.
 * 3. A failure no part contains marks nothing: every `unexpected-close`, which
 *    stands outside every form, and any failure between top-level forms or past
 *    where the form it sits in stopped (an `unterminated-string` after the last
 *    element of an unclosed form).
 * 4. Its mark is `{ as: 'wrong', target: { kind: 'at', path } }`, the path the
 *    part's walk path, in the elements grammar.
 *
 * One mark per part: a part several failures land in is marked once, at the
 * place of its first failure. The marks keep the order of the failures that
 * first made them. None for a skim with no failures.
 *
 * Pure. The array, each mark and each target are fresh and frozen; the skim is
 * only read.
 */
export default function markFailures(
	_skim: SkimResult,
): ReadonlyArray<Annotation> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
