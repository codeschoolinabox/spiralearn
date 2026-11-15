import isAtom from '../reading/is-atom.js';
import isPair from '../reading/is-pair.js';
import type { Datum, DatumPath } from '../reading/types.js';

import type FramingFailure from './types/framing-failure.js';
import type LocatedDatum from './types/located-datum.js';

// WHY the push below: each function's own arrays (the walk's task stack, a list's items, a form's pending tasks) and a form's own set of names seen, each filled while its function runs and shared with nothing outside the form being checked.
/* eslint-disable functional/immutable-data -- the walk's own task stack and item lists, never shared */

/** Where an expression stands: what a `define` there is, if it is one. */
type Place = 'body' | 'begin' | 'expression';

type Task = {
	readonly datum: Datum;
	readonly path: DatumPath;
	readonly place: Place;
};

type Located = { readonly datum: Datum; readonly path: DatumPath };

/** What a form's rule answers: its failure, or the expressions left to check. */
type Verdict = FramingFailure | readonly Task[];

type Rule = (items: readonly Located[], path: DatumPath) => Verdict;

const RESERVED: ReadonlySet<string> = new Set([
	'define',
	'lambda',
	'if',
	'cond',
	'else',
	'and',
	'or',
	'let',
	'begin',
	'quote',
	'set!',
	'delay',
	'cons-stream',
]);

// WHY restated: the list `../substituting/find-unsupported-form.ts` names, kept
// here because the failure needs the form's path; a change to one is a change
// to both.
const UNSUPPORTED: ReadonlySet<string> = new Set([
	'let*',
	'letrec',
	'letrec*',
	'case',
	'do',
	'when',
	'unless',
	'quasiquote',
	'unquote',
	'unquote-splicing',
	'define-syntax',
	'let-syntax',
	'letrec-syntax',
	'delay-force',
	'parameterize',
	'guard',
	'case-lambda',
	'define-record-type',
	'let-values',
	'let*-values',
	'define-values',
	'cond-expand',
]);

const NAME_EXPECTED = 'a name is expected here: a symbol that is no keyword';
const REST_PARAMETERS = 'the machine does not model rest parameters';

