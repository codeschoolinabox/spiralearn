import type Piece from './types/piece.js';
import type RuleName from './types/rule-name.js';

/**
 * Name the rule a form's head and shape select — `named-let` for a `let` whose
 * second item is a leaf, `define-procedure` for a `define` whose second item
 * is a branch — or `null` when no rule's keyword heads it.
 */
export default function pickRule(_form: Piece): RuleName | null {
	throw new Error('not implemented');
}
