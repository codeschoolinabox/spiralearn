import type EnvironmentValue from './types/environment-value.js';
import type PromiseStore from './types/promise-store.js';

/**
 * Remember a forced promise's value, by putting a forced cell at its id.
 */
export default function storeForced(
	_promises: PromiseStore,
	_promiseId: number,
	_value: EnvironmentValue,
): void {
	throw new Error('not implemented — its slice writes the rules and tests');
}
