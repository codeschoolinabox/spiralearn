import type Heap from './types/heap.js';
import type PrimitiveName from './types/primitive-name.js';
import type PrimitiveOutcome from './types/primitive-outcome.js';
import type Value from './types/value.js';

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
 * `wrong-type`; the cell's car or cdr is written with the second argument, and
 * the value is the unspecified value.
 *
 * **The heap.** Only `cons` and `list` allocate, and only `set-car!` and
 * `set-cdr!` write a cell; no other primitive touches the heap, and a failure
 * leaves it as it was. No argument value is changed.
 */
export default function applyPrimitive<TProcedure>(
	_name: PrimitiveName,
	_arguments: readonly Value<TProcedure>[],
	_heap: Heap<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
