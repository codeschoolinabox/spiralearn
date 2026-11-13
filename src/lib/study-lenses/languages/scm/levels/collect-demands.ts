import freezeInPlace from '../../../lib/utils/freeze-in-place.js';
import isAtom from '../lib/reading/is-atom.js';
import isPair from '../lib/reading/is-pair.js';
import type { Datum, DatumPath, Pair } from '../lib/reading/types.js';

import LADDER from './ladder.js';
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
 * successful read nested within the call stack. A list's spine is walked by a
 * loop, so its length never deepens the call stack; each form of code inside
 * another deepens it by a few frames.
 */
export default function collectDemands(
	facts: Pick<LevelFacts, 'datums'>,
): readonly Demand[] {
	const scope = extend(
		new Set(),
		symbolNames(facts.datums.map((datum) => definedBinder(datum))),
	);
	return freezeInPlace(
		facts.datums.flatMap((datum, index) =>
			walkCode(datum, `$.${index}`, scope),
		),
	);
}

/** The own names in scope. */
type Scope = ReadonlySet<string>;

/** One part of a list: its datum, its own path, and the path of its pair. */
type Part = {
	readonly datum: Datum;
	readonly path: DatumPath;
	readonly pairPath: DatumPath;
};

function walkCode(datum: Datum, path: DatumPath, scope: Scope): Demand[] {
	if (isAtom(datum)) {
		return datum.k === 'symbol' && !isOwnName(datum.l, scope)
			? [demand(datum.l, path)]
			: [];
	}
	return isPair(datum) ? walkForm(datum, path, scope) : [];
}

function walkForm(form: Pair, path: DatumPath, scope: Scope): Demand[] {
	const head = symbolName(form[0]);
	if (head !== undefined && LADDER[head]?.kind === 'keyword') {
		return [
			demand(head, `${path}.0`),
			...walkKeywordForm(head, form, path, scope),
		];
	}
	return [
		...walkCode(form[0], `${path}.0`, scope),
		...walkAll(spineOf(form[1], `${path}.1`), scope),
	];
}

function walkKeywordForm(
	head: string,
	form: Pair,
	path: DatumPath,
	scope: Scope,
): Demand[] {
	if (head === 'quote') {
		return [];
	}
	const parts = spineOf(form[1], `${path}.1`);
	if (head === 'define') {
		return walkDefine(parts, scope);
	}
	if (head === 'lambda') {
		return walkLambda(parts, scope);
	}
	if (head === 'let') {
		return walkLet(parts, scope);
	}
	if (head === 'cond') {
		return parts.flatMap((clause) => walkClause(clause, scope));
	}
	if (head === 'set!') {
		return walkAll(parts.slice(1), scope);
	}
	return walkAll(parts, scope);
}

function walkDefine(parts: readonly Part[], scope: Scope): Demand[] {
	const [target, ...later] = parts;
	if (target === undefined) {
		return [];
	}
	if (isPair(target.datum)) {
		return walkProcedure(target.datum[1], `${target.path}.1`, later, scope);
	}
	return walkAll(later, scope);
}

function walkLambda(parts: readonly Part[], scope: Scope): Demand[] {
	const [parameters, ...body] = parts;
	if (parameters === undefined) {
		return [];
	}
	return walkProcedure(parameters.datum, parameters.path, body, scope);
}

function walkProcedure(
	parameters: Datum,
	parametersPath: DatumPath,
	body: readonly Part[],
	scope: Scope,
): Demand[] {
	const end = spineEnd(parameters);
	const names = symbolNames([
		...spineOf(parameters, parametersPath).map((part) => part.datum),
		end,
	]);
	return [
		...(symbolName(end) === undefined
			? []
			: [demand('dotted-tail parameters', parametersPath)]),
		...walkBody(body, extend(scope, names)),
	];
}

function walkLet(parts: readonly Part[], scope: Scope): Demand[] {
	const [first, ...afterFirst] = parts;
	if (first === undefined) {
		return [];
	}
	const name = symbolName(first.datum);
	if (name === undefined) {
		return walkLetBindings(first, afterFirst, scope, scope);
	}
	const [bindings, ...body] = afterFirst;
	return [
		demand('named let', first.path),
		...walkLetBindings(bindings, body, scope, extend(scope, [name])),
	];
}

