import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

/**
 * Symbols drawn as special forms: SICP's core plus the obvious neighbours.
 *
 * @remarks
 * An EDITORIAL list, deliberately short and deliberately visible. It is not a
 * lexical judgement and must never be mistaken for one — the lexer calls every
 * name here a plain symbol, because whether a symbol is a keyword is a question
 * about a dialect rather than about characters.
 *
 * It lives in its own named file, rather than inside the classifier, precisely
 * so the judgement is somewhere a human can read and argue with.
 *
 * A FROZEN NULL-PROTOTYPE RECORD, not a `Set`. `ReadonlySet` is a compile-time
 * claim only: any of nine consumers could cast it back and silently change the
 * editorial list for all of them. A record is also what this module's stated
 * posture requires — everything it publishes survives `JSON.stringify`, and a
 * `Set` serializes to `{}`. The null prototype makes an unknown symbol a miss
 * rather than an inherited member.
 *
 * Membership alone decides nothing: a name here is drawn as a special form only
 * in HEAD position. See the classifier.
 */
const SPECIAL_FORMS: Readonly<Record<string, true>> = freezeInPlace(
	Object.assign(Object.create(null) as Record<string, true>, {
		define: true,
		lambda: true,
		let: true,
		'let*': true,
		letrec: true,
		if: true,
		cond: true,
		case: true,
		else: true,
		and: true,
		or: true,
		not: true,
		begin: true,
		'set!': true,
		quote: true,
		quasiquote: true,
		unquote: true,
		'unquote-splicing': true,
		delay: true,
		'cons-stream': true,
		'define-syntax': true,
		'named-lambda': true,
		do: true,
		when: true,
		unless: true,
	}),
);

export default SPECIAL_FORMS;
