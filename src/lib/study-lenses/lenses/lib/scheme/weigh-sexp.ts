import type {
	Sexp,
	SexpPath,
	SpansByPath,
} from '../../../lib/scheming/skimming/types.js';

import type { WeightMetric } from './types.js';

/**
 * How big is this form, under the chosen metric.
 *
 * @remarks
 * Node count by default (human ruling 2026-09-18). Weighting by span length means a form
 * dominates its siblings because its NAME is long, not because its subtree is
 * big — the picture measures how much you typed.
 *
 * THE ACCEPTANCE TEST, run: rename a variable and diff the geometry. On
 * `(define (square x) (* x x))`, shortening `square` to `sq` moved **29 of 29**
 * rectangles under character-weight and **0 of 29** under node-weight. The
 * defect in one line: the `define` wedge grew six points because a different
 * word got shorter.
 *
 * `'chars'` stays available because *how much source lives in this form* is a
 * legitimate question — just not the default one. A drawing whose whole premise
 * is "how much source this form takes" should ignore the metric entirely and say
 * so, rather than honouring a setting that would make it a different chart.
 *
 * ⚠ Under `'chars'` this reads spans, so a drawing in skeleton mode may not use
 * it: a skeleton must be derivable from the tree alone.
 */
export default function weighSexp(
	sexp: Sexp,
	path: SexpPath,
	spans: SpansByPath | null,
	metric: WeightMetric,
): number {
	if (metric === 'chars') {
		// No spans, no honest answer — and a skeleton must never be handed one.
		if (!spans) return 0;
		const span = spans[path];
		return span ? Math.max(1, span.end - span.start) : 0;
	}
	if (typeof sexp === 'string') return 1;

	if (metric === 'leaves') {
		let total = 0;
		for (const [index, child] of sexp.entries()) {
			total += weighSexp(child, `${path}.${index}`, spans, 'leaves');
		}
		return Math.max(1, total);
	}

	let total = 1;
	for (const [index, child] of sexp.entries()) {
		total += weighSexp(child, `${path}.${index}`, spans, 'sexps');
	}
	return total;
}
