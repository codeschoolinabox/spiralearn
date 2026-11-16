import isAtom from '../reading/is-atom.js';
import isPair from '../reading/is-pair.js';
import type { Atom, Datum, Pair } from '../reading/types.js';

import checkForm from './check-form.js';
import continueWith from './continue-with.js';
import evalExpression from './eval-expression.js';
import type ContinuationStack from './types/continuation-stack.js';
import type Control from './types/control.js';
import type LocatedDatum from './types/located-datum.js';
import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step of the environment machine: the next top-level form taken up, an
 * expression evaluated, or a value handed on. A top-level procedure `define`
 * is handed to `eval-expression`, which makes its closure.
 *
 * @remarks
 * The rules, by `state.control`:
 *
 * - **`evaluate`** — the step is
 *   [`eval-expression.ts`](./eval-expression.ts)'s on `state`, the control's
 *   `expression` and `frameId`: its outcome, as it gives it.
 * - **`continue`** — the step is [`continue-with.ts`](./continue-with.ts)'s on
 *   `state` and the control's `value`: its outcome, as it gives it.
 * - **`null`** — between forms: the next form is taken up. Its index `k` is
 *   `state.formIndex` plus one; with no form at `k` in `state.program`, the
 *   outcome is `done`, its state `state` itself. Otherwise the form is the
 *   located datum `{ datum: state.program[k], path: '$.<k>' }`, and its shape
 *   is checked ([`check-form.ts`](./check-form.ts)): a failure is an `error`
 *   carrying it, its state `state` itself. A form well shaped is taken up in
 *   the global frame, 0, as its shape gives:
 *   - **`(define (name parameter…) body…)`** — a procedure definition: a `move`
 *     that pushes `{ kind: 'top', formIndex: k, definition: true }` and goes on
 *     with the whole form in frame 0; eval-expression makes its closure and
 *     pushes its `define`. It has no `form` moment (the evaluator's
 *     [`notional-machine.md`](../../evaluators/environment/notional-machine.md)
 *     § `form`).
 *   - **`(define name e)`** — a `form` moment, `formIndex` `k`, `expression`
 *     `e` (the form's item 2, at `$.<k>.1.1.0`), `origin` `$.<k>`; it pushes
 *     `{ kind: 'top', formIndex: k, definition: true }`, then on it `{ kind:
 *     'define', frameId: 0, name, origin: '$.<k>' }`, and goes on with `e` in
 *     frame 0 — so a `lambda` that is `e` is named by the definition
 *     (eval-expression's naming rule reads that `define`).
 *   - **any other form** — a `form` moment, `formIndex` `k`, `expression` the
 *     form, `origin` `$.<k>`; it pushes `{ kind: 'top', formIndex: k,
 *     definition: false }` and goes on with the form in frame 0.
 *
 *   A form is a definition when it is a list headed by the symbol `define`,
 *   matched exactly as written; its second item a pair makes it a procedure
 *   definition. Taking a form up writes no store.
 *
 * **The state after a take-up** is a new frozen state keeping `state`'s
 * `program`, `frames`, `promises`, `heap` and `nextProcedureId` — the same
 * objects — its `formIndex` `k`, its `control` and `stack` as the rule gives;
 * every stack node, continuation, control and located datum it builds is
 * frozen, and the outcome too. The `done` and `error` outcomes it builds are
 * frozen too; their state is `state` itself.
 *
 * **Defects.** A `null` control with work on the stack — the machine leaves
 * the stack empty between forms — and a control of any other kind are a
 * defect of the machine, its caller, and throw, writing nothing
 * ([`DOCS.md`](./DOCS.md) § Structural constraints).
 */
export default function step(state: MachineState): StepOutcome {
	const { control } = state;
	if (control === null) {
		if (state.stack !== null) {
			throw new Error('step: a null control with work on the stack');
		}
		return takeUp(state);
	}
	if (control.kind === 'evaluate') {
		return evalExpression(state, control.expression, control.frameId);
	}
	if (control.kind === 'continue') {
		return continueWith(state, control.value);
	}
	const unexpected: { readonly kind: unknown } = control satisfies never;
	throw new Error(`step: no such control kind '${String(unexpected.kind)}'`);
}

/** The symbol's name when `datum` is a symbol, else `null`. */
function symbolName(datum: Datum): string | null {
	return isAtom(datum) && datum.k === 'symbol' ? datum.l : null;
}

/** The form after `state.formIndex`, taken up in frame 0 — or done, or refused. */
function takeUp(state: MachineState): StepOutcome {
	const k = state.formIndex + 1;
	if (k >= state.program.length) {
		return Object.freeze<StepOutcome>({ kind: 'done', state });
	}
	const origin = `$.${k}`;
	const form: LocatedDatum = Object.freeze({
		datum: state.program[k],
		path: origin,
	});
	const failure = checkForm(form);
	if (failure !== null) {
		return Object.freeze<StepOutcome>({ kind: 'error', failure, state });
	}
	const { datum } = form;
	if (isPair(datum) && symbolName(datum[0]) === 'define' && isPair(datum[1])) {
		const second = datum[1][0];
		if (isPair(second)) {
			return Object.freeze<StepOutcome>({
				kind: 'move',
				state: goOn(state, k, push(null, k, true), form),
			});
		}
		// WHY the cast: checkForm passed the form, so `(define name e)` has its e.
		const afterName = datum[1][1] as Pair;
		const expression: LocatedDatum = Object.freeze({
			datum: afterName[0],
			path: `${origin}.1.1.0`,
		});
		const define = Object.freeze({
			kind: 'define' as const,
			frameId: 0,
			// WHY the cast: checkForm passed the form, so the name is a symbol.
			name: (second as Atom).l,
			origin,
		});
		const stack: ContinuationStack = Object.freeze({
			head: define,
			tail: push(null, k, true),
		});
		return formMoment(goOn(state, k, stack, expression), k, expression, origin);
	}
	return formMoment(
		goOn(state, k, push(null, k, false), form),
		k,
		form,
		origin,
	);
}

function formMoment(
	next: MachineState,
	formIndex: number,
	expression: LocatedDatum,
	origin: string,
): StepOutcome {
	return Object.freeze<StepOutcome>({
		kind: 'form',
		formIndex,
		expression,
		origin,
		state: next,
	});
}

/** A stack of `top` node over `tail`. */
function push(
	tail: ContinuationStack,
	formIndex: number,
	definition: boolean,
): ContinuationStack {
	return Object.freeze({
		head: Object.freeze({ kind: 'top' as const, formIndex, definition }),
		tail,
	});
}

/** A new frozen state at form `k`, going on with `expression` in frame 0. */
function goOn(
	state: MachineState,
	k: number,
	stack: ContinuationStack,
	expression: LocatedDatum,
): MachineState {
	const control: Control = Object.freeze({
		kind: 'evaluate' as const,
		expression,
		frameId: 0,
	});
	return Object.freeze({ ...state, formIndex: k, control, stack });
}
