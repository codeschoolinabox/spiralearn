import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import type Piece from './types/piece.js';
import type RuleName from './types/rule-name.js';

/**
 * Name the rule a form's head and shape select — `named-let` for a `let` whose
 * second item is a leaf, `define-procedure` for a `define` whose second item
 * is a branch — or `null` when no rule's keyword heads it.
 *
 * @remarks
 * The head is the text of the form's first item when that item is a leaf
 * (`itemsOf`, `leafTextOf`); a leaf form, an empty branch and a branch whose
 * first item is a branch have none and give `null`. By head:
 *
 * - `let` → `named-let` when the form has a second item and it is a leaf,
 *   otherwise `let` (`(let)` and `(let ())` included);
 * - `define` → `define-procedure` when the form has a second item and it is a
 *   branch, otherwise `null` (a variable `define`, `(define)` included, is the
 *   kernel's);
 * - `let*`, `letrec`, `letrec*`, `cond`, `case`, `and`, `or`, `when`, `unless`,
 *   `do` → the rule of the same name;
 * - any other head → `null` — a kernel head, a quasiquote head, an unknown
 *   keyword, an application, and a head spelling an `Object.prototype` member
 *   (`toString`, `__proto__`, `constructor`) alike.
 *
 * It never returns `scan-out`, which no head selects. It reads only the head
 * and, for `let` and `define`, whether the second item is a leaf; the shape is
 * the rule's to check. The match is on the whole text, exact and
 * case-sensitive (`Let` and `LET` are applications).
 *
 * The form is never frozen or mutated.
 *
 * Imports `itemsOf`, `leafTextOf`.
 *
 * No property tests: lookup table — every head the table names has an
 * example row, and every other head gives `null`.
 */
export default function pickRule(form: Piece): RuleName | null {
	const items = itemsOf(form);
	if (items === null) {
		return null;
	}
	const [first, second] = items;
	const head = first === undefined ? null : leafTextOf(first);
	if (head === 'let') {
		return isLeaf(second) ? 'named-let' : 'let';
	}
	if (head === 'define') {
		return second !== undefined && !isLeaf(second) ? 'define-procedure' : null;
	}
	// A headless form stringifies to "null", a key no table row spells.
	return RULE_BY_HEAD[String(head)] ?? null;
}

/**
 * The rules a head alone selects. A null-prototype record, so a head spelling
 * an `Object.prototype` member is a miss.
 */
const RULE_BY_HEAD: Readonly<Record<string, RuleName | undefined>> =
	Object.freeze(
		Object.assign(Object.create(null) as Record<string, RuleName>, {
			'let*': 'let*',
			letrec: 'letrec',
			'letrec*': 'letrec*',
			cond: 'cond',
			case: 'case',
			and: 'and',
			or: 'or',
			when: 'when',
			unless: 'unless',
			do: 'do',
		} satisfies Partial<Record<RuleName, RuleName>>),
	);

function isLeaf(piece: Piece | undefined): boolean {
	return piece !== undefined && leafTextOf(piece) !== null;
}
