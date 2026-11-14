import parseNumber from '../evaluating/parse-number.js';
import isAtom from '../reading/is-atom.js';
import isPair from '../reading/is-pair.js';
import type { Atom, Datum, DatumPath } from '../reading/types.js';

import type FormTerm from './types/form-term.js';
import type NameTerm from './types/name-term.js';
import type QuotationTerm from './types/quotation-term.js';
import type SubstitutionFailure from './types/substitution-failure.js';
import type Term from './types/term.js';
import type ValueTerm from './types/value-term.js';

// WHY the push and splice above and below: two local arrays, each filled once
// per item, with nothing else holding them; copying at each push would make a
// ten-thousand-item list quadratic.
/* eslint-disable functional/immutable-data -- local stacks and item lists, built once and never shared before they are frozen */

/**
 * A datum read as an expression, or why it is not one.
 *
 * @remarks
 * `path` is the datum's own path in the read program; every term made carries
 * its datum's path as its `origin` — the item at index `k`, counting from 0,
 * of a list at `p` is at `p` followed by `.1` `k` times and then `.0`. The
 * datum is a top-level form; everything inside it is converted too, so every
 * rule below is checked when the form is taken up, before any step runs. The
 * answer is a term, or a `syntax` failure with a message saying what is wrong
 * and the `origin` § Where a failure is gives.
 *
 * **Keywords.** The reserved keywords are the special forms' — `define`,
 * `lambda`, `if`, `cond`, `else`, `and`, `or`, `let`, `begin`, `quote`,
 * `set!`, `delay`, `cons-stream`. A reserved keyword is never a name: one
 * standing where an expression is expected, or in a slot that must hold a
 * name, is a failure. The keywords
 * [`find-unsupported-form.ts`](./find-unsupported-form.ts) lists are not
 * reserved: each is an ordinary name, except at the head of a list where an
 * expression is expected.
 *
 * **An expression**, by its datum:
 *
 * - an `integer` or `decimal` atom — a value term holding the number
 *   [`../evaluating/parse-number.ts`](../evaluating/parse-number.ts) reads;
 *   a `string` atom — a string value; a `boolean` atom — `#t` true, `#f`
 *   false.
 * - a `symbol` atom — a name term; a reserved keyword is a failure.
 * - the empty list `()` — a failure: it is not an expression.
 * - a list that does not end in `()` — a failure.
 * - a list headed by a special form's keyword — that form's rule below; one
 *   headed by `else` is a failure.
 * - a list headed by a keyword `find-unsupported-form.ts` lists, or a named
 *   `let` (`let` followed by a symbol) — a failure whose message says the
 *   machine has no rule for that form (`when`, `named let`).
 * - any other list — a combination: a form whose every item, the operator
 *   included, is an expression.
 *
 * **A body** — of a `lambda`, a `let`, a procedure `define` — is one form or
 * more, each an expression or a `define`. A `define` is allowed only there and
 * as the top-level datum itself; anywhere else it is a failure: inside a
 * `begin` its message says the machine has no rule for a definition inside
 * `begin`, elsewhere that a definition is not an expression.
 *
 * **The special forms.** Each becomes a form whose first item is the keyword's
 * name term and whose other items are converted as the rule says:
 *
 * - `(quote d)` — exactly one operand: a quotation term holding `d`, which is
 *   data and never checked (`'(1 . 2)`, `'(if)` and `'(when)` are quotations).
 * - `(if p c)`, `(if p c a)` — two or three operands, each an expression.
 * - `(cond clause…)` — no clause or more (`(cond)` is allowed). Each clause is
 *   a list ending in `()`, not empty: a test expression followed by no
 *   expression or more (a test-only clause is allowed), and becomes a form of
 *   them. An `else` clause — headed by `else`, whose name term it keeps — must
 *   be the last and have one expression or more. A clause whose second item is
 *   the symbol `=>` is a failure whose message says the machine has no rule for
 *   `=>`.
 * - `(and e…)`, `(or e…)` — no operand or more, each an expression.
 * - `(begin e…)` — one expression or more; `(begin)` is a failure.
 * - `(let (binding…) body…)` — a binding list ending in `()` (`()` itself
 *   becomes a form of no items), each binding a list of exactly a name and an
 *   expression, the names distinct, then a body. Each binding becomes a form of
 *   the name's term and the expression's.
 * - `(lambda (parameter…) body…)` — a parameter list ending in `()` of
 *   distinct names (`()` itself becomes a form of no items), then a body; it
 *   becomes a form of the parameters' name terms. A dotted list or a lone
 *   symbol — rest parameters — is a failure whose message says the machine
 *   does not model rest parameters.
 * - `(define name e)` — a name and one expression. `(define (name parameter…)
 *   body…)` — a header ending in `()` holding a name and then parameters, the
 *   parameters distinct from each other (the name may equal one), then a body;
 *   the header becomes a form of their name terms. Any other shape is a
 *   failure, `(define x)` included.
 * - `(set! name e)` — a name and one expression.
 * - `(delay e)` — one expression; `(cons-stream a b)` — two.
 *
 * **Where a failure is** — its `origin`:
 *
 * - a slot that must hold a name and holds anything else — not a symbol, or a
 *   reserved keyword — at that slot;
 * - a repeated name — at its second occurrence;
 * - a part that must be a list ending in `()` and is not — a parameter list, a
 *   header, a binding list, a binding, a clause — at that part, as is a part
 *   with the wrong number of items (a binding that is not two items, an empty
 *   clause or header, an `else` clause with no expression);
 * - an `else` clause that is not the last, or a `=>` clause — at that clause;
 * - a form with the wrong number of items, an improper form, a form headed by
 *   `else`, a form the machine has no rule for, and a misplaced `define` — at
 *   that form;
 * - a reserved keyword or `()` where an expression is expected — at it.
 *
 * **Order.** A form's own number of items is checked first; then the rest of
 * its own shape — every part that is not an expression: its lists, its name
 * slots, its repeated names, its clauses' shapes — left to right; then its
 * expressions, left to right, each by these rules. The first failure found is
 * the answer.
 *
 * Pure. The walk keeps its own stack: a datum nested ten thousand deep, or a
 * list of ten thousand items, is converted without growing the JavaScript
 * stack.
 *
 * What it builds is frozen as it is built: the answer, every term, each form's
 * items, a value term's value and a failure; the datum given is never frozen,
 * and a quotation holds it as it is — so the answer is deep-frozen when the
 * datum is, as the reader's always are ([`README.md`](./README.md) § Stated
 * limits).
 */
