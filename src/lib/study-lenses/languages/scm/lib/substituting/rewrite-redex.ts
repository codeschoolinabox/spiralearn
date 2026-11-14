import applyPrimitive from '../evaluating/apply-primitive.js';
import isPrimitiveName from '../evaluating/is-primitive-name.js';
import quoteDatum from '../evaluating/quote-datum.js';
import type Heap from '../evaluating/types/heap.js';
import type PrimitiveName from '../evaluating/types/primitive-name.js';

import substitute from './substitute.js';
import type FormTerm from './types/form-term.js';
import type LambdaProcedure from './types/lambda-procedure.js';
import type MachineState from './types/machine-state.js';
import type ModelBreakCause from './types/model-break-cause.js';
import type NameTerm from './types/name-term.js';
import type QuotationTerm from './types/quotation-term.js';
import type RedexOutcome from './types/redex-outcome.js';
import type RewriteRule from './types/rewrite-rule.js';
import type SubstitutionFailure from './types/substitution-failure.js';
import type SubstitutionValue from './types/substitution-value.js';
import type Term from './types/term.js';
import type ValueTerm from './types/value-term.js';

/**
 * Rewrite one redex by the rule its shape calls for.
 *
 * @remarks
 * `redex` is the term [`find-redex.ts`](./find-redex.ts) names in
 * `state.expression`, its operands already values where applicative order
 * needs them; the terms are those [`to-term.ts`](./to-term.ts) makes, with
 * values standing where rewrites put them. The answer is a `rewrite` — its
 * rule, the term that replaces the redex, and the `nextProcedureId` after it
 * (`state.nextProcedureId`, unless a lambda was made) — or a `model-break`
 * naming its cause, or an `error` carrying a failure.
 *
 * **Origins.** A term the redex already holds is returned as that object, its
 * own `origin` kept — the branch an `if` becomes, the operand an `and` or `or`
 * returns (`#f` included), a `cond` clause's one expression or its test's
 * value, a `begin`'s next forms — and so is a body's one term as
 * [`substitute.ts`](./substitute.ts) returns it. A term no item of the redex
 * holds — a value a rule computes, `(and)`'s `#t`, an `if`'s unspecified
 * value, a form it builds — is made, and takes the redex's `origin`, but for
 * the `begin` head below.
 *
 * **Truth.** Only the boolean `#f` is false; every other value is true.
 *
 * **Names**, resolved in this order: a name `state.globals` binds (an own
 * key) means its value; else a name the shelf supplies
 * ([`../evaluating/is-primitive-name.ts`](../evaluating/is-primitive-name.ts))
 * means that primitive; else it is unbound.
 *
 * The rules, by the redex:
 *
 * - **a name** (`name`) — its value, as a value term. Unbound, it is an
 *   `unbound-name` error naming it, at the name's origin.
 * - **a quotation** (`quote`) — the value its datum denotes, its pairs
 *   allocated on `state.heap`
 *   ([`../evaluating/quote-datum.ts`](../evaluating/quote-datum.ts)).
 * - **`(lambda (parameter…) body…)`** (`lambda`) — a new lambda value: `id`
 *   `state.nextProcedureId` (and `nextProcedureId` one more), the parameters'
 *   names in order, `rest` `null`, the body's terms as they stand, its
 *   `origin` the redex's. Its `name` is `state.defining` when the redex is
 *   the whole expression of the top-level `(define name e)` being run, as
 *   written — its origin is that form's third item, `$.<state.formIndex>`
 *   followed by `.1.1.0` — and `null` otherwise. MIT Scheme 12.1 names a
 *   lambda written as a definition's value, and is anonymous for one a `let`,
 *   an `if` or a `cond` test makes. Stated limit: MIT also names one that a
 *   one-form `begin`, `and` or `or`, or a `cond` with only an `else` clause,
 *   wraps (`(define f (begin (lambda (x) x)))`); here that lambda is
 *   anonymous.
 * - **`(if p c)` or `(if p c a)`**, `p` a value (`if`) — `c` when `p` is
 *   true; `a` when it is false, or the unspecified value when there is no
 *   `a`.
 * - **`(cond clause…)`** (`cond`), its first clause's test a value or the
 *   name `else`:
 *   - an `else` clause, or a true test — the clause's body: its one
 *     expression, or a `begin` of its expressions; a clause of a test alone
 *     becomes the test's value;
 *   - a false test — `(cond clause…)` of the remaining clauses;
 *   - `(cond)`, which a false last test steps to — the unspecified value.
 * - **`(and e…)`** (`and`) — `(and)` is `#t`; `(and e)` is `e`; with two
 *   operands or more, the first a value, `#f` when it is false and the `and`
 *   of the rest otherwise.
 * - **`(or e…)`** (`or`) — `(or)` is `#f`; `(or e)` is `e`; with two operands
 *   or more, the first a value, that value when it is true and the `or` of
 *   the rest otherwise.
 * - **`(let ((name e)…) body…)`**, every `e` a value (`let`) — the body with
 *   each value substituted for its name
 *   ([`substitute.ts`](./substitute.ts)): its one term, or a `begin` of its
 *   terms.
 * - **`(begin e…)`** (`begin`) — with one form, that form; with two or more,
 *   the first a value, the `begin` of the rest.
 * - **`(set! …)`, `(delay …)`, `(cons-stream …)`** — a model break, cause
 *   `set!`, `delay` or `cons-stream`, before any operand is rewritten.
 * - **`(define …)`** — every top-level `define` is the step's, so one
 *   reaching here stands in a body: a model break, cause `internal-define`.
 * - **a combination** `(operator operand…)` — every operand a value; the
 *   operator a value, or a name resolved as above with no step of its own
 *   (an unbound operator other than `apply` and `force` is an `unbound-name`
 *   error at the operator's origin). Then, by the operator:
 *   - the name `force`, unbound — a model break, cause `force`;
 *   - the name `apply`, unbound (`apply`) — `(apply f a… list)`: the
 *     combination of `f`, then `a…`, then the elements of `list`, each as a
 *     value term, `list` read along its cdrs on the heap. Fewer than two
 *     operands is an `arity` error; a last operand that is not a proper list
 *     is a `wrong-type` error. `f` is not checked here: the next step applies
 *     it;
 *   - the primitive `set-car!` or `set-cdr!`, however it was reached — a
 *     model break, cause `set-car!` or `set-cdr!`, before its operands are
 *     checked;
 *   - any other primitive (`primitive`) — what
 *     [`../evaluating/apply-primitive.ts`](../evaluating/apply-primitive.ts)
 *     answers for it on `state.heap`: its value, as a value term, or its
 *     failure as an error of the same kind and message;
 *   - a lambda (`compound`) — given exactly as many operands as it has
 *     parameters, its body with each operand's value substituted for its
 *     parameter ([`substitute.ts`](./substitute.ts)): its one term, or a
 *     `begin` of its terms. Any other number is an `arity` error saying how
 *     many it was given and how many it takes;
 *   - any other value — a `not-a-procedure` error saying which kind of value
 *     was applied.
 *
 * `apply` and `force` are rules of application, not values: standing
 * anywhere but as an operator, either is a name like any other, unbound
 * unless the program defines it, its message saying the machine knows it
 * only as an operator. Stated limits: MIT runs `(map force ps)` and
 * `(define my-apply apply)`, and accepts `(apply +)` as `0`, where here it is
 * an `arity` error.
 *
 * An `and`, `or`, `begin` or `cond` of the rest is a new form whose head is
 * the redex's own head term. A `begin` a rule makes of a body — a clause's, a
 * `let`'s, a compound procedure's — is a new form headed by a new name term
 * `begin` whose `origin` is `null`.
 *
 * A failure's `origin` is the redex's, but for an unbound name, which is the
 * name's own. Every failure's message is in the learner's terms: an unbound
 * name's names it; an `arity` failure gives the count given and the count
 * taken, in digits; a `not-a-procedure` failure names the kind of value applied (a
 * number, a string, a boolean, a symbol, a list, the empty list, the
 * unspecified value); a primitive's failure keeps the primitive's message.
 *
 * **A redex no program reaches** — a value; a form of no items; a form headed
 * by `quote`, `else` or a keyword
 * [`find-unsupported-form.ts`](./find-unsupported-form.ts) lists; a special
 * form too short or misshapen for its rule above; `(begin)`; a combination an
 * operand of which is not yet a value — is a defect of the caller: a
 * `RangeError` is thrown. `to-term.ts` refuses each shape a program could
 * write, find-redex never names the last, and no rule above makes one.
 *
 * What it builds is frozen as it is built — the outcome, each term and
 * items array, the lambda and its parameter and body arrays, a failure; the
 * terms, values and state it was given are shared, never frozen again, so the
 * outcome is deep-frozen when they are ([`README.md`](./README.md) § Stated
 * limits); only the heap is written, by allocation.
 */
