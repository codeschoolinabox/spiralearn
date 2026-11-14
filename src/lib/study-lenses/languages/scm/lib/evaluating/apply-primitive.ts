import allocatePair from './allocate-pair.js';
import type HeapPair from './types/heap-pair.js';
import type Heap from './types/heap.js';
import type NumberValue from './types/number-value.js';
import type PairReference from './types/pair-reference.js';
import type PrimitiveFailure from './types/primitive-failure.js';
import type PrimitiveName from './types/primitive-name.js';
import type PrimitiveOutcome from './types/primitive-outcome.js';
import type Value from './types/value.js';

type Handler = <TProcedure>(
	name: PrimitiveName,
	operands: readonly Value<TProcedure>[],
	heap: Heap<TProcedure>,
) => PrimitiveOutcome<TProcedure>;

type Unary = <TProcedure>(
	name: PrimitiveName,
	first: Value<TProcedure>,
	heap: Heap<TProcedure>,
) => PrimitiveOutcome<TProcedure>;

type Binary = <TProcedure>(
	name: PrimitiveName,
	first: Value<TProcedure>,
	second: Value<TProcedure>,
	heap: Heap<TProcedure>,
) => PrimitiveOutcome<TProcedure>;

/** What a number step gives: a number, or the kind of failure it hit. */
type Step = NumberValue | 'division-by-zero' | 'exact-rational';

/** The fields of a value, read by name. */
type Fields = Readonly<Record<string, unknown>>;

/** How two numbers order; `null` where NaN leaves them unordered. */
type Order = -1 | 0 | 1 | null;