export default function toTerm(
	datum: Datum,
	path: DatumPath,
): Term | SubstitutionFailure {
	// WHY an explicit task stack and a results stack: a datum may be ten
	// thousand lists deep, past recursion. Each form's own shape is checked when
	// its task is taken up, then its parts are pushed in reverse, so the
	// expressions come off left to right, each one's whole subtree before the next.
	const tasks: Task[] = [expressionPart({ datum, path }, 'top')];
	const results: Term[] = [];
	for (let task = tasks.pop(); task !== undefined; task = tasks.pop()) {
		if (task.part === 'ready') {
			results.push(task.term);
		} else if (task.part === 'build') {
			const items = results.splice(results.length - task.count, task.count);
			results.push(
				Object.freeze({
					kind: 'form',
					items: Object.freeze(items),
					origin: task.origin,
				} satisfies FormTerm),
			);
		} else if (task.part === 'group') {
			tasks.push({
				part: 'build',
				origin: task.origin,
				count: task.parts.length,
			});
			for (let at = task.parts.length - 1; at >= 0; at -= 1) {
				tasks.push(task.parts[at]);
			}
		} else {
			const converted = convert(task.item, task.context);
			if (isFailure(converted)) return converted;
			tasks.push(converted);
		}
	}
	return results[0];
}

// WHY the lists below are copied in: a file of the module exports a default
// only, so `find-unsupported-form.ts`'s keywords are copied here, and the
// reserved ones are the special forms' (this file's **Keywords.** paragraph).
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

const REST = 'the machine does not model rest parameters';

