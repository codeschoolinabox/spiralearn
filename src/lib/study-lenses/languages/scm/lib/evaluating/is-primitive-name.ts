import type PrimitiveName from './types/primitive-name.js';

/**
 * Whether a name is one the shelf supplies a primitive for.
 *
 * @remarks
 * The name is the learner's: it is checked as an own key of the table, so
 * `toString` and `__proto__` are not primitive names.
 */
export default function isPrimitiveName(_name: string): _name is PrimitiveName {
	throw new Error('not implemented — its slice writes the rules and tests');
}
