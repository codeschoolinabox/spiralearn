import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import REWRITE_TABLE from './rewrite-table.js';
import type CopiedPiece from './types/copied-piece.js';
import type ExpandBodyCode from './types/expand-body-code.js';
import type ExpandCode from './types/expand-code.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';
import type RuleName from './types/rule-name.js';
import type WalkContext from './types/walk-context.js';

/** The walk and the body walk, with the context they are called under. */
type Seam = {
	readonly context: WalkContext;
	readonly expandCode: ExpandCode;
	readonly expandBody: ExpandBodyCode;
};

/** One rule's walk of a well-formed form by its positions. */
type Walker = (form: Piece, seam: Seam) => Piece;

/** A rule a head selects: every rule but `scan-out`. */
type HeadRule = Exclude<RuleName, 'scan-out'>;

/**
 * Walk a derived form that is not admitted by its positions — expanding its
 * expressions and bodies, never its binders, clause data or formals — or
 * flag it malformed.
 *
 * @remarks
 * `form` is a branch `pickRule` names `rule` for, and `rule` is not admitted.
 * **Shape.** The form is well formed exactly when the rule's own rewrite
 * accepts it: `REWRITE_TABLE[rule](form, context.avoid) !== null` — the shape
 * has one home, the rule, and the rewrite's result is otherwise discarded.
 * `rule` is never `scan-out`, which no head selects.
 *
 * **Positions**, by rule (R7RS § 7.3's forms; items read with `itemsOf`):
 *
 * - **`let`, `let*`, `letrec`, `letrec*`** — `(head bindings body …)`: in each
 *   binding `(name init)` the name is kept and the init is an expression; the
 *   items after the bindings are a body.
 * - **`named-let`** — `(let name bindings body …)`: the name is kept; the
 *   bindings and body as for `let`.
 * - **`define-procedure`** — `(define target body …)`: the target, name and
 *   formals, is kept; the items after it are a body.
 * - **`cond`** — `(cond clause …)`: in a clause `(test expression …)` and
 *   `(test => receiver)` the test, each expression and the receiver are
 *   expressions and `=>` is kept; in `(else expression …)` `else` is kept and
 *   each expression is one.
 * - **`case`** — `(case key clause …)`: the key is an expression; in a clause
 *   `((datum …) expression …)` the data branch is kept whole, never walked, and
 *   each expression is one; `=>` and `else` are kept and the receiver is an
 *   expression.
 *
 * In both, as `rewriteCond` and `rewriteCase` read a clause, `else` is kept
 * only as a clause's first item and `=>` only as the second item of a clause
 * of exactly three; anywhere else in a clause either leaf is an expression
 * like any other — `(cond (a else))` hands `else` to `expandCode`, and so
 * does `(cond (a b =>))` with `=>`.
 * - **`and`, `or`, `when`, `unless`** — every item after the head is an
 *   expression.
 * - **`do`** — `(do ((var init step) …) (test expression …) command …)`: in
 *   each spec the variable is kept and the init and step, when present, are
 *   expressions; the test, each expression after it and each command are
 *   expressions.
 *
 * An expression is handed to `expandCode(item, context)`. A body is handed to
 * `expandBody(body, F, context, expandCode)`, `F` the form's written path —
 * its own `from` when copied, its `origin.from` when built.
 *
 * **What it returns.** A form the rewrite rejects is malformed: a copied form
 * comes back as a new copied piece, the same `sexp` and `from`, with
 * `flag: 'malformed'`, and nothing in it is walked; any other piece comes back
 * as the same piece, unflagged. A well-formed form none of whose parts changed
 * — each the very piece it was, by identity, a body array included — comes
 * back as the same piece. Otherwise every branch on the way to a changed part
 * — the form, a binding list, a binding, a clause, a spec, the `do` test
 * clause — becomes a branch made with `mintBranch` of its items, every kept
 * item placed as `itemsOf` gave it, its origin `{ from, rule: null }` for a
 * copied branch (its own `from`) and its own `origin` for a built one; a
 * branch with no changed part stays the piece it was.
 *
 * `expandCode` and `expandBody` are the walk and the body walk, passed in so
 * no file imports them back (the design's parameter seam); tests hand in
 * stand-ins that mark what they were given.
 *
 * The form and `context` are never frozen or mutated, at any depth.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintBranch`, `REWRITE_TABLE`.
 *
 * Properties: for any well-formed form of any rule whose parts the stand-ins
 * hand back unchanged, the result is the given piece; no binder of a `let`,
 * `let*`, `letrec` or `letrec*` form is ever handed to `expandCode`.
 */
export default function walkPositions(
	form: Piece,
	rule: RuleName,
	context: WalkContext,
	expandCode: ExpandCode,
	expandBody: ExpandBodyCode,
): Piece {
	// `scan-out` is never `rule`: no head selects it.
	const headRule = rule as HeadRule;
	if (REWRITE_TABLE[headRule](form, context.avoid) === null) {
		return flagMalformed(form);
	}
	return WALKERS[headRule](form, { context, expandCode, expandBody });
}

/** Each rule's walk, by rule name. A null-prototype record, frozen. */
const WALKERS: Readonly<Record<HeadRule, Walker>> = Object.freeze(
	Object.assign(Object.create(null) as Record<HeadRule, Walker>, {
		let: walkLet,
		'let*': walkLet,
		letrec: walkLet,
		'letrec*': walkLet,
		'named-let': walkNamedLet,
		'define-procedure': walkDefineProcedure,
		cond: walkCond,
		case: walkCase,
		and: walkOperands,
		or: walkOperands,
		when: walkOperands,
		unless: walkOperands,
		do: walkDo,
	}),
);

