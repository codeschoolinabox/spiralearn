/**
 * How a weight-bearing drawing sizes a sexp.
 *
 * @remarks
 * Weighting by span length means a form dominates its siblings because its NAME
 * is long, not because its subtree is big — the picture measures how much you
 * typed. Measured on `(define (square x) (* x x))`: under `'chars'`, renaming
 * `square` to `sq` moved **29 of 29** rectangles and grew the `define` wedge six
 * points; under `'sexps'`, **0 of 29** moved.
 *
 * THE TEST, for any weight-bearing drawing: rename a variable and look. If the
 * picture changes, the metric is measuring typing.
 *
 * `'chars'` stays available because *how much source lives in this form* is a
 * legitimate question — just not the default one. A drawing whose whole premise
 * is that question should ignore the metric and say so, rather than honouring a
 * setting that would make it a different chart.
 */
type WeightMetric = 'sexps' | 'leaves' | 'chars';

export default WeightMetric;