/** Why a `define` is refused where an expression stands, or `null` where it is allowed. */
const DEFINE_REFUSAL: Readonly<Record<Context, string | null>> = Object.freeze<
	Record<Context, string | null>
>({
	top: null,
	body: null,
	begin: 'the machine has no rule for a definition inside begin',
	other: 'a definition is not an expression',
});

/** Where an expression stands, which decides whether a `define` may. */
type Context = 'top' | 'body' | 'begin' | 'other';

type Item = { readonly datum: Datum; readonly path: DatumPath };

/** What is still to become a term: a term made, a datum to convert, or a form of parts. */
type Part =
	| { readonly part: 'ready'; readonly term: Term }
	| {
			readonly part: 'expression';
			readonly item: Item;
			readonly context: Context;
	  }
	| {
			readonly part: 'group';
			readonly origin: DatumPath;
			readonly parts: readonly Part[];
	  };

type Task =
	| Part
	| {
			readonly part: 'build';
			readonly origin: DatumPath;
			readonly count: number;
	  };

type Outcome = SubstitutionFailure | Part;

type Form = {
	readonly keyword: Part;
	readonly operands: readonly Item[];
	readonly path: DatumPath;
	readonly context: Context;
};

function isFailure(outcome: unknown): outcome is SubstitutionFailure {
	return (
		typeof outcome === 'object' && outcome !== null && 'message' in outcome
	);
}

function fail(origin: DatumPath, message: string): SubstitutionFailure {
	return Object.freeze({
		kind: 'syntax',
		message,
		origin,
	} satisfies SubstitutionFailure);
}

function expressionPart(item: Item, context: Context): Part {
	return { part: 'expression', item, context };
}

function expressionParts(
	items: readonly Item[],
	context: Context,
): readonly Part[] {
	return items.map((item) => expressionPart(item, context));
}

function nameParts(
	keyword: string,
	origin: DatumPath,
): Extract<Part, { part: 'ready' }> {
	return {
		part: 'ready',
		term: Object.freeze({
			kind: 'name',
			name: keyword,
			origin,
		} satisfies NameTerm),
	};
}

function group(origin: DatumPath, parts: readonly Part[]): Part {
	return { part: 'group', origin, parts };
}

function symbolOf(datum: Datum): string | null {
	return isAtom(datum) && datum.k === 'symbol' ? datum.l : null;
}

/** The items of the list at `path`, and whether it ends in `()`. */
function spineOf(
	datum: Datum,
	path: DatumPath,
): { readonly items: readonly Item[]; readonly proper: boolean } {
	const items: Item[] = [];
	let current = datum;
	let spine = path;
	while (isPair(current)) {
		items.push({ datum: current[0], path: `${spine}.0` });
		current = current[1];
		spine = `${spine}.1`;
	}
	return { items, proper: current === null };
}

/** The items of the item's list, or `null` when it is not a list ending in `()`. */
function itemsOf(item: Item): readonly Item[] | null {
	const { items, proper } = spineOf(item.datum, item.path);
	return proper ? items : null;
}

function convert(item: Item, context: Context): Outcome {
	const { datum, path } = item;
	if (isAtom(datum)) return atomOutcome(datum, path);
	if (isPair(datum)) return listOutcome(datum, path, context);
	return fail(path, 'the empty list () is not an expression');
}

function atomOutcome(atom: Atom, origin: DatumPath): Outcome {
	if (atom.k === 'symbol') {
		if (RESERVED.has(atom.l)) {
			return fail(origin, `the keyword ${atom.l} is not an expression`);
		}
		return nameParts(atom.l, origin);
	}
	if (atom.k === 'string') {
		return valuePart({ type: 'string', value: atom.l }, origin);
	}
	if (atom.k === 'boolean') {
		return valuePart({ type: 'boolean', value: atom.l === '#t' }, origin);
	}
	return valuePart(parseNumber(atom), origin);
}

function valuePart(
	value: Extract<Term, { kind: 'value' }>['value'],
	origin: DatumPath,
): Part {
	return {
		part: 'ready',
		term: Object.freeze({
			kind: 'value',
			value: Object.freeze(value),
			origin,
		} satisfies ValueTerm),
	};
}