/**
 * A top-level form's shape, checked when it is taken up: the first misshapen
 * form or expression in it as a `syntax` failure, or `null` when every form in it
 * has a shape the machine runs.
 *
 * @remarks
 * The rules are the substitution machine's
 * ([`../substituting/to-term.ts`](../substituting/to-term.ts)), restated so the
 * two evaluators refuse the same forms with the same failure — the same
 * `message` at the same `origin` ([`README.md`](./README.md) § Stated
 * limits: a change to one is a change to both). Nothing is built: the answer
 * is the failure or `null`. Every form inside `form` is checked too, so no
 * misshapen form is reached later by a step.
 *
 * **Paths.** `form.path` is the form's own path; the item at index `k`,
 * counting from 0, of a list at `p` is at `p` followed by `.1` `k` times and
 * then `.0` — the reader's {@link DatumPath} grammar.
 *
 * **Keywords.** The reserved keywords are the special forms' — `define`,
 * `lambda`, `if`, `cond`, `else`, `and`, `or`, `let`, `begin`, `quote`,
 * `set!`, `delay`, `cons-stream`. A reserved keyword is never a name: one
 * standing where an expression is expected, or in a slot that must hold a
 * name, is a failure. The **unsupported keywords** — `let*`, `letrec`,
 * `letrec*`, `case`, `do`, `when`, `unless`, `quasiquote`, `unquote`,
 * `unquote-splicing`, `define-syntax`, `let-syntax`, `letrec-syntax`,
 * `delay-force`, `parameterize`, `guard`, `case-lambda`,
 * `define-record-type`, `let-values`, `let*-values`, `define-values`,
 * `cond-expand`, the list
 * [`../substituting/find-unsupported-form.ts`](../substituting/find-unsupported-form.ts)
 * names, restated here — are not reserved: each is an ordinary name, except
 * at the head of a list where an expression is expected. Every keyword is
 * matched on the symbol's text exactly as the reader wrote it.
 *
 * **An expression**, by its datum:
 *
 * - an `integer`, `decimal`, `string` or `boolean` atom — well shaped.
 * - a `symbol` atom — well shaped, a reserved keyword aside: `the keyword <k>
 *   is not an expression`.
 * - the empty list `()` — `the empty list () is not an expression`.
 * - a list that does not end in `()` — `a list in an expression must end in
 *   (): this one does not`.
 * - a list headed by `else` — `else belongs only as the last clause of a
 *   cond`.
 * - a list headed by an unsupported keyword — `the machine has no rule for
 *   <keyword>`; a **named `let`**, `let` followed by a symbol — `the machine
 *   has no rule for named let`.
 * - a list headed by a special form's keyword — that form's rule below.
 * - any other list — a combination: every item, the operator included, an
 *   expression.
 *
 * **A body** — of a `lambda`, a `let`, a procedure `define` — is one form or
 * more, each an expression or a `define`. A `define` is allowed only there and
 * as `form` itself; anywhere else it is a failure, found before its own
 * number of operands or the rest of its shape: inside a `begin`, `the
 * machine has no rule for a definition inside begin`, elsewhere `a definition
 * is not an expression`.
 *
 * **The special forms.** A wrong number of operands is `this form takes
 * <what>`, `<what>` as each rule gives it:
 *
 * - `(quote d)` — exactly one operand (`exactly one operand`); `d` is data and
 *   never checked: `'(1 . 2)`, `'(if)` and `'(when)` are well shaped.
 * - `(if p c)`, `(if p c a)` — `2 to 3 operands`, each an expression.
 * - `(cond clause…)` — no clause or more. Each clause is a list ending in
 *   `()`, not empty — else `a cond clause is a list of a test and
 *   expressions` — a test expression followed by no expression or more. A
 *   clause whose second item is the symbol `=>` — `the machine has no rule for
 *   =>` — checked before the `else` rules, and `else` not last before `else`
 *   with no expression. An `else` clause, headed by `else`: not the last — `the else clause
 *   must be the last`; with no expression — `the else clause needs one
 *   expression or more`; its expressions follow.
 * - `(and e…)`, `(or e…)` — no operand or more, each an expression.
 * - `(begin e…)` — `one expression or more`, each an expression.
 * - `(let (binding…) body…)` — at least two operands (`a binding list and a
 *   body`); the binding list a list ending in `()` — else `the bindings are a
 *   list ending in ()` — each binding a list of exactly two items — else `a
 *   binding is a list of a name and an expression` — a name and an
 *   expression, the names distinct; then a body.
 * - `(lambda (parameter…) body…)` — at least two operands (`a parameter list
 *   and a body`); the parameter list a list ending in `()` of distinct names,
 *   then a body. A parameter list that is a symbol or a list not ending in
 *   `()` — rest parameters — is `the machine does not model rest
 *   parameters`; any other that is no list (a number, a string, a boolean) is
 *   `the parameters are a list ending in ()`.
 * - `(define …)` — at least two operands (`a name and a value, or a header
 *   and a body`). When the second item is not a pair: exactly a name and one
 *   expression (`a name and one expression`). When it is a pair, it is a
 *   header — a list ending in `()`, else `the machine does not model rest
 *   parameters` — of a name and then parameters, the parameters distinct from
 *   each other (the name may equal one), then a body.
 * - `(set! name e)` — `a name and one expression`; the name, then the
 *   expression.
 * - `(delay e)` — `exactly 1 operand`; `(cons-stream a b)` — `exactly 2
 *   operands`; each an expression.
 *
 * A slot that must hold a name and holds anything else — not a symbol, or a
 * reserved keyword — is `a name is expected here: a symbol that is no
 * keyword`; a repeated name is `the name <n> is used twice`.
 *
 * **Where a failure is** — its `origin`:
 *
 * - a name slot holding no name — at that slot; a repeated name — at its
 *   second occurrence;
 * - a part that must be a list ending in `()` and is not — a parameter list, a
 *   header, a binding list, a binding, a clause — at that part, as is a part
 *   with the wrong number of items (a binding that is not two items, an empty
 *   clause, an `else` clause with no expression);
 * - an `else` clause that is not the last, or a `=>` clause — at that clause;
 * - a form with the wrong number of operands, an improper list, a list headed
 *   by `else`, a form the machine has no rule for, and a misplaced `define` —
 *   at that form;
 * - a reserved keyword or `()` where an expression is expected — at it.
 *
 * **Order.** A list where an expression is expected is checked first for
 * ending in (), then for an `else` head, an unsupported keyword's head and a
 * named `let`, in that order; a misplaced `define` is refused next, as **A
 * body** gives. Then a form's own number of operands is checked; then the rest
 * of its own shape — every part that is not an expression: its lists, its
 * name slots, its repeated names, its clauses' shapes — left to right; then
 * its expressions, left to right, each by these rules, each one's whole
 * subtree before the next. The first failure found is the answer.
 *
 * **The answer** — `null` when nothing fails; otherwise a new frozen
 * `{ kind: 'syntax', message, origin }`. Pure: the datum is read, never
 * written. The walk keeps its own stack: a form nested ten thousand deep, or a
 * list of ten thousand items, is checked without growing the JavaScript
 * stack.
 */
