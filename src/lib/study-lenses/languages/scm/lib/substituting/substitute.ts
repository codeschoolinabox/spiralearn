import type FormTerm from './types/form-term.js';
import type SubstitutionValue from './types/substitution-value.js';
import type Term from './types/term.js';

/**
 * A body with each free occurrence of a bound name replaced by its value.
 *
 * @remarks
 * `bindings` is a null-prototype record, keyed by the learner's own parameter
 * names, and is read with own-key checks only, so a name such as `toString` or
 * `__proto__` is bound exactly when the program binds it.
 *
 * The terms are those [`to-term.ts`](./to-term.ts) makes, possibly with values
 * standing where rewrites put them. The rules, by the term:
 *
 * - **a name term** — when its name is bound, a value term holding the bound
 *   value itself (the same object, not a copy, so `eq?` on it is unchanged)
 *   with the name term's `origin`; otherwise the name term unchanged. A
 *   reserved keyword ([`to-term.ts`](./to-term.ts) § Keywords) is never
 *   replaced — a program cannot bind one, so this matters only for hand-built
 *   bindings.
 * - **a value term** — unchanged, never entered: a value holds no free name of
 *   the body — a lambda value's body names its own parameters and otherwise
 *   only globals, its enclosing parameters having been substituted before it
 *   was made — so nothing inside it can be captured.
 * - **a quotation** — unchanged: its datum is data.
 * - **a form**, by its first item when that is a keyword's name term:
 *   - `lambda` — its parameter list is left as it is, and its body is
 *     substituted without the parameters' names.
 *   - `let` — each binding keeps its name, its initial value is substituted
 *     with the bindings as given, and the body is substituted without the
 *     `let`'s names.
 *   - `define` — `(define (name parameter…) body…)`: the header is left as it
 *     is and the body substituted without the parameters' names (nor the
 *     enclosing body's defined names); `(define name e)`: the name is left as
 *     it is and `e` substituted as the body's other forms are.
 *   - a `lambda`, `let` or `define` too short or misshapen for its rule — a
 *     hand-built form to-term never makes (a named `let`, a `lambda` whose
 *     parameter list is a lone name) — is substituted as any other form.
 *   - a form of no items is unchanged.
 *   - any other form — a combination, `if`, `cond`, `and`, `or`, `begin`,
 *     `set!`, `delay`, `cons-stream`, and a form the machine has no rule for —
 *     every item substituted. So a `set!` target is replaced like any free
 *     occurrence: `(set! count (+ count 1))` with `count` bound to 0 becomes
 *     `(set! 0 (+ 0 1))`, and the run breaks when it reaches the `set!`.
 * - **a body** — the `body` given, and the body of every `lambda`, `let` and
 *   procedure `define` inside it: each name a `define` among its own forms
 *   defines is not substituted anywhere in that body (a body's definitions
 *   scope over all of it); that `define`'s own name is left as it is.
 *
 * "Without a name" means that name is free nowhere in that part: a name term
 * holding it there is left as it is.
 *
 * **Sharing.** A term in which nothing is replaced is returned as the same
 * object; a form in which something is is a new form with the same `origin`,
 * its unchanged items the same objects. The terms given are never changed.
 *
 * The new terms and arrays it builds are frozen as they are built; the terms
 * and values given are shared, never frozen again, so the result is
 * deep-frozen when they are ([`README.md`](./README.md) § Stated limits). The
 * walk keeps its own stack: a body
 * nested ten thousand forms deep is substituted without growing the JavaScript
 * stack.
 */
export default function substitute(
	body: readonly Term[],
	bindings: Readonly<Record<string, SubstitutionValue>>,
): readonly Term[] {
	// How many enclosing binders currently shadow each name; entered and left
	// with the frame that adds them, so the walk is linear in the body's size.
	const shadowed = new Map<string, number>();
	const rootAdd = definedNames(body);
	/* eslint-disable functional/immutable-data -- the walk's own stack, result lists and shadow counts, each filled once: copying them per step would make it quadratic */
	enter(shadowed, rootAdd);
	const rootJobs = body.map((term) => sub(term));
	const stack: Frame[] = [
		{ form: null, jobs: rootJobs, results: [], added: rootAdd },
	];
	for (;;) {
		// WHY the casts here and below: the root frame is popped only to return,
		// so the stack is never empty while the loop reads its top.
		const frame = stack.at(-1) as Frame;
		const job = frame.jobs[frame.results.length];
		if (job === undefined) {
			stack.pop();
			leave(shadowed, frame.added);
			if (frame.form === null) return Object.freeze(frame.results);
			const rebuilt = rebuild(frame.form, frame.results);
			(stack.at(-1) as Frame).results.push(rebuilt);
		} else if (job.keep === true) {
			frame.results.push(job.term);
		} else if (job.term.kind === 'form') {
			enter(shadowed, job.add);
			stack.push({
				form: job.term,
				jobs: plan(job.term, job.mode),
				results: [],
				added: job.add,
			});
		} else {
			enter(shadowed, job.add);
			frame.results.push(leaf(job.term));
			leave(shadowed, job.add);
		}
	}
	/* eslint-enable functional/immutable-data -- the mutation exemption ends with the walk */

	function leaf(term: Term): Term {
		if (term.kind !== 'name') return term;
		const { name, origin } = term;
		if (
			(shadowed.get(name) ?? 0) > 0 ||
			KEYWORDS.has(name) ||
			!Object.hasOwn(bindings, name)
		) {
			return term;
		}
		return Object.freeze({ kind: 'value', value: bindings[name], origin });
	}
}