function listOutcome(
	datum: readonly [Datum, Datum],
	path: DatumPath,
	context: Context,
): Outcome {
	const { items, proper } = spineOf(datum, path);
	if (!proper) {
		return fail(
			path,
			'a list in an expression must end in (): this one does not',
		);
	}
	const head = symbolOf(items[0].datum);
	if (head === 'else') {
		return fail(path, 'else belongs only as the last clause of a cond');
	}
	if (head !== null && UNSUPPORTED.has(head)) {
		return fail(path, `the machine has no rule for ${head}`);
	}
	if (head === 'let' && items.length > 1 && symbolOf(items[1].datum) !== null) {
		return fail(path, 'the machine has no rule for named let');
	}
	if (head === null || !RESERVED.has(head)) {
		return group(path, expressionParts(items, 'other'));
	}
	return specialForm(head, {
		keyword: nameParts(head, items[0].path),
		operands: items.slice(1),
		path,
		context,
	});
}

function specialForm(keyword: string, form: Form): Outcome {
	if (keyword === 'quote') return quoteOutcome(form);
	if (keyword === 'if') return countedOutcome(form, 2, 3);
	if (keyword === 'and' || keyword === 'or') {
		return group(form.path, [
			form.keyword,
			...expressionParts(form.operands, 'other'),
		]);
	}
	if (keyword === 'delay') return countedOutcome(form, 1, 1);
	if (keyword === 'cons-stream') return countedOutcome(form, 2, 2);
	if (keyword === 'begin') return beginOutcome(form);
	if (keyword === 'cond') return condOutcome(form);
	if (keyword === 'let') return letOutcome(form);
	if (keyword === 'lambda') return lambdaOutcome(form);
	if (keyword === 'define') return defineOutcome(form);
	return setOutcome(form);
}

function wrongCount(form: Form, expected: string): SubstitutionFailure {
	return fail(form.path, `this form takes ${expected}`);
}

function quoteOutcome(form: Form): Outcome {
	const [datum] = form.operands;
	if (form.operands.length !== 1)
		return wrongCount(form, 'exactly one operand');
	return {
		part: 'ready',
		term: Object.freeze({
			kind: 'quotation',
			datum: datum.datum,
			origin: form.path,
		} satisfies QuotationTerm),
	};
}

function operandsWord(least: number, most: number): string {
	if (least !== most) return `${least} to ${most} operands`;
	return `exactly ${least} operand${least === 1 ? '' : 's'}`;
}

/** A form of the keyword and its operands, each an expression, within a count. */
function countedOutcome(form: Form, least: number, most: number): Outcome {
	const count = form.operands.length;
	if (count < least || count > most) {
		return wrongCount(form, operandsWord(least, most));
	}
	return group(form.path, [
		form.keyword,
		...expressionParts(form.operands, 'other'),
	]);
}

function beginOutcome(form: Form): Outcome {
	if (form.operands.length === 0) {
		return wrongCount(form, 'one expression or more');
	}
	return group(form.path, [
		form.keyword,
		...expressionParts(form.operands, 'begin'),
	]);
}

function setOutcome(form: Form): Outcome {
	if (form.operands.length !== 2) {
		return wrongCount(form, 'a name and one expression');
	}
	const [target, value] = form.operands;
	const named = nameOutcome(target, new Set());
	if (isFailure(named)) return named;
	return group(form.path, [
		form.keyword,
		named,
		expressionPart(value, 'other'),
	]);
}

/** A slot that must hold a name: a symbol that is no reserved keyword, and not yet `seen`. */
function nameOutcome(item: Item, seen: Set<string>): Outcome {
	const text = symbolOf(item.datum);
	if (text === null || RESERVED.has(text)) {
		return fail(
			item.path,
			'a name is expected here: a symbol that is no keyword',
		);
	}
	if (seen.has(text)) {
		return fail(item.path, `the name ${text} is used twice`);
	}
	seen.add(text);
	return nameParts(text, item.path);
}

/** The slots as name parts, distinct from each other. */
function namesOutcome(items: readonly Item[]): SubstitutionFailure | Part[] {
	const seen = new Set<string>();
	const parts: Part[] = [];
	for (const item of items) {
		const named = nameOutcome(item, seen);
		if (isFailure(named)) return named;
		parts.push(named);
	}
	return parts;
}