/**
 * Apply a primitive to its arguments, reading and writing the heap.
 *
 * @remarks
 * Each primitive answers as MIT Scheme 12.1 does, within the values the shelf
 * models. Checks run in this order: the number of arguments, then each
 * argument's type, left to right — for arithmetic, every argument before any
 * is computed with — and the first that fails is the outcome. Stated limit:
 * MIT computes as it checks, so where a call holds two errors, or `*` meets an
 * exact 0 before a non-number (`(* 0 'a)` is `0` in MIT), its kind can differ
 * from MIT's; and MIT reports `remainder` by zero as a range error, where the
 * shelf says `division-by-zero`.
 *
 * **Failures.** A learner's error is `{ ok: false }` with one of four kinds,
 * never a throw: `arity` (the wrong number of arguments), `wrong-type` (an
 * argument the primitive cannot take), `division-by-zero`, `exact-rational`.
 * Every failure's message begins with the primitive's name and `": "`. A
 * value the shelf does not know — a machine's compound procedure — is a value
 * whose `type` is none of the shelf's tags: not a number, a pair, a symbol,
 * nor anything a predicate asks about.
 *
 * **Numbers.** "Exact" is an exact integer and "inexact" an inexact real.
 * Arithmetic is built from one **step** on two numbers. A step on two exact
 * numbers is exact. A step with an inexact operand takes an exact one as its
 * nearest double (an exact integer too large for a double is an infinity of
 * its sign) and is IEEE 754's, infinities and NaN included, but for the
 * exact-zero cases below.
 *
 * - **add** and **subtract** — the sum, the difference.
 * - **multiply** — the product; an exact 0 and a finite inexact make exact 0
 *   (`(* 0 1.5)` is `0`, while `(* 0. 5)` is `0.` and `(* 0 +inf.0)` NaN).
 * - **divide** — exact by exact: a divisor of 0 is `division-by-zero`; a
 *   quotient that is not an integer is `exact-rational` (the shelf models no
 *   rationals); otherwise the exact quotient. Exact 0 by an inexact that is not
 *   NaN is exact 0 (`(/ 0 2.)`, `(/ 0 0.)`, `(/ 0 +inf.0)`). Otherwise IEEE's
 *   (`(/ 1. 0)` is `+inf.0`, `(/ 0. 0.)` NaN).
 *
 * The primitives:
 *
 * - `+` (any number of arguments) — none is exact 0; one is that argument
 *   (`(+ -0.)` is `-0.`); more are added left to right, a step at a time, so
 *   a sum stays exact until it meets an inexact operand
 *   (`(+ 1 9007199254740992 1 0.)` is `9007199254740994.`).
 * - `*` (any number) — none is exact 1; one is that argument; more are
 *   multiplied left to right, a step at a time (`(* 0 1e308 10.)` is `0`,
 *   `(* 1e308 10. 0)` NaN).
 * - `-` (one or more) — one is its negation (`(- 0.)` is `-0.`); more are the
 *   first minus the sum of the rest, that sum taken as `+` takes it
 *   (`(- 1 9007199254740992 1 0.)` is `-9007199254740991.`).
 * - `/` (one or more) — one is exact 1 divided by it (`(/ 0)` is
 *   `division-by-zero`, `(/ 2)` `exact-rational`, `(/ 0.)` `+inf.0`); more are
 *   the first divided by the product of the rest, that product taken as `*`
 *   takes it (`(/ 5 0 2.)` is `division-by-zero`, the product being exact 0;
 *   `(/ 1. 2 0)` is `+inf.0`; `(/ 6 4 2.)` is `.75`).
 * - `remainder` (two) — each argument an integer: exact, or inexact with an
 *   integral finite value; anything else is `wrong-type`. A divisor of zero,
 *   exact or inexact, is `division-by-zero`. The result has the dividend's
 *   sign (`(remainder -7 2)` is `-1`, `(remainder 7 -2)` is `1`), a zero result
 *   is positive zero (`(remainder -6. 3)` is `0.`), and it is computed on the
 *   two integers' exact values — exact when both are exact, inexact when
 *   either is (`(remainder 1152921504606846977 4.)` is `1.`).
 *
 * **Comparisons** — `=`, `<`, `>`, `<=`, `>=`, any number of arguments. With
 * none, `#t`; with one, `#t` once it is a number. With more, each adjacent
 * pair is compared left to right: both of the pair must be numbers, and the
 * first pair that does not hold answers `#f` at once, its later arguments
 * unchecked (`(< 2 1 'a)` is `#f`, `(< 1 'a)` is `wrong-type`). An exact and an
 * inexact number compare by their mathematical values, the exact one never
 * rounded (`(= 9007199254740993 9007199254740992.)` is `#f`). NaN is neither
 * equal to, less than nor greater than any number.
 *
 * **Logic** — `not` (one): `#t` for `#f`, `#f` for every other value.
 *
 * **Pairs and lists:**
 * - `cons` (two) — a new cell holding the two, made with
 *   [`allocate-pair.ts`](./allocate-pair.ts).
 * - `car`, `cdr` (one) — the pair's car or cdr; a non-pair is `wrong-type`.
 * - `cadr`, `caddr`, `cadddr` (one) — `car` of one, two, three `cdr`s; any
 *   step whose value is not a pair is `wrong-type` (`(cadr '(1))`,
 *   `(cadr '(1 . 2))`).
 * - `list` (any number) — a new proper list of the arguments in order, one new
 *   cell each, the last argument's cell made first; `(list)` is the empty list.
 *
 * **Predicates** (one argument each) — `null?` the empty list; `pair?` a pair;
 * `number?` an exact or inexact number; `symbol?` a symbol.
 *
 * **`eq?`** (two) — `#f` for two values of different types. Otherwise: two
 * symbols with one name, two booleans of one truth value, two empty lists, two
 * unspecified values, two pairs with one id, two primitives with one name, two
 * exact integers of one value; an inexact real, a string or a machine's
 * procedure only with the very same value object. Stated limits: MIT answers
 * `#t` for exact integers only while they are small, and two strings or reals
 * written alike are told apart here by object, as MIT tells them apart by
 * allocation.
 *
 * **Mutation** — `set-car!`, `set-cdr!` (two): the first a pair, else
 * `wrong-type`; the pair's cell is replaced, at its id, by a new frozen cell
 * holding the second argument as its car or cdr and the other slot as it was —
 * the old cell is not changed — and the value is the unspecified value. Every
 * reference to the pair names it by id, so each sees the write.
 *
 * **The heap.** Only `cons` and `list` allocate, and only `set-car!` and
 * `set-cdr!` replace a cell; no other primitive touches the heap, and a failure
 * leaves it as it was. No argument value is changed.
 *
 * The outcome, its failure and every value and cell it builds are frozen; a
 * value it was handed or read from a cell is returned as it is, so the outcome
 * is deep-frozen when its operands are ([`README.md`](./README.md) § Stated
 * limits).
 */
