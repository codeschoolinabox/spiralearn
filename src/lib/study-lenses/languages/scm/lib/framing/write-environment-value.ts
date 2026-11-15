import type Heap from '../evaluating/types/heap.js';

import type Closure from './types/closure.js';
import type EnvironmentValue from './types/environment-value.js';
import type PromiseReference from './types/promise-reference.js';
import type PromiseStore from './types/promise-store.js';

/**
 * A value as MIT Scheme's `write` prints it, with this machine's closures and
 * promises described as MIT describes them. A forced promise is written with
 * its value, as MIT writes it, without recursing on the length of a chain of
 * forced promises. A value that reaches itself — through `set-car!`,
 * `set-cdr!` or a promise's remembered value — is written with datum labels,
 * as MIT 12.1 writes `#0=(1 2 . #0#)`, and the write always ends.
 *
 * @remarks
 * The rules — each as MIT/GNU Scheme 12.1 writes it (each example below
 * measured there, 2026-11-15), except where a rule says otherwise.
 * The shelf's printer
 * ([`../evaluating/write-value.ts`](../evaluating/write-value.ts)) detects no
 * cycle, so this writer walks pairs and promises itself:
 *
 * - **A shelf atom** — a number, a boolean, a string, a symbol, the empty
 *   list, the unspecified value, a primitive — is written exactly as
 *   `write-value.ts` writes it.
 * - **A closure** — `#[compound-procedure <id> <name>]`, or
 *   `#[compound-procedure <id>]` when its `name` is `null`; `<id>` its `id` in
 *   base ten.
 * - **A promise** — read from `promises` at its `id`: unforced,
 *   `#[promise <id> (unevaluated)]`; forced,
 *   `#[promise <id> (evaluated) <its value>]`, its value written by these
 *   rules — `#[promise 12 (evaluated) #[promise 13 (evaluated) (1 . 2)]]`.
 * - **A pair** — read from `heap` at its `id`: a list in parentheses, the cars
 *   along the cdrs, each written by these rules, separated by single spaces,
 *   while each cdr is a pair without a label; a tail that is not the empty
 *   list — a pair with a label included — after ` . `: `(1 . 2)`,
 *   `(a b . c)`, `(0 . #0=(1 . #0#))`. A list headed by `quote` is written as
 *   a list, never abbreviated. Stated limit: a pair whose cdr is a promise is
 *   written as a pair, `(1 . #[promise 13 (unevaluated)])`, where MIT writes
 *   it as a stream, `{1 ...}`.
 * - **The walk** is depth-first: a pair's car before its cdr, a forced
 *   promise's value inside it; a pair is one object by its heap id, a promise
 *   by its id. Closures and atoms hold nothing walked.
 * - **Which objects take a label**: each pair or promise the walk reaches
 *   again while its own walk is still under way — an object of a cycle, the
 *   first of it the walk reaches. One reached again after its walk ended is
 *   shared, not circular, and takes no label for that: it is written in full
 *   again, `((1) (1))`, and a forced promise reached twice is written twice.
 *   Which object of a cycle takes the label follows the walk's order:
 *   `(list (cdr a) a)`, `a` a two-pair cycle, is `(#0=(2 1 . #0#) (1 . #0#))`.
 * - **How a label is written** — labels are numbered from 0 in the order
 *   their objects are first written: `(#0=(1 2 . #0#) #1=(3 . #1#))`. An
 *   object with a label is written `#<n>=` and its text where it is first
 *   written, and `#<n>#` wherever it is reached after that, inside its own
 *   text or anywhere later: `#0=(#0#)`, `(#0=(1 . #0#) #0#)`,
 *   `#0=#[promise 12 (evaluated) (1 #0#)]`,
 *   `(#[promise 12 (evaluated) #0=(1 . #0#)] #0#)`.
 * - The write always ends, and keeps its own stack: a list of ten thousand
 *   elements, one nested ten thousand deep, or a chain of ten thousand forced
 *   promises is written without growing the JavaScript stack.
 * - Pure: `heap` and `promises` are read, never written.
 * - A pair id the heap does not hold, or a promise id the store does not
 *   hold, is a defect of the machine, its caller, and throws.
 */
export default function writeEnvironmentValue(
	_value: EnvironmentValue,
	_heap: Heap<Closure | PromiseReference>,
	_promises: PromiseStore,
): string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
