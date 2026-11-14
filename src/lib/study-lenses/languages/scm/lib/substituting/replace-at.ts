import type FormTerm from './types/form-term.js';
import type TermPath from './types/term-path.js';
import type Term from './types/term.js';

/**
 * The expression with the sub-term at `path` replaced.
 *
 * @remarks
 * The rules:
 *
 * - **`[]`** — the replacement itself, the same object.
 * - **A longer path** — each index takes one item of a form term, from the
 *   root down. Every form on the path is rebuilt as a new form term — its
 *   `origin` kept, a new items array holding the same items but the one on
 *   the path, which is replaced by the next level's result — and every term
 *   off the path is the same object as before. The expression passed in is
 *   not changed. Each rebuilt form and its items array are frozen; the
 *   replacement and the terms off the path are shared as given, never frozen
 *   again, so the result is deep-frozen when they are.
 * - **A path that does not lead to a sub-term** — an index that is not an
 *   integer in `0 … items.length - 1`, or a step into a term that is not a
 *   form — is a defect of the caller, never a learner's error: a `RangeError`
 *   is thrown, its message holding the path as `[i, j, …]`.
 * - The walk keeps its own stack, never the JavaScript one: a path ten
 *   thousand indices long is replaced like one of three.
 */
export default function replaceAt(
	expression: Term,
	path: TermPath,
	replacement: Term,
): Term {
	// WHY a linked list, not an array: the walk's own stack, deepest form
	// first — the order the rebuild below wants — and `.push` on an array
	// trips `functional/immutable-data`.
	let trail: Trail | null = null;
	let current: Term = expression;
	for (const index of path) {
		if (
			current.kind !== 'form' ||
			!Number.isInteger(index) ||
			index < 0 ||
			index >= current.items.length
		) {
			throw new RangeError(
				`replaceAt: the path [${path.join(', ')}] does not lead to a sub-term`,
			);
		}
		trail = { form: current, index, outer: trail };
		current = current.items[index];
	}

	let rebuilt: Term = replacement;
	for (let step = trail; step !== null; step = step.outer) {
		const { form, index } = step;
		const child = rebuilt;
		rebuilt = Object.freeze({
			kind: 'form',
			items: Object.freeze(
				form.items.map((item, at) => (at === index ? child : item)),
			),
			origin: form.origin,
		});
	}
	return rebuilt;
}

type Trail = {
	readonly form: FormTerm;
	readonly index: number;
	readonly outer: Trail | null;
};