export default function applyPrimitive<TProcedure>(
	name: PrimitiveName,
	operands: readonly Value<TProcedure>[],
	heap: Heap<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	return HANDLERS[name](name, operands, heap);
}

const AT_LEAST_ONE = 'at least 1 argument';
const EMPTY_LIST_TAG = 'empty-list';
const INEXACT_REAL = 'inexact-real';
const EXACT_INTEGER = 'exact-integer';
const DIVISION_BY_ZERO_KIND = 'division-by-zero';
const A_NUMBER = 'a number';
const A_PAIR = 'a pair';
const DIVISION_BY_ZERO = 'division by zero';
/** The kinds of value `eq?` tells apart by content; every other kind, by object. */
const BY_CONTENT: ReadonlySet<unknown> = new Set([
	EXACT_INTEGER,
	'symbol',
	'boolean',
	'pair',
	'primitive',
	EMPTY_LIST_TAG,
	'unspecified',
]);
const TRUE = Object.freeze({ type: 'boolean', value: true } as const);
const FALSE = Object.freeze({ type: 'boolean', value: false } as const);
const EMPTY_LIST = Object.freeze({ type: EMPTY_LIST_TAG } as const);
const UNSPECIFIED = Object.freeze({ type: 'unspecified' } as const);

const HANDLERS: Readonly<Record<PrimitiveName, Handler>> = Object.freeze<
	Record<PrimitiveName, Handler>
>({
	'+': arithmetic(plus),
	'-': arithmetic(minus),
	'*': arithmetic(times),
	'/': arithmetic(divide),
	remainder: binary(remainder),
	'=': comparison(isEqual),
	'<': comparison(isLess),
	'>': comparison(isGreater),
	'<=': comparison(isLessOrEqual),
	'>=': comparison(isGreaterOrEqual),
	not: unary(not),
	cons: binary(cons),
	car: unary(readCar),
	cdr: unary(readCdr),
	cadr: unary(cxr(1)),
	caddr: unary(cxr(2)),
	cadddr: unary(cxr(3)),
	list,
	'null?': unary(predicate(isEmptyList)),
	'pair?': unary(predicate(isPair)),
	'number?': unary(predicate(isNumber)),
	'symbol?': unary(predicate(isSymbol)),
	'eq?': binary(eq),
	'set-car!': binary(setSlot('car')),
	'set-cdr!': binary(setSlot('cdr')),
});

// Outcomes and failures

function ok<TProcedure>(
	value: Value<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	return Object.freeze({ ok: true, value } as const);
}

function failure(
	kind: PrimitiveFailure['kind'],
	name: PrimitiveName,
	detail: string,
): PrimitiveOutcome<never> {
	return Object.freeze({
		ok: false,
		failure: Object.freeze({ kind, message: `${name}: ${detail}` }),
	} as const);
}

function arityFailure(
	name: PrimitiveName,
	expected: string,
	count: number,
): PrimitiveOutcome<never> {
	return failure('arity', name, `expected ${expected}, got ${count}`);
}

function wrongType(
	name: PrimitiveName,
	position: number,
	expected: string,
): PrimitiveOutcome<never> {
	return failure('wrong-type', name, `argument ${position} is not ${expected}`);
}

function bool(truth: boolean): Value {
	return truth ? TRUE : FALSE;
}

// Reading a value's tag. A machine's compound procedure is a value of a type
// the shelf does not know, so a tag is read, never assumed.

function tagOf(value: unknown): unknown {
	// WHY the cast: every shelf value is an object, and a machine's procedure
	// is assumed one (`TProcedure` is unconstrained) of unknown shape, so the
	// tag is read as `unknown` and compared, never trusted.
	return (value as { readonly type?: unknown }).type;
}

function isNumber(value: unknown): value is NumberValue {
	return isExactInteger(value) || tagOf(value) === INEXACT_REAL;
}

function isNotNumber(value: unknown): boolean {
	return !isNumber(value);
}

function isExactInteger(
	value: unknown,
): value is { readonly type: 'exact-integer'; readonly value: bigint } {
	return tagOf(value) === EXACT_INTEGER;
}

function isPair(value: unknown): value is PairReference {
	return tagOf(value) === 'pair';
}

