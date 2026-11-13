import type Demand from './types/demand.js';
import type LevelFacts from './types/level-facts.js';

/**
 * Walk a read program once and list every feature it uses, with the level that
 * admits each.
 *
 * @remarks
 * **Code, data and binders.** Each top-level datum is walked as code. A datum
 * in code position is one of:
 * - a **symbol** — a demand for that symbol, unless it is an own name in scope
 *   and its ladder row is not a `keyword`;
 * - a number, string, boolean or `()` — no demand;
 * - a **form**, a pair, read by its head below.
 *
 * A **binder** is a symbol in a position that names something: a definition's
 * name, a parameter, a `let` name. A binder is never a demand. A datum that
 * sits where a binder belongs but is not a symbol — `5` in `(define 5 1)`, `1`
 * in `(lambda (1 x) x)` — binds nothing and is not walked.
 *
 * **Forms.** Parts are read positionally from the form's proper-list spine; a
 * part that is missing is skipped. An improper tail — on a form's spine, a
 * list of bindings or a clause — is never walked and never counted; on a
 * parameter list, a symbol tail binds (below) and any other is not walked.
 * Where the head is a symbol whose ladder row is a `keyword` — whatever
 * the program binds — the head is a demand and the form is read by its keyword:
 * - `quote` — no other part is walked;
 * - `define` whose second part is a symbol — that symbol is a binder; every
 *   later part is walked as code;
 * - `define` whose second part is a pair, the header — the header's car is the
 *   binder of the name, its cdr the parameters, and the later parts a body;
 * - `define` whose second part is anything else — that part binds nothing and
 *   is not walked; every later part is walked as code;
 * - `lambda` — the second part is the parameters, the later parts a body;
 * - `let` whose second part is a list of bindings, a pair or `()` — each
 *   binding that is a pair binds its car, and every later datum of that
 *   binding is walked as code outside the `let`; a binding that is not a pair
 *   binds nothing and is not walked; the later parts are a body, in which the
 *   bindings' names are in scope;
 * - `let` whose second part is a symbol — a demand for the structure
 *   `named let`, which no level admits, anchored at that symbol, which is a
 *   binder in the body; the third part is read as the bindings above — not
 *   walked where it is neither a pair nor `()` — and the later parts are a
 *   body;
 * - `let` whose second part is anything else — that part is not walked, and
 *   the later parts are a body;
 * - `set!` — the second part is not walked; every later part is walked as code;
 * - `cond` — each later part is a clause. A clause that is a pair has its car,
 *   its test, walked as code — `else` there is a demand like any keyword
 *   symbol — and the clause's later datums are walked as code and, where
 *   there are more than one, are a demand for the structure
 *   `a body of several expressions`, anchored at the clause's cdr, the pair
 *   that holds them all. A clause that is not a pair is skipped: it is not
 *   walked and adds no demand;
 * - any other keyword — every later part is walked as code.
 *
 * Any other form is an application: its head and every later part are walked
 * as code.
 *
 * **Parameters.** A symbol binds all the arguments; a list binds each of its
 * symbols, and any other element binds nothing and is not walked; a list
 * ending in a symbol binds the same, and the tail. A symbol,
 * or a list ending in one, is also a demand for the structure
 * `dotted-tail parameters`, anchored at the parameters datum — a `lambda`'s
 * second part, or a header's cdr.
 *
 * **Bodies.** A body is the parts after a procedure's parameters or a `let`'s
 * bindings. Its leading parts that are `define` forms are walked as code first;
 * where the expressions after them are more than one, they are a demand for the
 * structure `a body of several expressions`, anchored at the pair whose car is
 * the first of them — the rest of the body, which spans every one — and are
 * then walked as code. The program's top level is not a body: any number
 * of top-level datums is no demand.
 *
 * **Scope.** A `define` form that is a top-level datum binds its name over the
 * whole program; one that is a part of a body binds it over the whole body; one
 * anywhere else — inside a `begin`, an `if` or a call — binds it nowhere.
 * Parameters and `let` names are in scope over their body. A procedure
 * definition's own name is in scope in its body, since the scope it is bound
 * in encloses that body. An inner binding of a name shadows nothing of the
 * outer: both are own names.
 *
 * **Each demand** is a feature, the path of the datum it is anchored to — a
 * symbol's own path, or a structure's anchor above — and the level the ladder
 * gives its feature, or `null` where the ladder has no row for it. Every
 * occurrence is a demand of its own. They are listed in the pre-order of their
 * anchors — a pair before its car, its car before its cdr — which is source
 * order. The list and every demand in it are frozen, and the datums it was
 * handed are neither frozen nor mutated.
 *
 * A read program is always walked: nothing here throws on the datums of a
 * successful read.
 */
export default function collectDemands(
	_facts: Pick<LevelFacts, 'datums'>,
): readonly Demand[] {
	throw new Error('not implemented');
}
