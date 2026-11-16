import quoteDatum from '../evaluating/quote-datum.js';
import isAtom from '../reading/is-atom.js';
import isPair from '../reading/is-pair.js';
import type { Datum, DatumPath } from '../reading/types.js';

import extendEnvironment from './extend-environment.js';
import lookUp from './look-up.js';
import makeClosure from './make-closure.js';
import type Closure from './types/closure.js';
import type ContinuationStack from './types/continuation-stack.js';
import type Continuation from './types/continuation.js';
import type Control from './types/control.js';
import type EnvironmentValue from './types/environment-value.js';
import type FramingFailure from './types/framing-failure.js';
import type LocatedDatum from './types/located-datum.js';
import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step on an expression in a frame: a literal, a quotation, a name, a
 * `lambda` or a `delay` gives its value at once, and a procedure `define` its
 * closure, its `define` waiting; a `let` with no bindings makes its frame; a
 * combination or any other special form pushes the work it waits on and goes
 * on with its first sub-expression. It never applies.
 *
 * @remarks
 * `expression` is a part of a form [`check-form.ts`](./check-form.ts) passed,
 * in the frame `frameId` names; `state` is the state the step is taken from,
 * its `control` evaluating that expression in that frame. Paths: the item at
 * index `k`, counting from 0, of a list at `p` is at `p` followed by `.1` `k`
 * times and then `.0`; below, "item `k`" is that item, as a located datum
 * with that path.
 *
 * **The state after.** Every outcome's `state` is a new frozen state but for
 * `error`'s, which is `state` itself. The new state keeps `state`'s
 * `program`, `formIndex`, `frames`, `promises` and `heap` — the same objects —
 * and its `nextProcedureId` unless a closure was made; its `control` and
 * `stack` are as each rule gives. **Going on with** an expression `e` in a
 * frame `f` is `control` `{ kind: 'evaluate', expression: e, frameId: f }`;
 * **handing on** a value `v` is `control` `{ kind: 'continue', value: v }`.
 * **Pushing** a continuation makes a new stack node, its `head` the
 * continuation and its `tail` `state.stack`; a rule that pushes nothing keeps
 * `state.stack`, the same object. Every continuation pushed names `frameId`
 * as its `frameId` — but the `sequence` a `let` with no bindings pushes for its
 * body, which names the new frame — and the combination's, the `cond`'s, the `let`'s and the
 * `define`'s or `set!`'s `origin` is the form's own path.
 *
 * **Going on with a body** — a sequence of expressions `e…`, at least one, in
 * a frame `f`: one expression is gone on with in `f`, nothing pushed; two or
 * more push `{ kind: 'sequence', frameId: f, remaining }`, `remaining` the
 * expressions after the first, and go on with the first in `f`. A `begin`, an
 * `else` clause, a `let` with no bindings and a call (`apply-procedure.ts`)
 * each go on with their body so, its last expression in the place the form
 * stood — so a call there is in tail position.
 *
 * The rules, by the datum:
 *
 * - **An `integer`, `decimal`, `string` or `boolean` atom** — a `move`, handing
 *   on the value
 *   [`../evaluating/quote-datum.ts`](../evaluating/quote-datum.ts) gives it.
 * - **A `symbol` atom** — the name, looked up in `frameId`
 *   ([`look-up.ts`](./look-up.ts)). Found: a `lookup` moment — `name`, `value`
 *   (the found value itself), `frameId` (the frame it was looked up in),
 *   `foundIn` (look-up's `frameId`: the binding frame, `null` for a
 *   primitive), `hops`, `origin` the name's path — handing on the value.
 *   Not found: an `unbound-name` failure, `Unbound variable: <name>`, its
 *   `origin` the name's path; for `apply` or `force` the message goes on ` (the
 *   machine knows <name> only as an operator)` — as the substitution
 *   machine's ([`../substituting/rewrite-redex.ts`](../substituting/rewrite-redex.ts)).
 * - **`(quote d)`** — a `move`, handing on the value quote-datum gives `d`, its
 *   pairs allocated on `state.heap`.
 * - **`(lambda (parameter…) body…)`** — a `procedure` moment: a closure made
 *   ([`make-closure.ts`](./make-closure.ts)) with id `state.nextProcedureId`,
 *   the parameters' names in order, the body's items, `frameId`, and the
 *   lambda's path as its `origin`; its name is the `define`'s when the work on
 *   top of `state.stack` is a `define` whose `origin` followed by `.1.1.0` is
 *   the lambda's path — the lambda is that definition's value expression,
 *   item 2 of the `define` — and `null` otherwise. The moment carries the
 *   closure, its `origin` the lambda's path; the closure is handed on and
 *   `nextProcedureId` is one more.
 * - **`(define (name parameter…) body…)`** — a `procedure` moment: a closure
 *   made as a `lambda`'s, named `name`, its parameters the header's items after
 *   the name, its `origin` and the moment's the `define`'s path. Pushes `{
 *   kind: 'define', frameId, name, origin }` and hands the closure on;
 *   `nextProcedureId` is one more.
 * - **`(define name e)`** — a `move`: pushes `{ kind: 'define', frameId, name,
 *   origin }` and goes on with `e` in `frameId`.
 * - **`(set! name e)`** — a `move`: pushes `{ kind: 'assign', frameId, name,
 *   origin }` and goes on with `e`.
 * - **`(if p c)`, `(if p c a)`** — a `move`: pushes `{ kind: 'if', frameId,
 *   consequent: c, alternative: a }`, `alternative` `null` with no `a`, and goes
 *   on with `p`.
 * - **`(cond clause…)`** — with no clause, a `move` handing on the unspecified
 *   value. A first clause headed by `else`: a `move`, going on with its body,
 *   the clause's items after `else`, in `frameId`. Any other first clause
 *   `(test e…)`: a `move` that pushes `{ kind: 'cond', frameId, body, remaining,
 *   origin }`, `body` the `e…` (none for a clause of a test alone) and
 *   `remaining` the clauses after it, and goes on with `test`.
 * - **`(and e…)`, `(or e…)`** — with no operand, a `move` handing on `#t` for
 *   `and`, `#f` for `or`; with one, a `move` going on with it, nothing pushed;
 *   with more, a `move` that pushes `{ kind: 'and' | 'or', frameId, remaining }`,
 *   `remaining` the operands after the first, and goes on with the first.
 * - **`(begin e…)`** — a `move`, going on with its body, the `e…`, in
 *   `frameId`.
 * - **`(let () body…)`** — a `let` moment: a new frame
 *   ([`extend-environment.ts`](./extend-environment.ts)), its parent `frameId`,
 *   no names; the moment carries its id as `frameId`, `parent` `frameId`,
 *   `names` and `values` empty, `origin` the `let`'s path; then goes on with
 *   the body in the new frame.
 * - **`(let ((name e)…) body…)`**, one binding or more — a `move` that pushes
 *   `{ kind: 'let', frameId, names, evaluated: [], remaining, body, origin }`,
 *   `names` every binding's name in order, `remaining` the binding expressions
 *   after the first, `body` the body's items, and goes on with the first
 *   binding's expression.
 * - **`(delay e)`** — a `delay` moment: a new promise, its cell `{ forced:
 *   false, expression: e, frameId }` appended to `state.promises` at id the
 *   store's length before, and one new reference `{ type: 'promise', id }`;
 *   the moment carries the reference, `frameId`, `pair` `null` and `origin` the
 *   `delay`'s path, and hands the reference on.
 * - **`(cons-stream a b)`** — a `move` that pushes `{ kind: 'cons-stream',
 *   frameId, cdr: b }` and goes on with `a`.
 * - **A combination** `(operator operand…)`. When the operator is the symbol
 *   `apply` or `force` and no frame up the chain binds it — look-up does not
 *   find it — its rule is that name and the operator is not evaluated: with no
 *   operand it is an `arity` failure at the combination's path, `apply: given 0
 *   arguments but needs at least 2` or `force: given 0 arguments but needs 1`
 *   — the messages [`apply-procedure.ts`](./apply-procedure.ts) gives, there
 *   being no sub-expression to go on with; with operands, a `move` that pushes
 *   `{ kind: 'operands', frameId, rule, evaluated: [], remaining, origin }`,
 *   `remaining` the operands after the first, and goes on with the first
 *   operand. Any other operator — a name bound or a primitive, `apply` or
 *   `force` a program binds included, or a form: rule `'call'`, a `move` that
 *   pushes `{ kind: 'operands', frameId, rule: 'call', evaluated: [], remaining,
 *   origin }`, `remaining` the operands, and goes on with the operator.
 *
 * Every keyword is matched on the symbol's text as the reader wrote it, case
 * and all; a list is a special form when its head is one of check-form's
 * reserved keywords, and a combination otherwise.
 *
 * **What it writes.** Only `state.promises`, by `delay`'s one append;
 * `state.frames`, by a `let` with no bindings's one append; and `state.heap`,
 * by a quotation's allocation. No cell already in a store is replaced, and no
 * other rule writes a store; `error` writes nothing.
 *
 * **Frozen.** The outcome, its state, the control, every stack node and
 * continuation pushed and its arrays, the promise cell and its reference, and
 * every value a rule builds; a datum, located datum or value it was handed is
 * shared as it is, so the outcome is deep-frozen when they are
 * ([`README.md`](./README.md) § Stated limits).
 *
 * **Defects.** An expression check-form refuses is never handed to it. Of
 * those, the empty list, a list that does not end in `()`, a list headed by
 * `else`, a reserved keyword standing as a name, and a special form missing
 * an item its rule reads are a defect of the machine, its caller, and throw a
 * `RangeError`, writing nothing ([`DOCS.md`](./DOCS.md) § Structural
 * constraints); a `frameId` that names no frame throws where a rule reads the
 * frames — a name, an `apply` or `force` operator, a `let` with no bindings —
 * as look-up and extend-environment throw. No
 * other shape check-form refuses is checked again — a list headed by an
 * unsupported keyword, say, is a combination here.
 *
 * The step reads a form's items along its cdrs with a loop: a combination of
 * ten thousand operands, or a body of ten thousand expressions, is stepped
 * without growing the JavaScript stack.
 */
export default function evalExpression(
	state: MachineState,
	expression: LocatedDatum,
	frameId: number,
): StepOutcome {
	const { datum, path } = expression;
	if (isAtom(datum)) {
		return datum.k === 'symbol'
			? evalName(state, datum.l, path, frameId)
			: handOn(state, quoteDatum(datum, state.heap));
	}
	const items = listItems(expression);
	if (items.length === 0) {
		throw new RangeError('eval-expression: the empty list is no expression');
	}
	const head = items[0].datum;
	const keyword = symbolText(head);
	if (keyword === 'else') {
		throw new RangeError('eval-expression: a list headed by else');
	}
	const rule = keyword === null ? undefined : FORM_RULES.get(keyword);
	return rule === undefined
		? evalCombination(state, items, path, frameId)
		: rule(state, items, path, frameId);
}

type Rule = (
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
) => StepOutcome;

type Body = readonly [LocatedDatum, ...LocatedDatum[]];

// A table over a `switch`: lint bans `switch`, and a form's rule is its keyword's.
const FORM_RULES: ReadonlyMap<string, Rule> = new Map<string, Rule>([
	['quote', evalQuote],
	['lambda', evalLambda],
	['define', evalDefine],
	['set!', evalSet],
	['if', evalIf],
	['cond', evalCond],
	['and', evalAndOr],
	['or', evalAndOr],
	['begin', evalBegin],
	['let', evalLet],
	['delay', evalDelay],
	['cons-stream', evalConsStream],
]);

/** check-form's reserved keywords, restated: the twelve forms above and `else`. */
const RESERVED: ReadonlySet<string> = new Set([
	...Array.from(FORM_RULES.keys()),
	'else',
]);

const UNSPECIFIED = Object.freeze({ type: 'unspecified' } as const);

// WHY: a defect of the machine, its caller, is a RangeError naming the shape.
function malformed(what: string): RangeError {
	return new RangeError(`eval-expression: ${what}`);
}

/** The items of a list along its cdrs, with a loop; each a frozen located datum. */
function listItems(list: LocatedDatum): readonly LocatedDatum[] {
	const items: LocatedDatum[] = [];
	let cursor = list.datum;
	let cursorPath = list.path;
	while (isPair(cursor)) {
		// eslint-disable-next-line functional/immutable-data -- the walk's own array, local to the call
		items.push(Object.freeze({ datum: cursor[0], path: `${cursorPath}.0` }));
		cursor = cursor[1];
		cursorPath = `${cursorPath}.1`;
	}
	if (cursor !== null) {
		throw malformed('a list that does not end in ()');
	}
	return items;
}

/** The item at index `k`, or a defect when the form has none. */
function itemAt(items: readonly LocatedDatum[], k: number): LocatedDatum {
	if (k >= items.length) {
		throw malformed(`a special form missing its item ${k}`);
	}
	return items[k];
}

/** The items from index `from` on, frozen; at least one, or a defect. */
function bodyFrom(items: readonly LocatedDatum[], from: number): Body {
	const [first, ...rest] = items.slice(from);
	if (first === undefined) {
		throw malformed('a special form with no body');
	}
	return Object.freeze<Body>([first, ...rest]);
}

/** A symbol's text as the reader wrote it; `null` for any other datum, a string atom that spells a keyword included. */
function symbolText(datum: Datum): string | null {
	return isAtom(datum) && datum.k === 'symbol' ? datum.l : null;
}

/** The text of a symbol a name slot holds, or a defect. */
function nameOf(located: LocatedDatum): string {
	const text = symbolText(located.datum);
	if (text === null || RESERVED.has(text)) {
		throw malformed('a name slot that holds no name');
	}
	return text;
}

function frozen<T>(items: readonly T[]): readonly T[] {
	return Object.freeze([...items]);
}

function evaluating(expression: LocatedDatum, frameId: number): Control {
	return Object.freeze<Control>({ kind: 'evaluate', expression, frameId });
}

function stateAfter(
	state: MachineState,
	control: Control,
	stack: ContinuationStack,
	nextProcedureId: number = state.nextProcedureId,
): MachineState {
	return Object.freeze({ ...state, control, stack, nextProcedureId });
}

function pushed(state: MachineState, head: Continuation): ContinuationStack {
	return Object.freeze({ head: Object.freeze(head), tail: state.stack });
}

function move(
	state: MachineState,
	control: Control,
	stack: ContinuationStack = state.stack,
): StepOutcome {
	return Object.freeze<StepOutcome>({
		kind: 'move',
		state: stateAfter(state, control, stack),
	});
}

function handOn(state: MachineState, value: EnvironmentValue): StepOutcome {
	return move(state, Object.freeze<Control>({ kind: 'continue', value }));
}

function failed(
	state: MachineState,
	kind: FramingFailure['kind'],
	message: string,
	origin: DatumPath,
): StepOutcome {
	return Object.freeze<StepOutcome>({
		kind: 'error',
		failure: Object.freeze({ kind, message, origin }),
		state,
	});
}

/** Go on with a body in a frame: one expression alone, or the first with the rest pushed. */
function goOnWithBody(
	state: MachineState,
	body: Body,
	frameId: number,
): StepOutcome {
	if (body.length === 1) {
		return move(state, evaluating(body[0], frameId));
	}
	return move(
		state,
		evaluating(body[0], frameId),
		pushed(state, {
			kind: 'sequence',
			frameId,
			remaining: bodyFrom(body, 1),
		}),
	);
}

function evalName(
	state: MachineState,
	name: string,
	path: DatumPath,
	frameId: number,
): StepOutcome {
	if (RESERVED.has(name)) {
		throw malformed('a reserved keyword standing as a name');
	}
	const found = lookUp(name, frameId, state.frames);
	if (!found.found) {
		const operatorOnly =
			name === 'apply' || name === 'force'
				? ` (the machine knows ${name} only as an operator)`
				: '';
		return failed(
			state,
			'unbound-name',
			`Unbound variable: ${name}${operatorOnly}`,
			path,
		);
	}
	return Object.freeze<StepOutcome>({
		kind: 'lookup',
		name,
		value: found.value,
		frameId,
		foundIn: found.frameId,
		hops: found.hops,
		origin: path,
		state: stateAfter(
			state,
			Object.freeze<Control>({ kind: 'continue', value: found.value }),
			state.stack,
		),
	});
}

function evalQuote(
	state: MachineState,
	items: readonly LocatedDatum[],
): StepOutcome {
	return handOn(state, quoteDatum(itemAt(items, 1).datum, state.heap));
}

/** The name a lambda takes: the `define` on top of the stack, when the lambda is its value expression. */
function definedName(state: MachineState, path: DatumPath): string | null {
	const head = state.stack?.head;
	return head !== undefined &&
		head.kind === 'define' &&
		`${head.origin}.1.1.0` === path
		? head.name
		: null;
}

function closureMoment(
	state: MachineState,
	closure: Closure,
	stack: ContinuationStack,
): StepOutcome {
	return Object.freeze<StepOutcome>({
		kind: 'procedure',
		closure,
		origin: closure.origin,
		state: stateAfter(
			state,
			Object.freeze<Control>({ kind: 'continue', value: closure }),
			stack,
			state.nextProcedureId + 1,
		),
	});
}

function evalLambda(
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
): StepOutcome {
	const parameters = listItems(itemAt(items, 1)).map(nameOf);
	const closure = makeClosure(
		state.nextProcedureId,
		definedName(state, path),
		parameters,
		bodyFrom(items, 2),
		frameId,
		path,
	);
	return closureMoment(state, closure, state.stack);
}

function evalDefine(
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
): StepOutcome {
	const target = itemAt(items, 1);
	if (isPair(target.datum)) {
		const header = listItems(target);
		const name = nameOf(itemAt(header, 0));
		const closure = makeClosure(
			state.nextProcedureId,
			name,
			header.slice(1).map(nameOf),
			bodyFrom(items, 2),
			frameId,
			path,
		);
		return closureMoment(
			state,
			closure,
			pushed(state, { kind: 'define', frameId, name, origin: path }),
		);
	}
	const name = nameOf(target);
	return move(
		state,
		evaluating(itemAt(items, 2), frameId),
		pushed(state, { kind: 'define', frameId, name, origin: path }),
	);
}

function evalSet(
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
): StepOutcome {
	const name = nameOf(itemAt(items, 1));
	return move(
		state,
		evaluating(itemAt(items, 2), frameId),
		pushed(state, { kind: 'assign', frameId, name, origin: path }),
	);
}

function evalIf(
	state: MachineState,
	items: readonly LocatedDatum[],
	_path: DatumPath,
	frameId: number,
): StepOutcome {
	const test = itemAt(items, 1);
	const consequent = itemAt(items, 2);
	return move(
		state,
		evaluating(test, frameId),
		pushed(state, {
			kind: 'if',
			frameId,
			consequent,
			alternative: items.length > 3 ? items[3] : null,
		}),
	);
}

function evalCond(
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
): StepOutcome {
	if (items.length === 1) return handOn(state, UNSPECIFIED);
	const clause = listItems(itemAt(items, 1));
	const test = itemAt(clause, 0);
	if (symbolText(test.datum) === 'else') {
		return goOnWithBody(state, bodyFrom(clause, 1), frameId);
	}
	return move(
		state,
		evaluating(test, frameId),
		pushed(state, {
			kind: 'cond',
			frameId,
			body: frozen(clause.slice(1)),
			remaining: frozen(items.slice(2)),
			origin: path,
		}),
	);
}

function evalAndOr(
	state: MachineState,
	items: readonly LocatedDatum[],
	_path: DatumPath,
	frameId: number,
): StepOutcome {
	const kind = symbolText(items[0].datum) === 'and' ? 'and' : 'or';
	if (items.length === 1) {
		return handOn(
			state,
			Object.freeze({ type: 'boolean', value: kind === 'and' } as const),
		);
	}
	if (items.length === 2) {
		return move(state, evaluating(items[1], frameId));
	}
	return move(
		state,
		evaluating(items[1], frameId),
		pushed(state, { kind, frameId, remaining: frozen(items.slice(2)) }),
	);
}

function evalBegin(
	state: MachineState,
	items: readonly LocatedDatum[],
	_path: DatumPath,
	frameId: number,
): StepOutcome {
	return goOnWithBody(state, bodyFrom(items, 1), frameId);
}

function evalLet(
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
): StepOutcome {
	const bindings = listItems(itemAt(items, 1)).map(listItems);
	const body = bodyFrom(items, 2);
	if (bindings.length === 0) {
		const newFrameId = extendEnvironment(state.frames, frameId, [], []);
		const entered = goOnWithBody(state, body, newFrameId);
		return Object.freeze<StepOutcome>({
			kind: 'let',
			frameId: newFrameId,
			parent: frameId,
			names: Object.freeze([]),
			values: Object.freeze([]),
			origin: path,
			state: entered.state,
		});
	}
	const expressions = bindings.map(bindingExpression);
	return move(
		state,
		evaluating(expressions[0], frameId),
		pushed(state, {
			kind: 'let',
			frameId,
			names: frozen(bindings.map(bindingName)),
			evaluated: frozen([]),
			remaining: frozen(expressions.slice(1)),
			body,
			origin: path,
		}),
	);
}

function bindingName(binding: readonly LocatedDatum[]): string {
	return nameOf(itemAt(binding, 0));
}

function bindingExpression(binding: readonly LocatedDatum[]): LocatedDatum {
	return itemAt(binding, 1);
}

function evalDelay(
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
): StepOutcome {
	const delayed = itemAt(items, 1);
	const id = state.promises.length;
	const promise = Object.freeze({ type: 'promise', id } as const);
	// eslint-disable-next-line functional/immutable-data -- the promise store is the run's own: a promise is appended
	state.promises.push(
		Object.freeze({ forced: false, expression: delayed, frameId } as const),
	);
	return Object.freeze<StepOutcome>({
		kind: 'delay',
		promise,
		frameId,
		pair: null,
		origin: path,
		state: stateAfter(
			state,
			Object.freeze<Control>({ kind: 'continue', value: promise }),
			state.stack,
		),
	});
}

function evalConsStream(
	state: MachineState,
	items: readonly LocatedDatum[],
	_path: DatumPath,
	frameId: number,
): StepOutcome {
	const car = itemAt(items, 1);
	const cdr = itemAt(items, 2);
	return move(
		state,
		evaluating(car, frameId),
		pushed(state, { kind: 'cons-stream', frameId, cdr }),
	);
}

/** The arity failure `apply` or `force` as an operator gives with no operand. */
const OPERATOR_ARITY = Object.freeze({
	apply: 'apply: given 0 arguments but needs at least 2',
	force: 'force: given 0 arguments but needs 1',
});

function evalCombination(
	state: MachineState,
	items: readonly LocatedDatum[],
	path: DatumPath,
	frameId: number,
): StepOutcome {
	const operator = items[0];
	const operatorName = symbolText(operator.datum);
	const rule =
		(operatorName === 'apply' || operatorName === 'force') &&
		!lookUp(operatorName, frameId, state.frames).found
			? operatorName
			: null;
	if (rule === null) {
		return move(
			state,
			evaluating(operator, frameId),
			pushed(state, {
				kind: 'operands',
				frameId,
				rule: 'call',
				evaluated: frozen([]),
				remaining: frozen(items.slice(1)),
				origin: path,
			}),
		);
	}
	if (items.length === 1) {
		return failed(state, 'arity', OPERATOR_ARITY[rule], path);
	}
	return move(
		state,
		evaluating(items[1], frameId),
		pushed(state, {
			kind: 'operands',
			frameId,
			rule,
			evaluated: frozen([]),
			remaining: frozen(items.slice(2)),
			origin: path,
		}),
	);
}