function isSymbol(
	value: unknown,
): value is { readonly type: 'symbol'; readonly name: string } {
	return tagOf(value) === 'symbol';
}

function isBoolean(
	value: unknown,
): value is { readonly type: 'boolean'; readonly value: boolean } {
	return tagOf(value) === 'boolean';
}

function isEmptyList(value: unknown): boolean {
	return tagOf(value) === EMPTY_LIST_TAG;
}

// Handler shapes: each checks its own arity, then runs.

function hasOne<TProcedure>(
	operands: readonly Value<TProcedure>[],
): operands is readonly [Value<TProcedure>] {
	return operands.length === 1;
}

function hasTwo<TProcedure>(
	operands: readonly Value<TProcedure>[],
): operands is readonly [Value<TProcedure>, Value<TProcedure>] {
	return operands.length === 2;
}

function unary(run: Unary): Handler {
	return function applyUnary<TProcedure>(
		name: PrimitiveName,
		operands: readonly Value<TProcedure>[],
		heap: Heap<TProcedure>,
	): PrimitiveOutcome<TProcedure> {
		return hasOne(operands)
			? run(name, operands[0], heap)
			: arityFailure(name, '1 argument', operands.length);
	};
}

function binary(run: Binary): Handler {
	return function applyBinary<TProcedure>(
		name: PrimitiveName,
		operands: readonly Value<TProcedure>[],
		heap: Heap<TProcedure>,
	): PrimitiveOutcome<TProcedure> {
		return hasTwo(operands)
			? run(name, operands[0], operands[1], heap)
			: arityFailure(name, '2 arguments', operands.length);
	};
}

function allNumbers<TProcedure>(
	operands: readonly Value<TProcedure>[],
): operands is readonly NumberValue[] {
	return operands.every((value) => isNumber(value));
}

function arithmetic(
	compute: (
		name: PrimitiveName,
		numbers: readonly NumberValue[],
	) => PrimitiveOutcome<never>,
): Handler {
	return function applyArithmetic<TProcedure>(
		name: PrimitiveName,
		operands: readonly Value<TProcedure>[],
	): PrimitiveOutcome<TProcedure> {
		return allNumbers(operands)
			? compute(name, operands)
			: wrongType(
					name,
					operands.findIndex((value) => isNotNumber(value)) + 1,
					A_NUMBER,
				);
	};
}

// Arithmetic

function toDouble(number: NumberValue): number {
	return Number(number.value);
}

function exactValue(value: bigint): NumberValue {
	return Object.freeze({ type: EXACT_INTEGER, value } as const);
}

function inexactValue(value: number): NumberValue {
	return Object.freeze({ type: INEXACT_REAL, value } as const);
}

function isExactZero(number: NumberValue): boolean {
	return number.value === 0n;
}

function isFiniteInexact(number: NumberValue): boolean {
	return Number.isFinite(number.value);
}

function addStep(a: NumberValue, b: NumberValue): NumberValue {
	return a.type === EXACT_INTEGER && b.type === EXACT_INTEGER
		? exactValue(a.value + b.value)
		: inexactValue(toDouble(a) + toDouble(b));
}

function subtractStep(a: NumberValue, b: NumberValue): NumberValue {
	return a.type === EXACT_INTEGER && b.type === EXACT_INTEGER
		? exactValue(a.value - b.value)
		: inexactValue(toDouble(a) - toDouble(b));
}

function multiplyStep(a: NumberValue, b: NumberValue): NumberValue {
	if (a.type === EXACT_INTEGER && b.type === EXACT_INTEGER) {
		return exactValue(a.value * b.value);
	}
	if (isExactZero(a) && isFiniteInexact(b)) return a;
	if (isExactZero(b) && isFiniteInexact(a)) return b;
	return inexactValue(toDouble(a) * toDouble(b));
}

function divideStep(a: NumberValue, b: NumberValue): Step {
	if (a.type === EXACT_INTEGER && b.type === EXACT_INTEGER) {
		if (b.value === 0n) return DIVISION_BY_ZERO_KIND;
		return a.value % b.value === 0n
			? exactValue(a.value / b.value)
			: 'exact-rational';
	}
	if (isExactZero(a) && !Number.isNaN(toDouble(b))) return a;
	return inexactValue(toDouble(a) / toDouble(b));
}

