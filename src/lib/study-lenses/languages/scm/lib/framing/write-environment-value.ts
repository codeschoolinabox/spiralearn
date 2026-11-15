import type Heap from '../evaluating/types/heap.js';

import type Closure from './types/closure.js';
import type EnvironmentValue from './types/environment-value.js';
import type PromiseReference from './types/promise-reference.js';
import type PromiseStore from './types/promise-store.js';

/**
 * A value as MIT Scheme's `write` prints it, through the shelf's printer, with
 * this machine's closures and promises described as MIT describes them. A
 * forced promise is written with its value, as MIT writes it, without
 * recursing on the length of a chain of forced promises. A value that reaches
 * itself — through `set-car!`, `set-cdr!` or a promise's remembered value — is
 * written with datum labels, as MIT 12.1 writes `#0=(1 2 . #0#)`, and the
 * write always ends.
 */
export default function writeEnvironmentValue(
	_value: EnvironmentValue,
	_heap: Heap<Closure | PromiseReference>,
	_promises: PromiseStore,
): string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
