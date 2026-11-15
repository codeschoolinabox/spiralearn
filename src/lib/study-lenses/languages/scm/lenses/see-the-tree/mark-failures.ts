import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import walkSexps from '../../lib/shapes/walk-sexps.js';
import type { Sexp, SexpPath, SkimResult } from '../../lib/skimming/types.js';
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
	skim: SkimResult,
): ReadonlyArray<Annotation> {
	const parts = spannedParts(skim);
	const paths = skim.failures
		.filter((failure) => failure.span.end > failure.span.start)
		.map((failure) => innermostPartOver(parts, failure.span))
		.filter((path): path is SexpPath => path !== undefined)
		.filter((path, index, all) => all.indexOf(path) === index);
	return freezeInPlace(
		paths.map(
			(path): Annotation => ({ as: 'wrong', target: { kind: 'at', path } }),
		),
	);
}

type Part = { path: SexpPath; depth: number; span: Span };
type Span = SkimResult['failures'][number]['span'];

// Every sexp that has a span, in `walkSexps`' order.
function spannedParts(skim: SkimResult): Part[] {
	const parts: Part[] = [];
	function collect(_sexp: Sexp, path: SexpPath, depth: number): void {
		const span = skim.spans[path];
		// eslint-disable-next-line functional/immutable-data -- a local list filled by the walk's visitor
		if (span !== undefined) parts.push({ path, depth, span });
	}
	walkSexps(skim.tree, collect);
	return parts;
}

// The deepest part whose span holds the failure's; the first of equals.
function innermostPartOver(
	parts: readonly Part[],
	failureSpan: Span,
): SexpPath | undefined {
	const over = parts.filter(
		({ span }) =>
			span.start <= failureSpan.start && failureSpan.end <= span.end,
	);
	const deepest = Math.max(...over.map(({ depth }) => depth));
	return over.find(({ depth }) => depth === deepest)?.path;
}