function stepOutcome(name: PrimitiveName, step: Step): PrimitiveOutcome<never> {
	if (step === DIVISION_BY_ZERO_KIND)
		return failure(step, name, DIVISION_BY_ZERO);
	if (step === 'exact-rational') {
		return failure(
			step,
			name,
			'the quotient is not an integer, and the shelf models no rationals',
		);
	}
	return ok(step);
}

type NonEmptyNumbers = readonly [NumberValue, ...NumberValue[]];

function isNonEmpty(
	numbers: readonly NumberValue[],
): numbers is NonEmptyNumbers {
	return numbers.length > 0;
}

/** Combine a run of numbers left to right, a step at a time. */
function combine(
	numbers: NonEmptyNumbers,
	step: (a: NumberValue, b: NumberValue) => NumberValue,
): NumberValue {
	const [first, ...rest] = numbers;
	let total = first;
	for (const next of rest) total = step(total, next);
	return total;
}

function plus(
	_name: PrimitiveName,
	numbers: readonly NumberValue[],
): PrimitiveOutcome<never> {
	return ok(isNonEmpty(numbers) ? combine(numbers, addStep) : exactValue(0n));
}

function times(
	_name: PrimitiveName,
	numbers: readonly NumberValue[],
): PrimitiveOutcome<never> {
	return ok(
		isNonEmpty(numbers) ? combine(numbers, multiplyStep) : exactValue(1n),
	);
}

function minus(
	name: PrimitiveName,
	numbers: readonly NumberValue[],
): PrimitiveOutcome<never> {
	if (!isNonEmpty(numbers)) return arityFailure(name, AT_LEAST_ONE, 0);
	const [first, ...rest] = numbers;
	if (!isNonEmpty(rest)) {
		return ok(
			first.type === EXACT_INTEGER
				? exactValue(-first.value)
				: inexactValue(-first.value),
		);
	}
	return ok(subtractStep(first, combine(rest, addStep)));
}

function divide(
	name: PrimitiveName,
	numbers: readonly NumberValue[],
): PrimitiveOutcome<never> {
	if (!isNonEmpty(numbers)) return arityFailure(name, AT_LEAST_ONE, 0);
	const [first, ...rest] = numbers;
	return stepOutcome(
		name,
		isNonEmpty(rest)
			? divideStep(first, combine(rest, multiplyStep))
			: divideStep(exactValue(1n), first),
	);
}

function integerOf(value: unknown): bigint | undefined {
	if (!isNumber(value)) return undefined;
	if (isExactInteger(value)) return value.value;
	return Number.isInteger(value.value) ? BigInt(value.value) : undefined;
}

function remainder<TProcedure>(
	name: PrimitiveName,
	first: Value<TProcedure>,
	second: Value<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	const dividend = integerOf(first);
	const divisor = integerOf(second);
	if (dividend === undefined) return wrongType(name, 1, 'an integer');
	if (divisor === undefined) return wrongType(name, 2, 'an integer');
	if (divisor === 0n)
		return failure(DIVISION_BY_ZERO_KIND, name, DIVISION_BY_ZERO);
	const result = dividend % divisor;
	return ok(
		isExactInteger(first) && isExactInteger(second)
			? exactValue(result)
			: inexactValue(Number(result)),
	);
}

// Comparisons

/** Mixed bigint and double comparison is exact in JavaScript: never rounded. */
function orderOf(a: NumberValue, b: NumberValue): Order {
	if (a.value < b.value) return -1;
	if (a.value > b.value) return 1;
	return Number.isNaN(a.value) || Number.isNaN(b.value) ? null : 0;
}

function isEqual(order: Order): boolean {
	return order === 0;
}

function isLess(order: Order): boolean {
	return order === -1;
}

function isGreater(order: Order): boolean {
	return order === 1;
}

function isLessOrEqual(order: Order): boolean {
	return order === -1 || order === 0;
}

function isGreaterOrEqual(order: Order): boolean {
	return order === 1 || order === 0;
}

