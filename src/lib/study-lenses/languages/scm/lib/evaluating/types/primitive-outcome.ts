import type PrimitiveFailure from './primitive-failure.js';
import type Value from './value.js';

/** What applying a primitive gives: its value, or why it has none. */
type PrimitiveOutcome<TProcedure = never> =
	| { readonly ok: true; readonly value: Value<TProcedure> }
	| { readonly ok: false; readonly failure: PrimitiveFailure };

export default PrimitiveOutcome;