export default function checkForm(form: LocatedDatum): FramingFailure | null {
	// WHY an explicit task stack: a form may be ten thousand lists deep, past
	// recursion. A form's own shape is checked when its task is taken up, then
	// its expressions are pushed in reverse, so they come off left to right, each
	// one's whole subtree before the next.
	const tasks: Task[] = [{ ...form, place: 'body' }];
	for (let task = tasks.pop(); task !== undefined; task = tasks.pop()) {
		const verdict = checkExpression(task);
		if (isFailure(verdict)) {
			return verdict;
		}
		for (let at = verdict.length - 1; at >= 0; at -= 1) {
			tasks.push(verdict[at]);
		}
	}
	return null;
}

// WHY not `Array.isArray`: it does not narrow a readonly array's other arm.
function isFailure<T>(
	answer: FramingFailure | readonly T[],
): answer is FramingFailure {
	return !Array.isArray(answer);
}

function fail(message: string, origin: DatumPath): FramingFailure {
	return Object.freeze<FramingFailure>({ kind: 'syntax', message, origin });
}

function takes(what: string, origin: DatumPath): FramingFailure {
	return fail(`this form takes ${what}`, origin);
}

function symbolText(datum: Datum): string | null {
	return isAtom(datum) && datum.k === 'symbol' ? datum.l : null;
}

function expressions(
	parts: readonly Located[],
	place: Place = 'expression',
): readonly Task[] {
	return parts.map((part) => ({ ...part, place }));
}

/**
 * The items of a proper list at `path` — `()` has none — or `null` for an atom
 * or a list that does not end in `()`. An item at index `k` is at `path`
 * followed by `.1` `k` times and then `.0`.
 */
function itemsOf(datum: Datum, path: DatumPath): readonly Located[] | null {
	const items: Located[] = [];
	let cursor = path;
	let rest = datum;
	while (isPair(rest)) {
		items.push({ datum: rest[0], path: `${cursor}.0` });
		cursor = `${cursor}.1`;
		rest = rest[1];
	}
	return rest === null ? items : null;
}

/** A name slot: a symbol that is no reserved keyword, not already in `seen`. */
function checkName(slot: Located, seen: Set<string>): FramingFailure | null {
	const name = symbolText(slot.datum);
	if (name === null || RESERVED.has(name)) {
		return fail(NAME_EXPECTED, slot.path);
	}
	if (seen.has(name)) {
		return fail(`the name ${name} is used twice`, slot.path);
	}
	seen.add(name);
	return null;
}

function checkNames(
	slots: readonly Located[],
	seen: Set<string>,
): FramingFailure | null {
	for (const slot of slots) {
		const failure = checkName(slot, seen);
		if (failure !== null) {
			return failure;
		}
	}
	return null;
}

function checkExpression({ datum, path, place }: Task): Verdict {
	if (isAtom(datum)) {
		const name = symbolText(datum);
		return name !== null && RESERVED.has(name)
			? fail(`the keyword ${name} is not an expression`, path)
			: [];
	}
	if (datum === null) {
		return fail('the empty list () is not an expression', path);
	}
	const items = itemsOf(datum, path);
	if (items === null) {
		return fail(
			'a list in an expression must end in (): this one does not',
			path,
		);
	}
	const head = symbolText(items[0].datum);
	if (head === 'else') {
		return fail('else belongs only as the last clause of a cond', path);
	}
	if (head !== null && UNSUPPORTED.has(head)) {
		return fail(`the machine has no rule for ${head}`, path);
	}
	if (
		head === 'let' &&
		items.length > 1 &&
		symbolText(items[1].datum) !== null
	) {
		return fail('the machine has no rule for named let', path);
	}
	if (head === 'define' && place !== 'body') {
		return fail(
			place === 'begin'
				? 'the machine has no rule for a definition inside begin'
				: 'a definition is not an expression',
			path,
		);
	}
	const rule = head === null ? undefined : RULES.get(head);
	return rule === undefined ? expressions(items) : rule(items, path);
}

function checkQuote(items: readonly Located[], path: DatumPath): Verdict {
	return items.length === 2 ? [] : takes('exactly one operand', path);
}

function checkDelay(items: readonly Located[], path: DatumPath): Verdict {
	return items.length === 2
		? expressions(items.slice(1))
		: takes('exactly 1 operand', path);
}

function checkConsStream(items: readonly Located[], path: DatumPath): Verdict {
	return items.length === 3
		? expressions(items.slice(1))
		: takes('exactly 2 operands', path);
}