// WHY a copy of the reserved list in to-term.ts § Keywords: a program cannot
// bind one, so this matters only for hand-built bindings; importing it would
// couple the two functions' files.
const KEYWORDS: ReadonlySet<string> = new Set([
	'define',
	'lambda',
	'if',
	'cond',
	'else',
	'and',
	'or',
	'let',
	'begin',
	'quote',
	'set!',
	'delay',
	'cons-stream',
]);

/** How a form's children are treated: by its rules (no mode), as a `let`'s binding list, or as one binding. */
type Mode = 'bindings' | 'binding' | undefined;

/** A child to substitute with `add` shadowing it, or, with `keep`, to keep. */
type Job = {
	readonly term: Term;
	readonly keep?: boolean;
	readonly add?: readonly string[] | undefined;
	readonly mode?: Mode;
};

type Frame = {
	readonly form: FormTerm | null;
	readonly jobs: readonly Job[];
	readonly results: Term[];
	readonly added?: readonly string[] | undefined;
};

function keep(term: Term): Job {
	return { term, keep: true };
}

function sub(term: Term, add?: readonly string[], mode?: Mode): Job {
	return { term, add, mode };
}

/** Counts each of `names` as shadowed. */
function enter(shadowed: Map<string, number>, names?: readonly string[]): void {
	for (const name of names ?? [])
		// eslint-disable-next-line functional/immutable-data -- the walk's own count map, written once per binder entered
		shadowed.set(name, (shadowed.get(name) ?? 0) + 1);
}

/** Stops counting `names` as shadowed. */
function leave(shadowed: Map<string, number>, names?: readonly string[]): void {
	for (const name of names ?? [])
		// WHY the cast: a name is left only with the same `add` list that
		// entered it, by its frame or its leaf job, so its count is set.
		// eslint-disable-next-line functional/immutable-data -- the walk's own count map, written once per binder left
		shadowed.set(name, (shadowed.get(name) as number) - 1);
}

function nameOf(term: Term | undefined): string | null {
	return term?.kind === 'name' ? term.name : null;
}

function isHead(form: FormTerm, keyword: string): boolean {
	return nameOf(form.items[0]) === keyword;
}

/** The name a body's `define` defines, or null when the term is not a well-shaped one. */
function defineName(term: Term): string | null {
	if (term.kind !== 'form' || !isHead(term, 'define') || term.items.length < 3)
		return null;
	const target = term.items[1];
	if (target.kind === 'name') return target.name;
	return target.kind === 'form' ? nameOf(target.items[0]) : null;
}

function definedNames(body: readonly Term[]): string[] {
	return body.flatMap((term) => defineName(term) ?? []);
}

function parameterNames(items: readonly Term[]): string[] {
	return items.flatMap((item) => nameOf(item) ?? []);
}

/** The names a `let`'s binding list binds, or null when any binding is not a form of a name and one expression. */
function bindingNames(pairs: readonly Term[]): string[] | null {
	const names = pairs.flatMap((pair) =>
		pair.kind === 'form' && pair.items.length === 2
			? parameterNames(pair.items.slice(0, 1))
			: [],
	);
	return names.length === pairs.length ? names : null;
}

/** What a body's children are shadowed by: the binder's names and the body's own definitions. */
function bodyAdd(names: readonly string[], body: readonly Term[]): string[] {
	return [...names, ...definedNames(body)];
}

/** The children of a form, and what each is substituted with. */
function plan(form: FormTerm, mode?: Mode): readonly Job[] {
	const { items } = form;
	if (mode === 'binding')
		return items.map((item, index) => (index === 0 ? keep(item) : sub(item)));
	if (mode === 'bindings')
		return items.map((item) => sub(item, undefined, 'binding'));

	const header = items[1];
	const head = nameOf(items[0]);
	if (head === 'lambda' && items.length >= 3 && header.kind === 'form') {
		const rest = items.slice(2);
		const add = bodyAdd(parameterNames(header.items), rest);
		return [
			keep(items[0]),
			keep(header),
			...rest.map((item) => sub(item, add)),
		];
	}
	const names =
		items.length >= 3 && header.kind === 'form'
			? bindingNames(header.items)
			: null;
	if (head === 'let' && names !== null) {
		const add = bodyAdd(names, items.slice(2));
		return [
			keep(items[0]),
			sub(header, undefined, 'bindings'),
			...items.slice(2).map((item) => sub(item, add)),
		];
	}
	if (defineName(form) !== null) {
		const rest = items.slice(2);
		if (header.kind === 'form') {
			const add = bodyAdd(parameterNames(header.items.slice(1)), rest);
			return [
				keep(items[0]),
				keep(header),
				...rest.map((item) => sub(item, add)),
			];
		}
		return [keep(items[0]), keep(header), ...rest.map((item) => sub(item))];
	}
	return items.map((item) => sub(item));
}

/** The form itself when no child changed, else a new frozen form with the same origin. */
function rebuild(form: FormTerm, results: Term[]): Term {
	return results.every((result, index) => result === form.items[index])
		? form
		: Object.freeze({
				kind: 'form',
				items: Object.freeze(results),
				origin: form.origin,
			});
}
