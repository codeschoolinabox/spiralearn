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
 * Membership alone decides nothing: a name here is drawn as a special form only
 * in HEAD position. See the classifier.
 */
const SPECIAL_FORMS: ReadonlySet<string> = new Set([
	'define',
	'lambda',
	'let',
	'let*',
	'letrec',
	'if',
	'cond',
	'case',
	'else',
	'and',
	'or',
	'not',
	'begin',
	'set!',
	'quote',
	'quasiquote',
	'unquote',
	'unquote-splicing',
	'delay',
	'cons-stream',
	'define-syntax',
	'named-lambda',
	'do',
	'when',
	'unless',
]);

export default SPECIAL_FORMS;
