import type { DatumSequence } from '../reading/types.js';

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
 *   a `define` header, a binding list and a `cond` clause count too. Keywords
 *   are reserved ([`README.md` § How it runs a program](./README.md#how-it-runs-a-program)),
 *   so a program that defines `when` still uses a form the machine cannot run.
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
	_program: DatumSequence,
): string | null {
	throw new Error('not implemented — its slice writes the rules and tests');
}
