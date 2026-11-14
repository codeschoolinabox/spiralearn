import isAtom from '../reading/is-atom.js';
import isPair from '../reading/is-pair.js';
import type { Datum, DatumSequence } from '../reading/types.js';

/**
 * The first special form the program uses that the substitution machine has no
 * rule for and that is not a model break, or `null` when there is none.
 *
 * @remarks
 * The rules:
 *
 * - **The keywords**, a closed list: `let*`, `letrec`, `letrec*`, `case`,
 *   `do`, `when`, `unless`, `quasiquote`, `unquote`, `unquote-splicing`,
 *   `define-syntax`, `let-syntax`, `letrec-syntax`, `delay-force`,
 *   `parameterize`, `guard`, `case-lambda`, `define-record-type`,
 *   `let-values`, `let*-values`, `define-values`, `cond-expand` — and a
 *   **named `let`**, a list headed by the symbol `let` whose second element is
 *   a symbol. Each is matched on the symbol's text exactly as the reader wrote
 *   it, case and all.
 * - **A list** is a datum of the program's sequence, or an element of a list —
 *   never a list's tail: `(f when)` is the pair `[f, [when, ()]]`, and its tail
 *   `(when)` is not a list here.
 * - **A use** is a list headed by one of the keywords — its first element the
 *   keyword's symbol — wherever it sits outside a quotation: a parameter list,
 *   a `define` header, a binding list and a `cond` clause count too, even where
 *   the program binds that name. Stated limit: these keywords are ordinary names
 *   elsewhere ([`to-term.ts`](./to-term.ts) § Keywords), so the evaluator
 *   declines some programs the machine could run, such as `(let ((do 1)) do)`.
 *   A keyword that is not a list's head — `(f when)` — is a name, not a use.
 * - **A quotation is data**: the elements after the head of a list headed by
 *   `quote` (and so inside `'d`, which the reader reads as `(quote d)`) are not
 *   searched. A `quote` that is not a list's head hides nothing:
 *   `(f quote (when 1))` uses `when`.
 * - **The first** is the first in document order: datums in sequence order,
 *   each searched before its sub-datums, a list's elements left to right.
 * - **The answer** is the keyword's text as written, or `named let`; `null`
 *   for a program with none, the empty program included.
 * - The model-break forms (`set!`, `delay`, `cons-stream`, a body's `define`)
 *   are not in the list: the machine runs a program up to them.
 * - Pure, and the walk keeps its own stack: a datum ten thousand lists deep is
 *   searched like one three deep.
 */
export default function findUnsupportedForm(
	program: DatumSequence,
): string | null {
	for (const form of program) {
		const used = searchForm(form);
		if (used !== null) {
			return used;
		}
	}
	return null;
}

const KEYWORDS: ReadonlySet<string> = new Set([
	'let*',
	'letrec',
	'letrec*',
	'case',
	'do',
	'when',
	'unless',
	'quasiquote',
	'unquote',
	'unquote-splicing',
	'define-syntax',
	'let-syntax',
	'letrec-syntax',
	'delay-force',
	'parameterize',
	'guard',
	'case-lambda',
	'define-record-type',
	'let-values',
	'let*-values',
	'define-values',
	'cond-expand',
]);

type Frame = {
	readonly datum: Datum;
	readonly isElement: boolean;
	readonly next: Frame | null;
};

// WHY a linked stack: a datum may be ten thousand lists deep, past recursion,
// and a frame is a new value, so nothing is mutated.
function searchForm(root: Datum): string | null {
	let stack: Frame | null = { datum: root, isElement: true, next: null };
	while (stack !== null) {
		const frame: Frame = stack;
		const { datum, isElement, next } = frame;
		if (!isPair(datum)) {
			stack = next;
		} else if (isElement && symbolOf(datum[0]) === 'quote') {
			stack = next;
		} else {
			const used = isElement ? useOf(datum) : null;
			if (used !== null) {
				return used;
			}
			// WHY the cars, then the cdr as a spine: a list's tail is not a list,
			// so `(f when)` hides none.
			stack = {
				datum: datum[0],
				isElement: true,
				next: { datum: datum[1], isElement: false, next },
			};
		}
	}
	return null;
}

function symbolOf(datum: Datum): string | null {
	return isAtom(datum) && datum.k === 'symbol' ? datum.l : null;
}

function useOf(list: readonly [Datum, Datum]): string | null {
	const head = symbolOf(list[0]);
	if (head === null) {
		return null;
	}
	if (KEYWORDS.has(head)) {
		return head;
	}
	return head === 'let' && isNamedLet(list[1]) ? 'named let' : null;
}

function isNamedLet(tail: Datum): boolean {
	return isPair(tail) && symbolOf(tail[0]) !== null;
}
