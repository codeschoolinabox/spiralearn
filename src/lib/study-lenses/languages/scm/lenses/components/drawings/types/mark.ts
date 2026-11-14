/**
 * The four emphases an annotation can carry. The lens owns their meaning; a
 * drawing only draws them.
 *
 * @remarks
 * ⚠ The mark `'target'` is an emphasis — "this is what to look at". It is not
 * a `Target`, which is where any annotation points.
 */
type Mark = 'target' | 'right' | 'wrong' | 'dim';

export default Mark;