export default function rewriteRedex(
	redex: Term,
	state: MachineState,
): RedexOutcome {
	if (redex.kind === 'name') return rewriteName(redex, state);
	if (redex.kind === 'quotation') return rewriteQuotation(redex, state);
	if (redex.kind === 'value') return defect();
	return rewriteForm(redex, state);
}

type Rule = (redex: FormTerm, state: MachineState) => RedexOutcome;

// WHY a Map, not an object: the names are the learner's, and a Map has no
// prototype keys to answer for `toString`.
const RULES: ReadonlyMap<string, Rule> = new Map([
	['lambda', rewriteLambda],
	['if', rewriteIf],
	['cond', rewriteCond],
	['and', rewriteAnd],
	['or', rewriteOr],
	['let', rewriteLet],
	['begin', rewriteBegin],
]);

const BREAKS: ReadonlyMap<string, ModelBreakCause> = new Map([
	['set!', 'set!'],
	['delay', 'delay'],
	['cons-stream', 'cons-stream'],
	['define', 'internal-define'],
]);

// WHY a copy of the list in find-unsupported-form.ts, with `quote` and
// `else`: importing it would couple the two functions' files; a form headed by
// one of these is no redex.
const NO_RULE: ReadonlySet<string> = new Set([
	'quote',
	'else',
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

/** The names that are rules of application, never values. */
const OPERATOR_ONLY: ReadonlySet<string> = new Set(['apply', 'force']);

const UNSPECIFIED: SubstitutionValue = Object.freeze({ type: 'unspecified' });
const TRUE: SubstitutionValue = Object.freeze({ type: 'boolean', value: true });
const FALSE: SubstitutionValue = Object.freeze({
	type: 'boolean',
	value: false,
});

/** What each value that is no procedure is called when someone applies it. */
const KIND_OF: Readonly<
	Record<Exclude<SubstitutionValue['type'], 'lambda' | 'primitive'>, string>
> = Object.freeze<
	Record<Exclude<SubstitutionValue['type'], 'lambda' | 'primitive'>, string>
>({
	'exact-integer': 'a number',
	'inexact-real': 'a number',
	string: 'a string',
	boolean: 'a boolean',
	symbol: 'a symbol',
	pair: 'a list',
	'empty-list': 'the empty list',
	unspecified: 'the unspecified value',
});

function defect(): never {
	throw new RangeError('rewriteRedex: a redex no program reaches');
}

function isFalse(value: SubstitutionValue): boolean {
	return value.type === 'boolean' && !value.value;
}

/** The value a term holds; a term that is not one is a defect of the caller. */
function valueIn(term: Term): SubstitutionValue {
	if (term.kind !== 'value') return defect();
	return term.value;
}

/** A value the redex computes, standing as a term at the redex's origin. */
function made(value: SubstitutionValue, redex: Term): ValueTerm {
	return Object.freeze({ kind: 'value', value, origin: redex.origin });
}

/** A new form at the redex's origin. */
function formOf(redex: FormTerm, items: readonly Term[]): FormTerm {
	return Object.freeze({
		kind: 'form',
		items: Object.freeze(items),
		origin: redex.origin,
	});
}

/** The redex's items but the one at `index`. */
function without(redex: FormTerm, index: number): FormTerm {
	return formOf(
		redex,
		redex.items.filter((_item, at) => at !== index),
	);
}

/** One term as it is, or several as a `begin` of them. */
function sequence(terms: readonly Term[], redex: FormTerm): Term {
	const [first, ...others] = terms;
	if (first === undefined) return defect();
	if (others.length === 0) return first;
	const head: Term = Object.freeze({
		kind: 'name',
		name: 'begin',
		origin: null,
	});
	return formOf(redex, [head, ...terms]);
}

function record(
	entries: readonly (readonly [string, SubstitutionValue])[],
): Readonly<Record<string, SubstitutionValue>> {
	return Object.assign(
		Object.create(null) as Record<string, SubstitutionValue>,
		Object.fromEntries(entries),
	);
}

function rewritten(
	rule: RewriteRule,
	after: Term,
	nextProcedureId: number,
): RedexOutcome {
	return Object.freeze({ kind: 'rewrite', rule, after, nextProcedureId });
}

function broken(cause: ModelBreakCause): RedexOutcome {
	return Object.freeze({ kind: 'model-break', cause });
}

function failed(
	kind: SubstitutionFailure['kind'],
	message: string,
	origin: Term['origin'],
): RedexOutcome {
	return Object.freeze({
		kind: 'error',
		failure: Object.freeze({ kind, message, origin }),
	});
}

function resolve(name: string, state: MachineState): SubstitutionValue | null {
	if (Object.hasOwn(state.globals, name)) return state.globals[name];
	if (isPrimitiveName(name)) return Object.freeze({ type: 'primitive', name });
	return null;
}

function unbound(name: NameTerm): RedexOutcome {
	const suffix = OPERATOR_ONLY.has(name.name)
		? ` (the machine knows ${name.name} only as an operator)`
		: '';
	return failed(
		'unbound-name',
		`Unbound variable: ${name.name}${suffix}`,
		name.origin,
	);
}

function rewriteName(redex: NameTerm, state: MachineState): RedexOutcome {
	const value = resolve(redex.name, state);
	if (value === null) return unbound(redex);
	return rewritten('name', made(value, redex), state.nextProcedureId);
}

function rewriteQuotation(
	redex: QuotationTerm,
	state: MachineState,
): RedexOutcome {
	const value = quoteDatum<LambdaProcedure>(redex.datum, state.heap);
	return rewritten('quote', made(value, redex), state.nextProcedureId);
}

function rewriteForm(redex: FormTerm, state: MachineState): RedexOutcome {
	const head = redex.items.at(0);
	if (head === undefined) return defect();
	if (head.kind === 'name') {
		const rule = RULES.get(head.name);
		if (rule !== undefined) return rule(redex, state);
		const cause = BREAKS.get(head.name);
		if (cause !== undefined) return broken(cause);
		if (NO_RULE.has(head.name)) return defect();
	}
	return rewriteCombination(redex, head, state);
}

function rewriteLambda(redex: FormTerm, state: MachineState): RedexOutcome {
	if (redex.items.length < 3) return defect();
	const header = redex.items[1];
	if (header.kind !== 'form') return defect();
	const parameters = header.items.map((item) =>
		item.kind === 'name' ? item.name : defect(),
	);
	const [first, ...others] = redex.items.slice(2);
	// WHY this origin: it is the third item of the top-level `(define name e)`
	// being run, as to-term.ts gives origins to a list's items.
	const isDefinitionValue = redex.origin === `$.${state.formIndex}.1.1.0`;
	const body: LambdaProcedure['body'] = [first, ...others];
	const procedure: LambdaProcedure = Object.freeze({
		type: 'lambda',
		id: state.nextProcedureId,
		name: isDefinitionValue ? state.defining : null,
		parameters: Object.freeze(parameters),
		rest: null,
		body: Object.freeze(body),
		origin: redex.origin,
	});
	return rewritten('lambda', made(procedure, redex), state.nextProcedureId + 1);
}

function rewriteIf(redex: FormTerm, state: MachineState): RedexOutcome {
	const { items } = redex;
	if (items.length < 3 || items.length > 4) return defect();
	const test = valueIn(items[1]);
	const chosen = isFalse(test) ? items.at(3) : items.at(2);
	return rewritten(
		'if',
		chosen ?? made(UNSPECIFIED, redex),
		state.nextProcedureId,
	);
}

function rewriteCond(redex: FormTerm, state: MachineState): RedexOutcome {
	const clause = redex.items.at(1);
	if (clause === undefined) {
		return rewritten('cond', made(UNSPECIFIED, redex), state.nextProcedureId);
	}
	if (clause.kind !== 'form') return defect();
	if (clause.items.length === 0) return defect();
	const [test, ...body] = clause.items;
	const isElse = test.kind === 'name' && test.name === 'else';
	if (!isElse && isFalse(valueIn(test))) {
		return rewritten('cond', without(redex, 1), state.nextProcedureId);
	}
	const taken = body.length === 0 && !isElse ? test : sequence(body, redex);
	return rewritten('cond', taken, state.nextProcedureId);
}

function rewriteAnd(redex: FormTerm, state: MachineState): RedexOutcome {
	return rewriteJunction(redex, state, 'and');
}

function rewriteOr(redex: FormTerm, state: MachineState): RedexOutcome {
	return rewriteJunction(redex, state, 'or');
}

/** `and` stops at a false first operand, `or` at a true one. */
function rewriteJunction(
	redex: FormTerm,
	state: MachineState,
	rule: 'and' | 'or',
): RedexOutcome {
	const first = redex.items.at(1);
	if (first === undefined) {
		const unit = made(rule === 'and' ? TRUE : FALSE, redex);
		return rewritten(rule, unit, state.nextProcedureId);
	}
	if (redex.items.length === 2) {
		return rewritten(rule, first, state.nextProcedureId);
	}
	const stops = isFalse(valueIn(first)) === (rule === 'and');
	return rewritten(
		rule,
		stops ? first : without(redex, 1),
		state.nextProcedureId,
	);
}

function rewriteLet(redex: FormTerm, state: MachineState): RedexOutcome {
	if (redex.items.length < 3) return defect();
	const list = redex.items[1];
	if (list.kind !== 'form') return defect();
	const entries = list.items.map((binding) => bindingEntry(binding));
	const body = substitute(redex.items.slice(2), record(entries));
	return rewritten('let', sequence(body, redex), state.nextProcedureId);
}

/** A binding `(name value)` as the name and the value. */
function bindingEntry(binding: Term): readonly [string, SubstitutionValue] {
	if (binding.kind !== 'form' || binding.items.length !== 2) {
		return defect();
	}
	const [name, init] = binding.items;
	if (name.kind !== 'name') return defect();
	return [name.name, valueIn(init)];
}

function rewriteBegin(redex: FormTerm, state: MachineState): RedexOutcome {
	if (redex.items.length < 2) return defect();
	const first = redex.items[1];
	if (redex.items.length === 2) {
		return rewritten('begin', first, state.nextProcedureId);
	}
	valueIn(first);
	return rewritten('begin', without(redex, 1), state.nextProcedureId);
}

function rewriteCombination(
	redex: FormTerm,
	head: Term,
	state: MachineState,
): RedexOutcome {
	const operands = redex.items.slice(1).map((term) => valueIn(term));
	if (head.kind === 'value') {
		return applyValue(redex, head.value, operands, state);
	}
	if (head.kind !== 'name') return defect();
	const operator = resolve(head.name, state);
	if (operator === null) return rewriteUnbound(redex, head, operands, state);
	return applyValue(redex, operator, operands, state);
}

function applyValue(
	redex: FormTerm,
	operator: SubstitutionValue,
	operands: readonly SubstitutionValue[],
	state: MachineState,
): RedexOutcome {
	if (operator.type === 'primitive') {
		return applyShelf(redex, operator.name, operands, state);
	}
	if (operator.type === 'lambda') {
		return applyLambda(redex, operator, operands, state);
	}
	return failed(
		'not-a-procedure',
		`Cannot apply ${KIND_OF[operator.type]}: it is not a procedure`,
		redex.origin,
	);
}

/** An unbound operator: `apply` and `force` are rules; any other is an error. */
function rewriteUnbound(
	redex: FormTerm,
	head: NameTerm,
	operands: readonly SubstitutionValue[],
	state: MachineState,
): RedexOutcome {
	if (head.name === 'force') return broken('force');
	if (head.name === 'apply') return rewriteApply(redex, operands, state);
	return unbound(head);
}

function rewriteApply(
	redex: FormTerm,
	operands: readonly SubstitutionValue[],
	state: MachineState,
): RedexOutcome {
	if (operands.length < 2) {
		return failed(
			'arity',
			`apply: given ${plural(operands.length)} but needs at least 2`,
			redex.origin,
		);
	}
	// WHY the cast: there are two operands or more.
	const elements = listElements(
		operands.at(-1) as SubstitutionValue,
		state.heap,
	);
	if (elements === null) {
		return failed(
			'wrong-type',
			'apply: its last argument is not a list',
			redex.origin,
		);
	}
	const after = formOf(redex, [
		...redex.items.slice(1, -1),
		...elements.map((element) => made(element, redex)),
	]);
	return rewritten('apply', after, state.nextProcedureId);
}

/** A proper list's elements read along its cdrs, or `null` for any other value. */
function listElements(
	list: SubstitutionValue,
	heap: Heap<LambdaProcedure>,
): SubstitutionValue[] | null {
	const elements: SubstitutionValue[] = [];
	let rest = list;
	while (rest.type === 'pair') {
		// WHY the unchecked index: a pair reference is made by the heap's own allocation, so its cell exists.
		const cell = heap[rest.id];
		// eslint-disable-next-line functional/immutable-data -- the local list, filled once per element
		elements.push(cell.car);
		rest = cell.cdr;
	}
	return rest.type === 'empty-list' ? elements : null;
}

function applyShelf(
	redex: FormTerm,
	name: PrimitiveName,
	operands: readonly SubstitutionValue[],
	state: MachineState,
): RedexOutcome {
	if (name === 'set-car!' || name === 'set-cdr!') return broken(name);
	const outcome = applyPrimitive(name, operands, state.heap);
	if (!outcome.ok) {
		const { kind, message } = outcome.failure;
		return failed(kind, message, redex.origin);
	}
	return rewritten(
		'primitive',
		made(outcome.value, redex),
		state.nextProcedureId,
	);
}

function applyLambda(
	redex: FormTerm,
	procedure: LambdaProcedure,
	operands: readonly SubstitutionValue[],
	state: MachineState,
): RedexOutcome {
	const { parameters, name } = procedure;
	if (operands.length !== parameters.length) {
		const label =
			name === null ? 'an anonymous procedure' : `procedure ${name}`;
		return failed(
			'arity',
			`${label} was given ${plural(operands.length)} but takes ${plural(parameters.length)}`,
			redex.origin,
		);
	}
	const bindings = record(
		parameters.map((parameter, at) => [parameter, operands[at]] as const),
	);
	const body = substitute(procedure.body, bindings);
	return rewritten('compound', sequence(body, redex), state.nextProcedureId);
}

function plural(count: number): string {
	return `${count} argument${count === 1 ? '' : 's'}`;
}
