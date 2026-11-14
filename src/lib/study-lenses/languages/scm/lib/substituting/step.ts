import type { DatumPath } from '../reading/types.js';

import findRedex from './find-redex.js';
import replaceAt from './replace-at.js';
import rewriteRedex from './rewrite-redex.js';
import toTerm from './to-term.js';
import type FormTerm from './types/form-term.js';
import type LambdaProcedure from './types/lambda-procedure.js';
import type MachineState from './types/machine-state.js';
import type ModelBreakCause from './types/model-break-cause.js';
import type NameTerm from './types/name-term.js';
import type StepOutcome from './types/step-outcome.js';
import type SubstitutionValue from './types/substitution-value.js';
import type TermPath from './types/term-path.js';
import type Term from './types/term.js';
import type ValueTerm from './types/value-term.js';

/**
 * One step of the substitution machine.
 *
 * @remarks
 * `state` is one [`load-program.ts`](./load-program.ts) made or an earlier
 * step returned. A step does exactly one thing — takes up a form, rewrites one
 * redex, binds a name, or settles a form's value — or ends the run. The rules,
 * by the state:
 *
 * **Between forms** (`state.expression` is `null`). Let `i` be
 * `state.formIndex + 1`.
 *
 * - No datum at `i` — `done`.
 * - Otherwise the datum at `i` is taken up as a top-level form: converted by
 *   [`to-term.ts`](./to-term.ts) at the path `$.<i>`. A failure is an `error`
 *   carrying it. Otherwise, by the term:
 *   - **`(define (name parameter…) body…)`** — when `state.globals` already
 *     binds `name` (an own key), a `model-break`, cause `redefinition`, at the
 *     form's origin. Otherwise `define`: `name` bound at once to a new lambda
 *     value — `id` `state.nextProcedureId`, `name` the name, the parameters'
 *     names in order, `rest` `null`, the body's terms as converted, `origin`
 *     the form's — and `nextProcedureId` one more. There is no `form`
 *     outcome for it.
 *   - **`(define name e)`** — when `state.globals` already binds `name`, a
 *     `model-break`, cause `redefinition`, at the form's origin, before `e`
 *     is rewritten. Otherwise `form`: `e`'s term is the current expression and
 *     `defining` is `name`.
 *   - **any other expression** — `form`: its term is the current expression,
 *     `defining` `null`.
 *
 *   A name the shelf supplies as a primitive is not a global: a program may
 *   define its own `car` or `force`, and its own then wins
 *   ([`rewrite-redex.ts`](./rewrite-redex.ts)'s **Names**). In `form` and
 *   `define`, the next state's `formIndex` is `i`; a take-up `error` or
 *   `model-break` carries `state` (below), so its form is found by its
 *   origin, `$.<i>`.
 *
 * **Inside a form** (`state.expression` is a term).
 *
 * - When [`find-redex.ts`](./find-redex.ts) finds no redex, the expression is
 *   a value and the form is settled. With `state.defining` a name, it is
 *   `define`: that name bound to the value. Otherwise it is `value`, carrying
 *   the value. Either way the next state has `expression` and `defining`
 *   `null`.
 * - Otherwise the redex at the path found is rewritten by
 *   [`rewrite-redex.ts`](./rewrite-redex.ts):
 *   - a `rewrite` — `rewrite`: its rule, the path, the redex as `before`, its
 *     replacement as `after`; the next state's `expression` is the expression
 *     with the replacement put at the path
 *     ([`replace-at.ts`](./replace-at.ts)) and its `nextProcedureId` the
 *     rewrite's;
 *   - a `model-break` — `model-break`, its cause, at the redex's origin;
 *   - an `error` — `error`, carrying the failure.
 *
 * **The state an outcome carries.** `form`, `rewrite`, `define` and `value`
 * carry the next state, which differs from `state` only as the rule above
 * says. A binding makes a new globals record — a `null` prototype, the old
 * bindings and the new one, frozen; the old record is not changed. `done`,
 * `model-break` and `error` end the run and carry `state` itself, the same
 * object: nothing further is stepped.
 *
 * A learner's error is an `error` outcome, never a throw: a throw is a defect
 * of the machine (`DOCS.md` § Structural constraints) — such as a state no load
 * and no chain of steps makes — and what a callee throws is not caught.
 *
 * Pure but for the heap: `state` and everything it holds are never changed;
 * the heap is the same array in every state of a run and only appended to,
 * when a quotation or a primitive allocates. What a step builds — the outcome,
 * the rewrite, the next state, a globals record, a lambda and its parameter
 * and body arrays — is frozen as it is built; what it was given is shared,
 * never frozen again, so the outcome is deep-frozen when `state` is, but for
 * the heap array ([`README.md`](./README.md) § Stated limits).
 * The walk to the redex keeps no JavaScript stack: an expression ten thousand
 * forms deep is stepped like one three deep.
 */
export default function step(state: MachineState): StepOutcome {
	if (state.expression === null) return takeUpForm(state);
	return stepInsideForm(state, state.expression);
}

