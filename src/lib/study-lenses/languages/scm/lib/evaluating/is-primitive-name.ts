import type PrimitiveName from './types/primitive-name.js';

/**
 * Whether a name is one the shelf supplies a primitive for.
 *
 * @remarks
 * The name is the learner's: it is checked as an own key of the table, so
 * `toString` and `__proto__` are not primitive names.
 *
 * The rules:
 *
 * - **True** for exactly the 25 members of {@link PrimitiveName}, the families
 *   [`README.md` § The primitives](./README.md#the-primitives) lists. The
 *   table is this file's own, typed `Record<PrimitiveName, …>`, so a name
 *   added to or removed from the union without the table is a compile error,
 *   never a silent disagreement; it imports no other function's table.
 * - **Exact match**: the name as the reader wrote it, case and all — `CAR`,
 *   `car ` and `Car` are not primitive names. MIT Scheme 12.1 folds case under
 *   `--eval`, identifiers included (`(CAR '(1 2))` gives `1` there), so a
 *   program spelling a primitive in capitals runs under MIT and fails here: a
 *   stated limit, which no corpus program reaches.
 * - **False** for everything else: the empty string, `abs` (a program that
 *   uses it defines it), the special-form keywords the substituting machine
 *   reserves ([`../substituting/README.md` § How it runs a program](../substituting/README.md#how-it-runs-a-program)),
 *   `apply`, `force` and `delay` (a machine's, not the shelf's), and every own
 *   key of `Object.prototype`.
 * - Pure: it reads only its argument and the table.
 */
export default function isPrimitiveName(_name: string): _name is PrimitiveName {
	throw new Error('not implemented — its slice writes the rules and tests');
}
