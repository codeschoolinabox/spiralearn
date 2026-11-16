import type Heap from '../evaluating/types/heap.js';
import writeValue from '../evaluating/write-value.js';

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
/* eslint-disable functional/immutable-data -- local walk state (the task stack, the output parts, each entry's flags, the label numbers), made and dropped within one call; only the rendered string escapes */
export default function writeEnvironmentValue(
	value: EnvironmentValue,
	heap: Heap<Closure | PromiseReference>,
	promises: PromiseStore,
): string {
	const parts: Part[] = [];
	const entries = {
		pair: new Map<number, Entry>(),
		promise: new Map<number, Entry>(),
	};
	const stack: Task[] = [{ kind: 'value', value, tail: false }];
	for (let task = stack.pop(); task !== undefined; task = stack.pop()) {
		if (task.kind === 'emit') {
			parts.push(task.part);
		} else if (task.kind === 'done') {
			task.entry.open = false;
		} else {
			step(task.value, task.tail, { heap, promises, entries, parts, stack });
		}
	}
	return render(parts);
}

/**
 * One occurrence of a pair or promise in the walk. `labeled` is set when the
 * walk reaches the object again while this occurrence is still open.
 */
type Entry = { open: boolean; labeled: boolean };

/** Output: text, or a spot whose text depends on whether its entry is labeled. */
type Part =
	| string
	| {
			readonly kind:
				| 'definition'
				| 'reference'
				| 'tail-separator'
				| 'tail-close';
			readonly entry: Entry;
	  };

/** Pending work: output to emit, a value to write, or an entry whose walk ended. */
type Task =
	| { readonly kind: 'emit'; readonly part: Part }
	| {
			readonly kind: 'value';
			readonly value: EnvironmentValue;
			readonly tail: boolean;
	  }
	| { readonly kind: 'done'; readonly entry: Entry };

/** What a step reads and writes: the stores, the entry tables, the output and the stack. */
type Walk = {
	readonly heap: Heap<Closure | PromiseReference>;
	readonly promises: PromiseStore;
	readonly entries: {
		readonly pair: Map<number, Entry>;
		readonly promise: Map<number, Entry>;
	};
	readonly parts: Part[];
	readonly stack: Task[];
};

function step(value: EnvironmentValue, tail: boolean, walk: Walk): void {
	const { parts, stack } = walk;
	if (tail && value.type === 'empty-list') return;
	if (value.type === 'pair') {
		const known = walk.entries.pair.get(value.id);
		if (known === undefined || !(known.open || known.labeled)) {
			const cell = walk.heap[value.id];
			if (cell === undefined) {
				throw new Error(
					`write-environment-value: the heap holds no pair ${value.id}`,
				);
			}
			const entry: Entry = { open: true, labeled: false };
			walk.entries.pair.set(value.id, entry);
			if (tail) {
				parts.push({ kind: 'tail-separator', entry });
				stack.push(
					{ kind: 'done', entry },
					{ kind: 'emit', part: { kind: 'tail-close', entry } },
				);
			} else {
				parts.push({ kind: 'definition', entry }, '(');
				stack.push({ kind: 'done', entry }, { kind: 'emit', part: ')' });
			}
			stack.push(
				{ kind: 'value', value: cell.cdr, tail: true },
				{ kind: 'value', value: cell.car, tail: false },
			);
			return;
		}
		if (tail) parts.push(' . ');
		known.labeled = true;
		parts.push({ kind: 'reference', entry: known });
		return;
	}
	if (tail) parts.push(' . ');
	if (value.type === 'promise') {
		stepPromise(value, walk);
	} else if (value.type === 'closure') {
		parts.push(
			value.name === null
				? `#[compound-procedure ${value.id}]`
				: `#[compound-procedure ${value.id} ${value.name}]`,
		);
	} else {
		parts.push(writeValue(value, [], () => ''));
	}
}

function stepPromise(reference: PromiseReference, walk: Walk): void {
	const { parts, stack } = walk;
	const cell = walk.promises[reference.id];
	if (cell === undefined) {
		throw new Error(
			`write-environment-value: the promise store holds no promise ${reference.id}`,
		);
	}
	if (!cell.forced) {
		parts.push(`#[promise ${reference.id} (unevaluated)]`);
		return;
	}
	const known = walk.entries.promise.get(reference.id);
	if (known !== undefined && (known.open || known.labeled)) {
		known.labeled = true;
		parts.push({ kind: 'reference', entry: known });
		return;
	}
	const entry: Entry = { open: true, labeled: false };
	walk.entries.promise.set(reference.id, entry);
	parts.push(
		{ kind: 'definition', entry },
		`#[promise ${reference.id} (evaluated) `,
	);
	stack.push(
		{ kind: 'done', entry },
		{ kind: 'emit', part: ']' },
		{ kind: 'value', value: cell.value, tail: false },
	);
}

/** Writes the output, numbering each labeled entry in the order it is first written. */
function render(parts: readonly Part[]): string {
	const numbers = new Map<Entry, number>();
	return parts
		.map(function writePart(part) {
			if (typeof part === 'string') return part;
			const { kind, entry } = part;
			if (kind === 'reference') return `#${labelOf(entry, numbers)}#`;
			if (kind === 'tail-separator') {
				return entry.labeled ? ` . #${labelOf(entry, numbers)}=(` : ' ';
			}
			if (kind === 'tail-close') return entry.labeled ? ')' : '';
			return entry.labeled ? `#${labelOf(entry, numbers)}=` : '';
		})
		.join('');
}

function labelOf(entry: Entry, numbers: Map<Entry, number>): number {
	const known = numbers.get(entry);
	if (known !== undefined) return known;
	numbers.set(entry, numbers.size);
	return numbers.size - 1;
}
/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */
