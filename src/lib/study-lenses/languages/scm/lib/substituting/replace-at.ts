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
 *   `origin` kept, its items copied, the item on the path replaced by the next
 *   level's result — and every term off the path is the same object as before.
 *   The expression passed in is not changed.
 * - **A path that does not lead to a sub-term** — an index that is not an
 *   integer in `0 … items.length - 1`, or a step into a term that is not a
 *   form — is a defect of the caller, never a learner's error: a `RangeError`
 *   is thrown, its message holding the path as `[i, j, …]`.
 * - The walk keeps its own stack, never the JavaScript one: a path ten
 *   thousand indices long is replaced like one of three.
 */
export default function replaceAt(
	_expression: Term,
	_path: TermPath,
	_replacement: Term,
): Term {
	throw new Error('not implemented — its slice writes the rules and tests');
}
