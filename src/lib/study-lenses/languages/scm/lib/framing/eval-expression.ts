import type LocatedDatum from './types/located-datum.js';
import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step on an expression in a frame: a literal, a quotation, a name, a
 * `lambda` or a `delay` gives its value at once, and a procedure `define` its
 * closure, its `define` waiting; a `let` with no bindings makes its frame; a
 * combination or any other special form pushes the work it waits on and goes
 * on with its first sub-expression. It never applies.
 */
export default function evalExpression(
	_state: MachineState,
	_expression: LocatedDatum,
	_frameId: number,
): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