/** Between forms: the next datum is taken up, or the program is done. */
function takeUpForm(state: MachineState): StepOutcome {
	const index = state.formIndex + 1;
	const datum = state.program[index];
	if (datum === undefined) return Object.freeze({ kind: 'done', state });
	const term = toTerm(datum, `$.${String(index)}`);
	if ('message' in term) {
		return Object.freeze({ kind: 'error', state, failure: term });
	}
	if (isDefine(term)) return takeUpDefine(state, term, index);
	return formOutcome(state, term, index, null);
}

// WHY the casts in the helpers below: `to-term.ts` has already checked every
// shape a top-level form can take — a `define` has its name slot, header and
// body — so the items are there and of the kinds cast to.
function isDefine(term: Term): term is FormTerm {
	if (term.kind !== 'form') return false;
	const [head] = term.items;
	return head.kind === 'name' && head.name === 'define';
}

function takeUpDefine(
	state: MachineState,
	term: FormTerm,
	index: number,
): StepOutcome {
	const target = term.items[1] as FormTerm | NameTerm;
	const name =
		target.kind === 'form' ? (target.items[0] as NameTerm).name : target.name;
	if (Object.hasOwn(state.globals, name)) {
		return modelBreak(state, 'redefinition', term.origin);
	}
	if (target.kind === 'form') {
		return defineProcedure(state, term, target, name, index);
	}
	return formOutcome(state, term.items[2], index, name);
}

function defineProcedure(
	state: MachineState,
	term: FormTerm,
	header: FormTerm,
	name: string,
	index: number,
): StepOutcome {
	const procedure = Object.freeze({
		type: 'lambda',
		id: state.nextProcedureId,
		name,
		parameters: Object.freeze(
			header.items.slice(1).map((item) => (item as NameTerm).name),
		),
		rest: null,
		body: Object.freeze(term.items.slice(2) as [Term, ...Term[]]),
		origin: term.origin,
	} satisfies LambdaProcedure);
	const next = Object.freeze({
		...state,
		formIndex: index,
		expression: null,
		globals: bind(state.globals, name, procedure),
		nextProcedureId: state.nextProcedureId + 1,
	});
	return Object.freeze({ kind: 'define', state: next, name, value: procedure });
}

function formOutcome(
	state: MachineState,
	expression: Term,
	index: number,
	defining: string | null,
): StepOutcome {
	const next = Object.freeze({
		...state,
		formIndex: index,
		expression,
		defining,
	});
	return Object.freeze({ kind: 'form', state: next, expression });
}

/** A new frozen globals record, a `null` prototype: the old bindings and one more. */
function bind(
	globals: MachineState['globals'],
	name: string,
	value: SubstitutionValue,
): MachineState['globals'] {
	// WHY the cast: `Object.create(null)` is typed `any`; the record is filled
	// from the old one before anything else holds it.
	return Object.freeze(
		Object.assign(
			Object.create(null) as Record<string, SubstitutionValue>,
			globals,
			{
				[name]: value,
			},
		),
	);
}

/** Inside a form: one rewrite, or the form settled. */
function stepInsideForm(state: MachineState, expression: Term): StepOutcome {
	const path = findRedex(expression);
	// WHY the cast: the search names no redex only in a value.
	if (path === null) return settle(state, expression as ValueTerm);
	const before = termAt(expression, path);
	const outcome = rewriteRedex(before, state);
	if (outcome.kind === 'model-break') {
		return modelBreak(state, outcome.cause, before.origin);
	}
	if (outcome.kind === 'error') {
		return Object.freeze({ kind: 'error', state, failure: outcome.failure });
	}
	const { rule, after, nextProcedureId } = outcome;
	const next = Object.freeze({
		...state,
		expression: replaceAt(expression, path, after),
		nextProcedureId,
	});
	return Object.freeze({
		kind: 'rewrite',
		state: next,
		rewrite: Object.freeze({ rule, path, before, after }),
	});
}

/** The form's expression is a value: bound, for a definition, or its value. */
function settle(state: MachineState, expression: ValueTerm): StepOutcome {
	const { value } = expression;
	const { defining, globals } = state;
	if (defining === null) {
		const next = Object.freeze({ ...state, expression: null });
		return Object.freeze({ kind: 'value', state: next, value });
	}
	const next = Object.freeze({
		...state,
		expression: null,
		defining: null,
		globals: bind(globals, defining, value),
	});
	return Object.freeze({ kind: 'define', state: next, name: defining, value });
}

/** The sub-term at `path`, found by a walk with no recursion. */
function termAt(expression: Term, path: TermPath): Term {
	let term = expression;
	for (const index of path) {
		// WHY the cast: the path came from `findRedex` on this expression.
		term = (term as FormTerm).items[index];
	}
	return term;
}

function modelBreak(
	state: MachineState,
	cause: ModelBreakCause,
	origin: DatumPath | null,
): StepOutcome {
	return Object.freeze({ kind: 'model-break', state, cause, origin });
}