function condOutcome(form: Form): Outcome {
	const clauses: Part[] = [];
	const last = form.operands.length - 1;
	for (const [at, clause] of form.operands.entries()) {
		const made = clauseOutcome(clause, at === last);
		if (isFailure(made)) return made;
		clauses.push(made);
	}
	return group(form.path, [form.keyword, ...clauses]);
}

function clauseOutcome(clause: Item, isLast: boolean): Outcome {
	const items = itemsOf(clause);
	if (items === null || items.length === 0) {
		return fail(
			clause.path,
			'a cond clause is a list of a test and expressions',
		);
	}
	if (items.length > 1 && symbolOf(items[1].datum) === '=>') {
		return fail(clause.path, 'the machine has no rule for =>');
	}
	if (symbolOf(items[0].datum) !== 'else') {
		return group(clause.path, expressionParts(items, 'other'));
	}
	if (!isLast) return fail(clause.path, 'the else clause must be the last');
	if (items.length < 2) {
		return fail(clause.path, 'the else clause needs one expression or more');
	}
	return group(clause.path, [
		nameParts('else', items[0].path),
		...expressionParts(items.slice(1), 'other'),
	]);
}

function letOutcome(form: Form): Outcome {
	if (form.operands.length < 2) {
		return wrongCount(form, 'a binding list and a body');
	}
	const [bindingList, ...body] = form.operands;
	const bindings = itemsOf(bindingList);
	if (bindings === null) {
		return fail(bindingList.path, 'the bindings are a list ending in ()');
	}
	const seen = new Set<string>();
	const parts: Part[] = [];
	for (const binding of bindings) {
		const made = bindingOutcome(binding, seen);
		if (isFailure(made)) return made;
		parts.push(made);
	}
	return group(form.path, [
		form.keyword,
		group(bindingList.path, parts),
		...expressionParts(body, 'body'),
	]);
}

function bindingOutcome(binding: Item, seen: Set<string>): Outcome {
	const items = itemsOf(binding);
	if (items?.length !== 2) {
		return fail(
			binding.path,
			'a binding is a list of a name and an expression',
		);
	}
	const named = nameOutcome(items[0], seen);
	if (isFailure(named)) return named;
	return group(binding.path, [named, expressionPart(items[1], 'other')]);
}

function lambdaOutcome(form: Form): Outcome {
	if (form.operands.length < 2) {
		return wrongCount(form, 'a parameter list and a body');
	}
	const [list, ...body] = form.operands;
	const items = itemsOf(list);
	if (items === null) {
		return fail(
			list.path,
			symbolOf(list.datum) !== null || isPair(list.datum)
				? REST
				: 'the parameters are a list ending in ()',
		);
	}
	const names = namesOutcome(items);
	if (isFailure(names)) return names;
	return group(form.path, [
		form.keyword,
		group(list.path, names),
		...expressionParts(body, 'body'),
	]);
}

function defineOutcome(form: Form): Outcome {
	const refusal = DEFINE_REFUSAL[form.context];
	if (refusal !== null) return fail(form.path, refusal);
	if (form.operands.length < 2) {
		return wrongCount(form, 'a name and a value, or a header and a body');
	}
	const [target, ...rest] = form.operands;
	if (!isPair(target.datum)) {
		if (rest.length !== 1) return wrongCount(form, 'a name and one expression');
		const named = nameOutcome(target, new Set());
		if (isFailure(named)) return named;
		return group(form.path, [
			form.keyword,
			named,
			expressionPart(rest[0], 'other'),
		]);
	}
	const header = itemsOf(target);
	if (header === null) return fail(target.path, REST);
	const procedure = nameOutcome(header[0], new Set());
	if (isFailure(procedure)) return procedure;
	const parameters = namesOutcome(header.slice(1));
	if (isFailure(parameters)) return parameters;
	return group(form.path, [
		form.keyword,
		group(target.path, [procedure, ...parameters]),
		...expressionParts(rest, 'body'),
	]);
}
