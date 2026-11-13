import type SubstitutionValue from './types/substitution-value.js';
import type Term from './types/term.js';

/**
 * A body with each free occurrence of a bound name replaced by its value.
 *
 * @remarks
 * `bindings` is a null-prototype record, keyed by the learner's own parameter
 * names, and is read with own-key checks only, so a name such as `toString` or
 * `__proto__` is bound exactly when the program binds it.
 */
export default function substitute(
	_body: readonly Term[],
	_bindings: Readonly<Record<string, SubstitutionValue>>,
): readonly Term[] {
	throw new Error('not implemented — its slice writes the rules and tests');
}
