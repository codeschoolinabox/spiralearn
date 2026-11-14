import type Heap from '../evaluating/types/heap.js';

import type LambdaProcedure from './types/lambda-procedure.js';
import type Term from './types/term.js';

/**
 * An expression as text, its values written as Scheme prints them.
 *
 * @remarks
 * The rules, by the term:
 *
 * - **a value term** — its value as
 *   [`../evaluating/write-value.ts`](../evaluating/write-value.ts) writes it,
 *   its pairs read from `heap`. A lambda is described as MIT Scheme 12.1
 *   writes a compound procedure: `#[compound-procedure <id> <name>]` for one
 *   with a name, `#[compound-procedure <id>]` for an anonymous one, `<id>`
 *   its `id` in base ten. **Inside a form**, a symbol, a pair or the empty
 *   list is written with a `'` before that text, so a data value reads as
 *   data, not as code: `(list 'primitive +)`, `(car '(1 2))`, `(null? '())`. A number,
 *   a string, a boolean, the unspecified value and a procedure are never
 *   quoted, nor is any value written as the whole term — so the text of a
 *   value a form becomes is what `write` prints.
 * - **a name term** — its name, exactly as written.
 * - **a quotation** — `'` and then its datum written as `write` writes the
 *   value it denotes: `'(1 2)`, `'x`, `'()`, `'3.` for `'3.0`. A quotation
 *   inside the datum is data, written as `write` writes it: `''a` is
 *   `'(quote a)`.
 * - **a form** — `(`, its items' texts separated by one space, `)`; a form of
 *   no items is `()`.
 *
 * Pure: the term and the heap are read, never changed — a quotation's datum
 * is written without allocating on `heap`. The walk keeps its own stack: an
 * expression ten thousand forms deep, and a quoted datum ten thousand
 * elements long or ten thousand deep, are written without growing the
 * JavaScript stack. The caller must not pass a term holding a pair `heap` has
 * no cell for, a datum the reader does not produce, or a circular structure.
 */
export default function writeTerm(
	_term: Term,
	_heap: Heap<LambdaProcedure>,
): string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
