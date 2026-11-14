import type { Atom } from '../reading/types.js';

import type NumberValue from './types/number-value.js';

/**
 * The number an `integer` or `decimal` atom was written as.
 *
 * @remarks
 * The rules, by the atom's kind:
 *
 * - **`integer`** — an exact integer whose value is the lexeme read in base
 *   ten, of any magnitude: a leading `+` or `-` is its sign, and leading zeros
 *   change nothing (`'007'` is 7, `'-0'` is 0).
 * - **`decimal`** — an inexact real: the double nearest the lexeme, as IEEE 754
 *   rounds it. The lexeme keeps its sign, so `'-0.0'` is negative zero. A
 *   lexeme too large for a double is an infinity of its sign (`'1e400'` is
 *   positive infinity), and one too small is a zero of its sign — what MIT
 *   Scheme 12.1 reads them as (`+inf.0`, `0.`).
 * - **any other kind** — a `symbol`, `string` or `boolean` atom is not a
 *   number. The caller asked a question it should not have: a `TypeError`,
 *   naming the kind, is thrown — a defect of the caller, never a learner's
 *   error.
 *
 * The lexeme is trusted to be what the reader's lexer classified it as
 * (`../lib/lexing/scan.ts`'s integer and decimal patterns): no other lexeme is
 * checked.
 *
 * The value returned is frozen; the atom given is read as it is, never frozen
 * by this function.
 */
export default function parseNumber(atom: Atom): NumberValue {
	if (atom.k === 'integer') {
		return Object.freeze({ type: 'exact-integer', value: BigInt(atom.l) });
	}
	if (atom.k === 'decimal') {
		return Object.freeze({ type: 'inexact-real', value: Number(atom.l) });
	}
	throw new TypeError(`parseNumber: a ${atom.k} atom is not a number`);
}
