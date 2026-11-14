<!-- cspell:ignore datums cadddr -->

# scm/lib/evaluating

The data Scheme's evaluators compute with: values, the heap their pairs live on,
the procedures the language supplies, and the printer that writes a value as
Scheme does. It holds data and the operations on it — no step rules and no
events. How a program runs is each evaluator's machine; this shelf is what every
machine computes with, so two evaluators that run one program compute the same
values and print them the same way.

## What lives here

```text
evaluating/
  README.md             this file
  DOCS.md               the architectural sketch
  types/                the value domain, the heap, the primitives' names and outcomes
  parse-number.ts       a number atom into its value
  allocate-pair.ts      a new pair on the heap
  quote-datum.ts        a quoted datum into the value it denotes
  is-primitive-name.ts  whether a name is one the shelf supplies
  apply-primitive.ts    a primitive applied to its arguments
  write-value.ts        a value as Scheme's write prints it
```

## What crosses the boundary

In: the reader's atoms and datums, from [`../reading/`](../reading/README.md);
values a machine hands back; a run's heap. Out: values, failures as data, and
text.

Not here: compound procedures — each model's procedure is its own, so a value is
generic in it (`Value<TProcedure>`) — and `apply`, `force`, `delay`, which need
a machine to run what they are given. Nothing here evaluates an expression.

## The values

- **Numbers** — exact integers of any magnitude, and inexact reals. An exact
  integer division that does not come out even has a rational value in Scheme,
  which the shelf does not model: it fails, saying so, rather than answer with a
  value that would disagree with Scheme's.
- **Booleans**, **strings**, **symbols**, **the empty list**, and **the
  unspecified value** — what a form returns where Scheme leaves the value
  unspecified.
- **Pairs**, by identity: a pair value is a reference into the run's heap, so
  `eq?` on two pairs asks whether they are one cell, and a structure that
  `set-cdr!` makes circular is still a finite value.
- **Primitive procedures**, by the name they are bound to.

## The primitives

The procedures the language supplies to every program, by family:

- arithmetic: `+ - * / remainder`
- comparison: `= < > <= >=`
- logic: `not`
- pairs and lists: `cons car cdr cadr caddr cadddr list`
- predicates: `null? pair? number? symbol? eq?`
- mutation: `set-car! set-cdr!`

How each one answers — its arity, the types it takes, exact and inexact
arithmetic, the failures — is [`apply-primitive.ts`](./apply-primitive.ts)'s
rule.

`abs` is not among them, as the language's levels have it: a program that uses
`abs` defines it. A program may define a procedure of the same name as a
primitive, and then its own is the one it calls. Every name a corpus program
uses without defining it is one of these, or a form, or `apply` or `force`.

## The printer

`write` prints a value the way MIT Scheme 12.1 prints it, within the stated
limits below, because the corpus's value lines are checked against MIT Scheme.
The exact rules — numbers, strings and their escapes, lists and their tails —
are [`write-value.ts`](./write-value.ts)'s. A compound procedure is written as
its machine describes it: the shelf knows no machine, and the form of the
description is the machine's.

## Stated limits

- No rationals, characters or vectors: the reader refuses their syntax, and the
  shelf has no values for them.
- `eq?` is exact on symbols, booleans, the empty list, the unspecified value,
  pairs and primitives. Two exact integers of one value are `eq?` here; MIT
  answers so only for small ones. Two reals or strings are `eq?` only as one
  value object, as MIT tells them apart by allocation.
- Where a call holds two errors, its failure's kind can differ from MIT's; where
  `*` meets an exact 0 before a non-number the outcome differs (`(* 0 'a)` is
  `0` in MIT, `wrong-type` here); `remainder` by zero is `division-by-zero`,
  where MIT reports a range error.
- A primitive is written `#[compiled-procedure <name>]`; MIT's text names an
  address.
- An inexact real is written with JavaScript's shortest digits, where MIT's
  differ for about one double in 280 and for subnormals; NaN is written
  `+nan.0`, whatever its sign.
- MIT escapes some non-printing characters in a string that the printer writes
  as they are: unassigned, private-use and format characters.
- The printer does not detect a circular structure.
- MIT folds a symbol to lower case under `--eval` (`'Foo` is written `foo`); the
  printer writes the reader's text. No corpus program quotes a mixed-case
  symbol.
- What a function here returns is deep-frozen whenever what it was handed is —
  and every value the shelf makes is. A function freezes each object it builds
  into what it returns — a value, a pair reference, a heap cell, a primitive's
  outcome and its failure — one level, as it builds it, and all it embeds is one
  of those or a value it was handed. So nothing is walked to freeze a result, at
  any depth, and a handed value is shared as itself, never frozen again or
  copied: it keeps its identity, and `eq?` on it is unchanged. The package
  clones an object a caller owns before freezing it (`cloneAndFreeze`), which
  would break that identity, so it is not used here; nor is its recursive
  `freezeInPlace`, which recurses on a value's depth and walks again what is
  already frozen. A machine's own procedure value is opaque to the shelf: it is
  as frozen as that machine makes it. A value a caller builds by hand is the
  caller's: no function freezes it.
- The run's heap array is the one mutable thing. A pair is allocated by
  appending a frozen cell, and `set-car!` and `set-cdr!` put a new frozen cell
  at the pair's id; a value names a pair only by its id, so a write is seen
  through every reference to the pair, and what goes in with `cons` comes out of
  `car` as the same object.
- The module's lookup tables are frozen. Its `Set` constants are not — a frozen
  `Set` can still change — though the package's conventions (§ 13) keep a `Set`
  to data used and discarded in one pass: they live as long as the module, but
  no function returns one or lets a caller reach it.

## Glossary

- **value** — what an expression evaluates to. Generic in the machine's compound
  procedure.
- **heap** — every pair one run has allocated, indexed by id; owned by that run.
- **pair reference** — a pair value: its heap id.
- **primitive** — a procedure the shelf supplies, named by its binding.
- **failure** — why a primitive could not answer: wrong arity, a wrong type, a
  division by zero, or an exact rational.
- **write** — the printed form of a value, as MIT Scheme's `write` gives it,
  within the stated limits.

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme shelf.
- The sketch: [`DOCS.md`](./DOCS.md).
- The evaluators that compute with it:
  [`../../evaluators/`](../../evaluators/README.md).