function comparison(holds: (order: Order) => boolean): Handler {
	return function applyComparison<TProcedure>(
		name: PrimitiveName,
		operands: readonly Value<TProcedure>[],
	): PrimitiveOutcome<TProcedure> {
		const [first, ...rest] = operands;
		if (first === undefined) return ok(TRUE);
		if (!isNumber(first)) return wrongType(name, 1, A_NUMBER);
		let left: NumberValue = first;
		for (const [offset, right] of rest.entries()) {
			if (!isNumber(right)) return wrongType(name, offset + 2, A_NUMBER);
			if (!holds(orderOf(left, right))) return ok(FALSE);
			left = right;
		}
		return ok(TRUE);
	};
}

// Logic, predicates and eq?

function not<TProcedure>(
	_name: PrimitiveName,
	value: Value<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	return ok(bool(isBoolean(value) && !value.value));
}

function predicate(test: (value: unknown) => boolean): Unary {
	return function applyPredicate<TProcedure>(
		_name: PrimitiveName,
		value: Value<TProcedure>,
	): PrimitiveOutcome<TProcedure> {
		return ok(bool(test(value)));
	};
}

function eq<TProcedure>(
	_name: PrimitiveName,
	a: Value<TProcedure>,
	b: Value<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	return ok(bool(isSameValue(a, b)));
}

function isSameValue(a: unknown, b: unknown): boolean {
	// WHY the casts: a tag in BY_CONTENT names a shelf value that is a plain
	// object of fields (a pair reference included); `type` is one of `a`'s
	// fields, so a `b` of another kind fails on it.
	return (
		a === b ||
		(BY_CONTENT.has(tagOf(a)) && sameFields(a as Fields, b as Fields))
	);
}

function sameFields(a: Fields, b: Fields): boolean {
	return Object.entries(a).every(([key, field]) => b[key] === field);
}

// Pairs and lists

function cellOf<TProcedure>(
	heap: Heap<TProcedure>,
	value: Value<TProcedure>,
): HeapPair<TProcedure> | undefined {
	return isPair(value) ? heap[value.id] : undefined;
}

function cons<TProcedure>(
	_name: PrimitiveName,
	car: Value<TProcedure>,
	cdr: Value<TProcedure>,
	heap: Heap<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	return ok(allocatePair(heap, car, cdr));
}

function readCar<TProcedure>(
	name: PrimitiveName,
	value: Value<TProcedure>,
	heap: Heap<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	const cell = cellOf(heap, value);
	return cell === undefined ? wrongType(name, 1, A_PAIR) : ok(cell.car);
}

function readCdr<TProcedure>(
	name: PrimitiveName,
	value: Value<TProcedure>,
	heap: Heap<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	const cell = cellOf(heap, value);
	return cell === undefined ? wrongType(name, 1, A_PAIR) : ok(cell.cdr);
}

/** `car` of `cdrs` `cdr`s: `cadr` is one, `caddr` two, `cadddr` three. */
function cxr(cdrs: number): Unary {
	return function walk<TProcedure>(
		name: PrimitiveName,
		value: Value<TProcedure>,
		heap: Heap<TProcedure>,
	): PrimitiveOutcome<TProcedure> {
		let current = value;
		for (let step = 0; step <= cdrs; step += 1) {
			const cell = cellOf(heap, current);
			if (cell === undefined) return wrongType(name, 1, 'a list long enough');
			current = step === cdrs ? cell.car : cell.cdr;
		}
		return ok(current);
	};
}

function list<TProcedure>(
	_name: PrimitiveName,
	operands: readonly Value<TProcedure>[],
	heap: Heap<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	let tail: Value<TProcedure> = EMPTY_LIST;
	for (const head of operands.toReversed())
		tail = allocatePair(heap, head, tail);
	return ok(tail);
}

function setSlot(slot: 'car' | 'cdr'): Binary {
	return function write<TProcedure>(
		name: PrimitiveName,
		target: Value<TProcedure>,
		value: Value<TProcedure>,
		heap: Heap<TProcedure>,
	): PrimitiveOutcome<TProcedure> {
		const cell = cellOf(heap, target);
		if (cell === undefined) return wrongType(name, 1, A_PAIR);
		// WHY the cast: `cellOf` finds a cell only for a pair reference, so `target` is one.
		const { id } = target as PairReference;
		// eslint-disable-next-line functional/immutable-data -- set-car! and set-cdr! replace a heap cell, the shelf's one mutable thing (DOCS.md § Structural constraints)
		heap[id] = Object.freeze({ ...cell, [slot]: value });
		return ok(UNSPECIFIED);
	};
}
