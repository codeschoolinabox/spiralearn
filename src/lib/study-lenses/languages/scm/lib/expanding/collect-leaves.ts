import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Gather every leaf text in some pieces, once each, as the names a fresh name
 * must avoid.
 *
 * @remarks
 * Every leaf at any depth counts: each string anywhere inside a **copied**
 * piece's `sexp`, the `text` of each **minted** leaf, and, recursively, every
 * leaf under a **built** piece's `items`. Each text is a key mapped to `true`,
 * verbatim — `.`, `'`, `"\"s\""`, `λ` and a text that spells an
 * `Object.prototype` member such as `toString` alike — on a record with a null
 * prototype, frozen. No pieces, or pieces holding no leaf, give an empty
 * record. It reads pieces by their kind directly and imports no sibling.
 *
 * Properties: for any skimmed form held as a copied piece, every leaf string
 * of the form is an own key of the result, and every own key is a leaf string
 * of the form.
 */
export default function collectLeaves(_pieces: readonly Piece[]): AvoidNames {
	throw new Error('not implemented');
}