// `(let bindings body …)`, and the same for `let*`, `letrec` and `letrec*`
function walkLet(form: Piece, seam: Seam): Piece {
	const items = branchItems(form);
	return walkWithBody(
		form,
		items,
		[items[0], walkBindingList(items[1], seam)],
		seam,
	);
}

// `(let name bindings body …)`
function walkNamedLet(form: Piece, seam: Seam): Piece {
	const items = branchItems(form);
	return walkWithBody(
		form,
		items,
		[items[0], items[1], walkBindingList(items[2], seam)],
		seam,
	);
}

// `(define target body …)`
function walkDefineProcedure(form: Piece, seam: Seam): Piece {
	const items = branchItems(form);
	return walkWithBody(form, items, items.slice(0, 2), seam);
}

// `(cond clause …)`
function walkCond(form: Piece, seam: Seam): Piece {
	return mapBranch(form, (item, index) =>
		index === 0 ? item : walkCondClause(item, seam),
	);
}

// `else` is kept as a clause's first item, `=>` as the second of exactly three
function walkCondClause(clause: Piece, seam: Seam): Piece {
	return mapBranch(clause, (item, index, parts) =>
		isElseLead(item, index) || isArrow(item, index, parts)
			? item
			: expand(item, seam),
	);
}

// `(case key clause …)`
function walkCase(form: Piece, seam: Seam): Piece {
	return mapBranch(form, (item, index) =>
		index === 0 ? item : walkCaseItem(item, index, seam),
	);
}

function walkCaseItem(item: Piece, index: number, seam: Seam): Piece {
	return index === 1 ? expand(item, seam) : walkCaseClause(item, seam);
}

// the lead, data or `else`, is kept whole; `=>` as the second of exactly three
function walkCaseClause(clause: Piece, seam: Seam): Piece {
	return mapBranch(clause, (item, index, parts) =>
		index === 0 || isArrow(item, index, parts) ? item : expand(item, seam),
	);
}

// `(and expression …)`, and the same for `or`, `when` and `unless`
function walkOperands(form: Piece, seam: Seam): Piece {
	return mapBranch(form, (item, index) =>
		index === 0 ? item : expand(item, seam),
	);
}

// `(do (spec …) (test expression …) command …)`
function walkDo(form: Piece, seam: Seam): Piece {
	return mapBranch(form, (item, index) => walkDoItem(item, index, seam));
}

function walkDoItem(item: Piece, index: number, seam: Seam): Piece {
	if (index === 0) {
		return item;
	}
	if (index === 1) {
		return walkBindingList(item, seam);
	}
	return index === 2
		? mapBranch(item, (part) => expand(part, seam))
		: expand(item, seam);
}

// `((name init) …)`, and `do`'s `((variable init step) …)`: the name is kept
function walkBindingList(bindings: Piece, seam: Seam): Piece {
	return mapBranch(bindings, (binding) =>
		mapBranch(binding, (part, index) =>
			index === 0 ? part : expand(part, seam),
		),
	);
}

/** A form's kept lead, then its body handed to the body walk. */
function walkWithBody(
	form: Piece,
	items: readonly Piece[],
	lead: readonly Piece[],
	seam: Seam,
): Piece {
	const body = items.slice(lead.length);
	const origin = originOf(form);
	const walkedBody = seam.expandBody(
		body,
		origin.from,
		seam.context,
		seam.expandCode,
	);
	const isUnchanged =
		walkedBody === body && lead.every((part, index) => part === items[index]);
	return isUnchanged ? form : mintBranch([...lead, ...walkedBody], origin);
}

/** A branch, with each item walked; the same piece when none changed. */
function mapBranch(
	piece: Piece,
	walkItem: (item: Piece, index: number, items: readonly Piece[]) => Piece,
): Piece {
	const items = branchItems(piece);
	const walked = items.map((item, index) => walkItem(item, index, items));
	return walked.every((part, index) => part === items[index])
		? piece
		: mintBranch(walked, originOf(piece));
}

function expand(piece: Piece, seam: Seam): Piece {
	return seam.expandCode(piece, seam.context);
}

/** Whether an item is a clause's first item and the leaf `else`. */
function isElseLead(item: Piece, index: number): boolean {
	return index === 0 && leafTextOf(item) === 'else';
}

/** Whether an item is the leaf `=>` as the second item of exactly three. */
function isArrow(item: Piece, index: number, parts: readonly Piece[]): boolean {
	return index === 1 && parts.length === 3 && leafTextOf(item) === '=>';
}

/** A branch's items; the rule's shape check has proved the piece a branch. */
function branchItems(piece: Piece): readonly Piece[] {
	return itemsOf(piece) as readonly Piece[];
}

function flagMalformed(form: Piece): Piece {
	return form.kind === 'copied'
		? Object.freeze({
				kind: 'copied',
				sexp: form.sexp,
				from: form.from,
				flag: 'malformed',
			} satisfies CopiedPiece)
		: form;
}

function originOf(piece: Piece): Origin {
	return piece.kind === 'copied'
		? { from: piece.from, rule: null }
		: piece.origin;
}
