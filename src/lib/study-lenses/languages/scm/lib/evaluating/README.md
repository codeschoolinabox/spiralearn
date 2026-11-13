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

`abs` is not among them, as the language's levels have it: a program that uses
`abs` defines it. A program may define a procedure of the same name as a
primitive, and then its own is the one it calls. Every name a corpus program
uses without defining it is one of these, or a form, or `apply` or `force`.

## The printer

`write` prints a value the way MIT Scheme 12.1 prints it, because the corpus's
value lines are checked against MIT Scheme: exact integers in decimal; `#t` and
`#f`; a symbol by its name as written; a string in double quotes, with `"`, `\`
and a tab escaped as `\"`, `\\` and `\t`; lists in parentheses, an improper tail
after a dot; the unspecified value as `#!unspecific`; and inexact reals as MIT
writes them — no leading or trailing zero (`3.`, `.1`, `-.5`, `100.`),
`.0000001` for `1e-7`, `1e21` for `1e21`. A compound procedure is written in
MIT's form, `#[compound-procedure <id> <name>]` with the machine's own id; a
primitive as `#[compiled-procedure <name>]`, which is not MIT's text: MIT's
names an address.

## Stated limits

- No rationals, characters or vectors: the reader refuses their syntax, and the
  shelf has no values for them.
- `eq?` on two numbers or two strings is not modelled on any implementation's
  answer; it is exact on symbols, booleans, the empty list and pairs.
- The printer does not detect a circular structure.
- MIT folds a symbol to lower case under `--eval` (`'Foo` is written `foo`); the
  printer writes the reader's text. No corpus program quotes a mixed-case
  symbol.

## Glossary

- **value** — what an expression evaluates to. Generic in the machine's compound
  procedure.
- **heap** — every pair one run has allocated, indexed by id; owned by that run.
- **pair reference** — a pair value: its heap id.
- **primitive** — a procedure the shelf supplies, named by its binding.
- **failure** — why a primitive could not answer: wrong arity, a wrong type, a
  division by zero, or an exact rational.
- **write** — the printed form of a value, as MIT Scheme's `write` gives it.

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme shelf.
- The sketch: [`DOCS.md`](./DOCS.md).
- The evaluators that compute with it:
  [`../../evaluators/`](../../evaluators/README.md).
