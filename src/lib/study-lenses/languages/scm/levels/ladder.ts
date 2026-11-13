import freezeInPlace from '../../../lib/utils/freeze-in-place.js';

import type LEVEL_KEYS from './level-keys.js';

type LevelKey = (typeof LEVEL_KEYS)[number];

/**
 * One row of the ladder: the lowest level that admits a feature, and what kind
 * of feature it is.
 *
 * @remarks
 * A `keyword` is a special form's head, or a word inside one (`else`), and is
 * never an own name, even where a program binds it. A `primitive` is a name the language provides, which a
 * program's own binding of the same name shadows. A `structure` is a shape of
 * the program no single name carries.
 */
type Rung = {
	readonly level: LevelKey;
	readonly kind: 'keyword' | 'primitive' | 'structure';
};

/**
 * Every feature some level admits, each with the lowest level that admits it
 * and its kind — the one home of what each level adds.
 *
 * @remarks
 * A name is keyed as the reader reads the symbol. A structure is keyed by a
 * phrase with a space in it, which no symbol the reader reads can spell, so the
 * two never collide in one table.
 *
 * Each feature sits at the level of the SICP section that introduces it, cited
 * beside it; the placements made by choice are said so beside them. A
 * procedure SICP defines in its own text (`abs`, `square`, `map`, `memq`, the
 * stream selectors) is not a feature: a program that uses one defines it, and
 * then it is the program's own name. The one exception is `>=`, which SICP
 * defines and every Scheme provides. A name no row lists is admitted at no
 * level.
 *
 * Literal atoms — numbers, strings, booleans — are not features: every level
 * admits them.
 *
 * A null-prototype record, so a symbol spelling an `Object.prototype` member is
 * a miss rather than an inherited hit.
 */
const LADDER: Readonly<Record<string, Rung | undefined>> = freezeInPlace(
	Object.assign(Object.create(null) as Record<string, Rung>, {
		// arithmetic — §1.1.1–1.1.3
		'+': rung('l0-arithmetic', 'primitive'), // §1.1.1
		'-': rung('l0-arithmetic', 'primitive'), // §1.1.1
		'*': rung('l0-arithmetic', 'primitive'), // §1.1.1
		'/': rung('l0-arithmetic', 'primitive'), // §1.1.1
		// placed by choice with arithmetic, though SICP introduces them in §1.1.6
		'<': rung('l0-arithmetic', 'primitive'),
		'=': rung('l0-arithmetic', 'primitive'),
		'>': rung('l0-arithmetic', 'primitive'),

		// procedures — §1.1.4–1.3
		// placed by choice with procedures, though SICP introduces it in §1.1.2;
		// internal definitions too, §1.1.8
		define: rung('l1-procedures', 'keyword'),
		if: rung('l1-procedures', 'keyword'), // §1.1.6
		cond: rung('l1-procedures', 'keyword'), // §1.1.6
		else: rung('l1-procedures', 'keyword'), // §1.1.6
		and: rung('l1-procedures', 'keyword'), // §1.1.6
		or: rung('l1-procedures', 'keyword'), // §1.1.6
		not: rung('l1-procedures', 'primitive'), // §1.1.6
		'>=': rung('l1-procedures', 'primitive'), // §1.1.6, defined there
		'<=': rung('l1-procedures', 'primitive'), // placed with >=
		true: rung('l1-procedures', 'primitive'), // §1.1.6
		false: rung('l1-procedures', 'primitive'), // §1.1.6
		remainder: rung('l1-procedures', 'primitive'), // §1.2.4
		lambda: rung('l1-procedures', 'keyword'), // §1.3.2
		let: rung('l1-procedures', 'keyword'), // §1.3.2
		error: rung('l1-procedures', 'primitive'), // §1.3.3

		// data — chapter 2
		cons: rung('l2-data', 'primitive'), // §2.1.1
		car: rung('l2-data', 'primitive'), // §2.1.1
		cdr: rung('l2-data', 'primitive'), // §2.1.1
		list: rung('l2-data', 'primitive'), // §2.2.1
		caar: rung('l2-data', 'primitive'), // §2.2.1
		cadr: rung('l2-data', 'primitive'), // §2.2.1
		cdar: rung('l2-data', 'primitive'), // §2.2.1
		cddr: rung('l2-data', 'primitive'), // §2.2.1
		caddr: rung('l2-data', 'primitive'), // §2.2.1
		cdddr: rung('l2-data', 'primitive'), // §2.2.1
		cadddr: rung('l2-data', 'primitive'), // §2.2.1
		'null?': rung('l2-data', 'primitive'), // §2.2.1
		'dotted-tail parameters': rung('l2-data', 'structure'), // §2.2.1, exercise 2.20
		'pair?': rung('l2-data', 'primitive'), // §2.2.2
		quote: rung('l2-data', 'keyword'), // §2.3.1
		'eq?': rung('l2-data', 'primitive'), // §2.3.1
		'symbol?': rung('l2-data', 'primitive'), // §2.3.2
		'number?': rung('l2-data', 'primitive'), // §2.3.2

		// state — §3.1–3.3
		'set!': rung('l3-state', 'keyword'), // §3.1.1
		begin: rung('l3-state', 'keyword'), // §3.1.1
		// placed by choice with state: without effects a sequence has no use
		'a body of several expressions': rung('l3-state', 'structure'),
		'set-car!': rung('l3-state', 'primitive'), // §3.3.1
		'set-cdr!': rung('l3-state', 'primitive'), // §3.3.1

		// streams — §3.5
		delay: rung('l4-streams', 'keyword'), // §3.5.1
		force: rung('l4-streams', 'primitive'), // §3.5.1
		'cons-stream': rung('l4-streams', 'keyword'), // §3.5.1

		// metacircular — §4.1
		// placed by choice with the metacircular evaluator, though SICP uses the
		// primitive apply in §2.4.3 and the primitive eval in §4.1.5
		eval: rung('l5-metacircular', 'primitive'),
		apply: rung('l5-metacircular', 'primitive'),
	}),
);

export default LADDER;

function rung(level: LevelKey, kind: Rung['kind']): Rung {
	return freezeInPlace({ level, kind });
}