function checkIf(items: readonly Located[], path: DatumPath): Verdict {
	return items.length >= 3 && items.length <= 4
		? expressions(items.slice(1))
		: takes('2 to 3 operands', path);
}

function checkOperands(items: readonly Located[]): Verdict {
	return expressions(items.slice(1));
}

function checkBegin(items: readonly Located[], path: DatumPath): Verdict {
	return items.length >= 2
		? expressions(items.slice(1), 'begin')
		: takes('one expression or more', path);
}

function checkSet(items: readonly Located[], path: DatumPath): Verdict {
	if (items.length !== 3) {
		return takes('a name and one expression', path);
	}
	return checkName(items[1], new Set()) ?? expressions([items[2]]);
}

function checkCond(items: readonly Located[]): Verdict {
	const tasks: Task[] = [];
	const clauses = items.slice(1);
	for (const [at, clause] of clauses.entries()) {
		const parts = itemsOf(clause.datum, clause.path);
		if (parts === null || parts.length === 0) {
			return fail(
				'a cond clause is a list of a test and expressions',
				clause.path,
			);
		}
		if (parts.length > 1 && symbolText(parts[1].datum) === '=>') {
			return fail('the machine has no rule for =>', clause.path);
		}
		if (symbolText(parts[0].datum) === 'else') {
			if (at !== clauses.length - 1) {
				return fail('the else clause must be the last', clause.path);
			}
			if (parts.length < 2) {
				return fail(
					'the else clause needs one expression or more',
					clause.path,
				);
			}
			tasks.push(...expressions(parts.slice(1)));
		} else {
			tasks.push(...expressions(parts));
		}
	}
	return tasks;
}

/** The slots of a parameter list, or the failure that it is none. */
function parameterSlots(list: Located): FramingFailure | readonly Located[] {
	const slots = itemsOf(list.datum, list.path);
	if (slots !== null) {
		return slots;
	}
	return symbolText(list.datum) !== null || isPair(list.datum)
		? fail(REST_PARAMETERS, list.path)
		: fail('the parameters are a list ending in ()', list.path);
}

function checkLambda(items: readonly Located[], path: DatumPath): Verdict {
	if (items.length < 3) {
		return takes('a parameter list and a body', path);
	}
	const parameters = parameterSlots(items[1]);
	if (isFailure(parameters)) {
		return parameters;
	}
	return (
		checkNames(parameters, new Set()) ?? expressions(items.slice(2), 'body')
	);
}

function checkBinding(binding: Located, seen: Set<string>): Verdict {
	const parts = itemsOf(binding.datum, binding.path);
	if (parts === null || parts.length !== 2) {
		return fail(
			'a binding is a list of a name and an expression',
			binding.path,
		);
	}
	return checkName(parts[0], seen) ?? expressions([parts[1]]);
}

function checkLet(items: readonly Located[], path: DatumPath): Verdict {
	if (items.length < 3) {
		return takes('a binding list and a body', path);
	}
	const bindings = itemsOf(items[1].datum, items[1].path);
	if (bindings === null) {
		return fail('the bindings are a list ending in ()', items[1].path);
	}
	const seen = new Set<string>();
	const tasks: Task[] = [];
	for (const binding of bindings) {
		const verdict = checkBinding(binding, seen);
		if (isFailure(verdict)) {
			return verdict;
		}
		tasks.push(...verdict);
	}
	return [...tasks, ...expressions(items.slice(2), 'body')];
}

function checkDefine(items: readonly Located[], path: DatumPath): Verdict {
	if (items.length < 3) {
		return takes('a name and a value, or a header and a body', path);
	}
	const second = items[1];
	if (!isPair(second.datum)) {
		if (items.length !== 3) {
			return takes('a name and one expression', path);
		}
		return checkName(second, new Set()) ?? expressions([items[2]]);
	}
	const header = itemsOf(second.datum, second.path);
	if (header === null) {
		return fail(REST_PARAMETERS, second.path);
	}
	return (
		checkName(header[0], new Set()) ??
		checkNames(header.slice(1), new Set()) ??
		expressions(items.slice(2), 'body')
	);
}

const RULES: ReadonlyMap<string, Rule> = new Map<string, Rule>([
	['quote', checkQuote],
	['delay', checkDelay],
	['cons-stream', checkConsStream],
	['if', checkIf],
	['and', checkOperands],
	['or', checkOperands],
	['begin', checkBegin],
	['set!', checkSet],
	['cond', checkCond],
	['lambda', checkLambda],
	['let', checkLet],
	['define', checkDefine],
]);
