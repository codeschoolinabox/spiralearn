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
 *     named `let`, or any form only structural conversion makes — is
 *     substituted as any other form.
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
 * The walk keeps its own stack: a body nested ten thousand forms deep is
 * substituted without growing the JavaScript stack.
 */
export default function substitute(
	_body: readonly Term[],
	_bindings: Readonly<Record<string, SubstitutionValue>>,
): readonly Term[] {
	throw new Error('not implemented — its slice writes the rules and tests');
}
