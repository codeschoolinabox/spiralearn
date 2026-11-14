import type TermPath from './types/term-path.js';
import type Term from './types/term.js';

/**
 * The path of the next sub-term applicative order rewrites, or `null` when the
 * expression is a value.
 *
 * @remarks
 * "Itself" below means the term at the path being searched — `[]` at the
 * root — is the redex; "inside X" means the search goes on in X, X's index
 * appended to the path. The rules, by the term's kind:
 *
 * - **value** — not a redex: `null` at the root.
 * - **name** — itself (`rewrite.name`). A name as a combination's operator is
 *   the one exception: the application resolves it, with no step of its own
 *   (`../../evaluators/substitution/notional-machine.md` § `rewrite.name`).
 * - **quotation** — itself (`rewrite.quote`).
 * - **form** — decided by its first item. It is a **special form** when that
 *   item is a name term holding a keyword: one of the reserved keywords
 *   ([`README.md` § How it runs a program](./README.md#how-it-runs-a-program))
 *   or one [`find-unsupported-form.ts`](./find-unsupported-form.ts) lists.
 *   - `if` — inside the predicate (index 1) while it is not a value; then
 *     itself.
 *   - `cond` — itself with no clause left (`(cond)`, which a `#f` test can
 *     step to); otherwise the first clause (index 1): itself when that clause's
 *     test (index 0 of the clause) is the name `else` or a value; inside the
 *     test otherwise.
 *   - `and`, `or` — with two operands or more, inside the first operand
 *     (index 1) while it is not a value, then itself; with one operand or
 *     none, itself.
 *   - `begin` — with two forms or more, inside the first form (index 1) while
 *     it is not a value, then itself; with one form or none, itself.
 *   - `let` — inside the first binding's initial value (index 1 of the binding
 *     at index `j` of the binding list at index 1) that is not a value, the
 *     bindings taken in order; itself once every one is a value. A `let` with
 *     any misshapen binding is itself at once, before any initial value is
 *     searched.
 *   - `lambda`, `quote`, `define`, `set!`, `delay`, `cons-stream`, `else`, and
 *     every keyword `find-unsupported-form.ts` lists — itself, its items not
 *     searched: `lambda` becomes a procedure whole, and the others break the
 *     model or fail when reached, before any of their operands is rewritten
 *     (a `define` that is not a top-level form breaks on reach, as a body's
 *     own definition does).
 *   - A special form too short or misshapen for the rule above — an `if` with
 *     no predicate, a `cond` clause that is not a form or is an empty form, a
 *     `let` whose binding list or a binding is not a form of two items — is
 *     itself. Shape is checked when a form is taken up (`to-term.ts`, a syntax
 *     failure), so a term built from a program never reaches these rules; they
 *     keep the search total over hand-built terms.
 *   - **A combination** (any other form, the empty form included): inside its
 *     operator (index 0) when the operator is neither a name nor a value; then
 *     inside its first operand, left to right, that is not a value; itself once
 *     its operator is a name or a value and every operand is a value.
 *
 * Pure, and the walk keeps its own stack: an expression ten thousand forms deep
 * is searched like one three deep. The path returned is frozen.
 */
export default function findRedex(expression: Term): TermPath | null {
	if (expression.kind === 'value') return null;
	const path: number[] = [];
	let term: Term = expression;
	let down = descent(term);
	while (down !== null) {
		// eslint-disable-next-line functional/immutable-data -- one local array, filled once per level: copying the path at each level would make the search quadratic in depth
		path.push(...down.steps);
		term = down.into;
		down = descent(term);
	}
	return Object.freeze(path);
}

/** Where the search goes on from a term: the sub-term and the indices to it, or `null` when the term is itself the redex. */
type Descent = { readonly steps: readonly number[]; readonly into: Term };

// WHY a closed list in this file: a file of the module exports a default only,
// so `find-unsupported-form.ts`'s keywords are copied here.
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

function descent(term: Term): Descent | null {
	if (term.kind !== 'form') return null;
	const [head] = term.items;
	if (head === undefined) return null;
	if (head.kind === 'name' && KEYWORDS.has(head.name)) {
		return specialDescent(head.name, term.items);
	}
	return combinationDescent(term.items);
}

function isValue(term: Term): boolean {
	return term.kind === 'value';
}

function specialDescent(
	keyword: string,
	items: readonly Term[],
): Descent | null {
	if (keyword === 'if') return firstIfNotValue(items, 2);
	if (keyword === 'and' || keyword === 'or' || keyword === 'begin') {
		return firstIfNotValue(items, 3);
	}
	if (keyword === 'cond') return condDescent(items);
	if (keyword === 'let') return letDescent(items);
	return null;
}

/** Inside the item at index 1 when it is not a value and the form has at least `length` items. */
function firstIfNotValue(
	items: readonly Term[],
	length: number,
): Descent | null {
	const first = items[1];
	if (items.length < length || isValue(first)) {
		return null;
	}
	return { steps: [1], into: first };
}

function condDescent(items: readonly Term[]): Descent | null {
	const clause = items[1];
	if (clause?.kind !== 'form') return null;
	const test = clause.items[0];
	if (test === undefined || isValue(test)) return null;
	if (test.kind === 'name' && test.name === 'else') return null;
	return { steps: [1, 0], into: test };
}

function letDescent(items: readonly Term[]): Descent | null {
	const bindings = items[1];
	if (bindings?.kind !== 'form') return null;
	const pairs = bindings.items.flatMap((binding) =>
		binding.kind === 'form' && binding.items.length === 2 ? [binding] : [],
	);
	if (pairs.length !== bindings.items.length) return null;
	const position = pairs.findIndex((pair) => !isValue(pair.items[1]));
	const into = pairs[position]?.items[1];
	return into === undefined ? null : { steps: [1, position, 1], into };
}

function combinationDescent(items: readonly Term[]): Descent | null {
	for (const [index, item] of items.entries()) {
		const skipped =
			index === 0 ? item.kind === 'name' || isValue(item) : isValue(item);
		if (!skipped) return { steps: [index], into: item };
	}
	return null;
}