/** The bindings' values are walked in `outer`; the body in `inner` plus the names. */
function walkLetBindings(
	bindings: Part | undefined,
	body: readonly Part[],
	outer: Scope,
	inner: Scope,
): Demand[] {
	if (bindings === undefined) {
		return walkBody(body, inner);
	}
	const each = spineOf(bindings.datum, bindings.path);
	const names = symbolNames(
		each.map((binding) => (isPair(binding.datum) ? binding.datum[0] : null)),
	);
	const values = each.flatMap((binding) =>
		isPair(binding.datum)
			? walkAll(spineOf(binding.datum[1], `${binding.path}.1`), outer)
			: [],
	);
	return [...values, ...walkBody(body, extend(inner, names))];
}

function walkClause(clause: Part, scope: Scope): Demand[] {
	if (!isPair(clause.datum)) {
		return [];
	}
	const tailPath = `${clause.path}.1`;
	const expressions = spineOf(clause.datum[1], tailPath);
	return [
		...walkCode(clause.datum[0], `${clause.path}.0`, scope),
		...sequenceDemand(expressions),
		...walkAll(expressions, scope),
	];
}

function walkBody(parts: readonly Part[], scope: Scope): Demand[] {
	const inner = extend(
		scope,
		symbolNames(parts.map((part) => definedBinder(part.datum))),
	);
	const firstExpression = parts.findIndex((part) => !isDefineForm(part.datum));
	const split = firstExpression === -1 ? parts.length : firstExpression;
	const expressions = parts.slice(split);
	return [
		...walkAll(parts.slice(0, split), inner),
		...sequenceDemand(expressions),
		...walkAll(expressions, inner),
	];
}

/** One demand, anchored at the pair of the first expression, when there are several. */
function sequenceDemand(expressions: readonly Part[]): Demand[] {
	return expressions.length > 1
		? expressions
				.slice(0, 1)
				.map((first) => demand('a body of several expressions', first.pairPath))
		: [];
}

function walkAll(parts: readonly Part[], scope: Scope): Demand[] {
	return parts.flatMap((part) => walkCode(part.datum, part.path, scope));
}

/** What a `define` form binds: its name, or the name's header; else `()`. */
function definedBinder(datum: Datum): Datum {
	if (!isDefineForm(datum)) {
		return null;
	}
	const target = isPair(datum[1]) ? datum[1][0] : null;
	return isPair(target) ? target[0] : target;
}

function symbolNames(datums: readonly Datum[]): string[] {
	return datums
		.map((datum) => symbolName(datum))
		.filter((name): name is string => name !== undefined);
}

function extend(scope: Scope, names: readonly string[]): Scope {
	return new Set([...Array.from(scope), ...names]);
}

function isDefineForm(datum: Datum): datum is Pair {
	return isPair(datum) && symbolName(datum[0]) === 'define';
}

function isOwnName(name: string, scope: Scope): boolean {
	return scope.has(name) && LADDER[name]?.kind !== 'keyword';
}

function symbolName(datum: Datum): string | undefined {
	return isAtom(datum) && datum.k === 'symbol' ? datum.l : undefined;
}

function demand(feature: string, path: DatumPath): Demand {
	return { feature, path, admittingLevel: LADDER[feature]?.level ?? null };
}

/** The parts of a list's proper spine, an improper tail left out. */
function spineOf(list: Datum, listPath: DatumPath): readonly Part[] {
	const parts: Part[] = [];
	let cell = list;
	let cellPath = listPath;
	while (isPair(cell)) {
		/* eslint-disable-next-line functional/immutable-data -- local accumulator, never escapes until returned */
		parts.push({ datum: cell[0], path: `${cellPath}.0`, pairPath: cellPath });
		cell = cell[1];
		cellPath = `${cellPath}.1`;
	}
	return parts;
}

/** What a list's spine ends in: `null` for a proper list. */
function spineEnd(list: Datum): Datum {
	let cell = list;
	while (isPair(cell)) {
		cell = cell[1];
	}
	return cell;
}
