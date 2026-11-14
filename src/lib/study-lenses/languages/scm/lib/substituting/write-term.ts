import quoteDatum from '../evaluating/quote-datum.js';
import type Heap from '../evaluating/types/heap.js';
import writeValue from '../evaluating/write-value.js';
import type { Datum } from '../reading/types.js';

import type LambdaProcedure from './types/lambda-procedure.js';
import type SubstitutionValue from './types/substitution-value.js';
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
	term: Term,
	heap: Heap<LambdaProcedure>,
): string {
	// WHY a task stack: a recursive walk would grow the JavaScript stack with
	// the expression's depth; text is pushed as a string, a term as itself.
	const tasks: Task[] = [{ term, inForm: false }];
	let out = '';
	/* eslint-disable functional/immutable-data -- the walk's own stack, local to the call */
	while (tasks.length > 0) {
		// WHY the cast: the loop test proves the stack is not empty, so pop()
		// cannot return undefined here.
		const task = tasks.pop() as Task;
		if (typeof task === 'string') {
			out += task;
		} else if (task.term.kind === 'name') {
			out += task.term.name;
		} else if (task.term.kind === 'value') {
			out += writeValueTerm(task.term.value, heap, task.inForm);
		} else if (task.term.kind === 'quotation') {
			out += `'${writeDatum(task.term.datum)}`;
		} else {
			pushForm(tasks, task.term.items);
			out += '(';
		}
	}
	/* eslint-enable functional/immutable-data -- the stack is done with */
	return out;
}

const quotedTypes = new Set(['symbol', 'pair', 'empty-list']);

/** Queues a form's closing paren and its items, spaced, first item on top. */
function pushForm(tasks: Task[], items: readonly Term[]): void {
	/* eslint-disable functional/immutable-data -- the caller's stack, pushed to */
	tasks.push(')');
	for (let index = items.length - 1; index >= 0; index -= 1) {
		tasks.push({ term: items[index], inForm: true });
		if (index > 0) tasks.push(' ');
	}
	/* eslint-enable functional/immutable-data -- the pushes are done */
}

/** One pending piece of output: text, or a term still to write. */
type Task = string | { readonly term: Term; readonly inForm: boolean };

function describeLambda(procedure: LambdaProcedure): string {
	return procedure.name === null
		? `#[compound-procedure ${procedure.id}]`
		: `#[compound-procedure ${procedure.id} ${procedure.name}]`;
}

function writeValueTerm(
	value: SubstitutionValue,
	heap: Heap<LambdaProcedure>,
	inForm: boolean,
): string {
	const text = writeValue(value, heap, describeLambda);
	return inForm && quotedTypes.has(value.type) ? `'${text}` : text;
}

/** A quotation's datum as `write` writes the value it denotes. */
function writeDatum(datum: Datum): string {
	// WHY a scratch heap: the caller's heap must not gain the datum's cells.
	const scratch: Heap<LambdaProcedure> = [];
	return writeValue(quoteDatum(datum, scratch), scratch, describeLambda);
}
