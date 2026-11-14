<!-- cspell:ignore datums redex redexes -->

# The substitution machine

The notional machine of the substitution evaluator: SICP's substitution model
(§1.1.5), as the evaluator runs it. It is defined by its events — the moments
this machine has — and every lens that shows this evaluator draws from these
events and no others: a lens may show fewer, never others.
[README.md](./README.md) says what the evaluator is and states its contract;
[DOCS.md](./DOCS.md) constrains its structure; the machine it steps is
[`../../lib/substituting/`](../../lib/substituting/README.md).

This document is the evaluator's own, and the only account of this machine.
Scheme has no one machine its evaluators project: each semantic model is a
machine of its own, and the environment model's is another document with other
moments. **Pedagogy is not decided here.** This document says what the machine
does; lenses choose what to show.

## The machine at a glance

The machine holds one thing a learner watches: **the current expression**. A
program's top-level forms are taken up one at a time; each becomes the current
expression, and the machine rewrites it, one sub-expression at a time, until it
is a value. Nothing else a learner watches changes as it runs except the global
names a `define` binds. There is no environment, no frame, no variable that
changes value: a name means one thing for the whole run, which is exactly what
makes the model simple and exactly where it ends.

```text
(define (square x) (* x x))     define   square = a procedure
(square (+ 2 3))                form     (square (+ 2 3))
                                rewrite  (+ 2 3)        → 5         primitive
                                rewrite  (square 5)     → (* 5 5)   compound
                                rewrite  (* 5 5)        → 25        primitive
                                value    25
```

## State

- **The current expression** — a term: values where rewrites have computed them,
  the program's own text everywhere else.
- **The globals** — the names top-level `define`s have bound, each to one value.
- **The heap** — the pairs the program has built: append-only, since
  substitution never writes a pair once built. It is representation, not
  something the learner watches: a pair is shown by its contents.

**Names.** A name in the program means, in this order: a parameter, already
substituted away by the time it is reached; a name a top-level `define` bound; a
primitive the language supplies. The special-form keywords — `define`, `lambda`,
`if`, `cond`, `else`, `and`, `or`, `let`, `begin`, `quote`, `set!`, `delay`,
`cons-stream` — are reserved: a program cannot rebind them, so a form headed by
one is always that form. The keywords of the forms the machine has no rule for
(`when`, `case`, `let*` …) are ordinary names, except at the head of a list
where an expression is expected
([`../../lib/substituting/to-term.ts`](../../lib/substituting/to-term.ts)'s
**Keywords.** paragraph).

What the state does not hold is as much a part of the model: no environment, and
no binding that can change.

## The moments

Each `###` moment below is one event kind, named as its heading is, and has one
gate in the evaluator's options of the same name; each `####` heading under
`rewrite` is a per-rule gate of that one event kind. The option tree is this
section's table of contents, as data: a suite checks that the resolved options'
gates and these headings are the same set.

### `form`

A top-level form is taken up: it becomes the current expression. Carries the
form's index in the program, its expression and its text. For `(define x e)` the
expression is `e`. A procedure definition, `(define (f x) …)`, binds at once and
has no `form` moment — only its `define`.

### `rewrite`

One step: the redex — the leftmost, innermost sub-expression applicative order
rewrites next — is replaced by what its rule gives. Carries the rule, the
redex's path in the current expression, the depth, the redex before and after as
terms and as text, and the whole current expression after the step, so a lens
that shows the whole expression needs no other rewrite to rebuild it, and
turning a rule's gate off never breaks the picture. The depth is how many
combinations enclose the redex — §1.2.1's deferred operations, each waiting for
the redex's value; the positions of a special form are not counted. The depth is
the shape of the process: a linear recursion grows it step by step; an iterative
process keeps it level.

#### `rewrite.primitive`

A combination whose operator is a primitive — named, or as a value — and whose
operands are all values becomes the primitive's value: `(+ 2 3)` → `5`.

#### `rewrite.compound`

A combination whose operator is a procedure the program defined, its operands
all values, becomes the procedure's body with each argument substituted for its
parameter: `(square 5)` → `(* 5 5)`. A body of several forms becomes a `begin`
of them.

#### `rewrite.apply`

`(apply f (list a b))`, its arguments values, becomes the combination it
describes: `(f a b)`, its operator the procedure value — a primitive's or a
lambda.

#### `rewrite.name`

A name standing where its value is needed and not as a combination's operator
becomes its value: the value a top-level `define` bound it to, or else the
primitive of that name: `(list 'primitive +)` →
`(list 'primitive #[compiled-procedure +])`. A combination's operator name is
resolved by the application itself, in the same order, as SICP draws it, with no
step of its own.

#### `rewrite.lambda`

A `lambda` expression becomes a procedure value.

#### `rewrite.quote`

A quotation becomes the value it denotes: `'(1 2)` → the list `(1 2)`.

#### `rewrite.if`

An `if` whose predicate is a value becomes its consequent, or its alternative
when the predicate is `#f` — the unspecified value when it has none.

#### `rewrite.cond`

A `cond` whose first clause's test is a value becomes that clause's body when
the test is true — the test's value when the clause has no body — or the `cond`
of the remaining clauses when it is `#f`; an `else` clause becomes its body; a
`cond` with no clause left becomes the unspecified value.

#### `rewrite.and`

An `and` whose first operand is a value becomes `#f` when it is `#f`, or the
`and` of the rest; an `and` of one operand becomes it, and `(and)` becomes `#t`.

#### `rewrite.or`

An `or` whose first operand is a value becomes it when it is not `#f`, or the
`or` of the rest; an `or` of one operand becomes it, and `(or)` becomes `#f`.

#### `rewrite.let`

A `let` whose initial values are all values becomes its body with each value
substituted for its name.

#### `rewrite.begin`

A `begin` whose first form is a value drops it; a `begin` of one form becomes
it.

### `define`

A top-level `define` binds a global name: a procedure at once, a value once its
expression has been rewritten to one. Carries the name, the value and its text.

### `value`

A top-level form that is not a definition has become a value. Carries the form's
index, the value and its text. The program's value is the last form's, when the
last form is not a definition; a program whose last form is a definition, or
that has no forms, has none.

### `modelBreak`

The machine reached a form it cannot describe, and stops. Carries which:

- `set!`, `delay`, `cons-stream` — when the form is reached, before any of its
  operands is rewritten;
- a second `define` of one global name — when the form is taken up, before its
  expression is rewritten; a `define` inside a body — when it is reached. Every
  cause but this last needs state; a body's own definitions need none, but
  substitution has no rule for them — their meaning is the environment model's
  (§3.2.4);
- `set-car!`, `set-cdr!` — when the primitive is applied, however its operator
  was spelled: `(define f set-car!)` then `(f p 1)` breaks too;
- `force` — when the name is applied and the program has not defined it.

Everything up to it ran. This is the model's own boundary, not the learner's
error: the program may be correct Scheme, and the environment model runs it.

### `error`

The program cannot go on: a name with no binding, a value applied that is not a
procedure, the wrong number of arguments, a primitive given the wrong type, a
division by zero, an exact division that does not come out even, or a top-level
form whose shape the machine refuses when it is taken up — one that is not an
expression, or valid Scheme it has no rule for, its message saying which.
Carries the failure and where it happened.

## What the machine never does

- **It never looks a parameter up.** By the time a parameter would be read it
  has been substituted away; only global names are looked up.
- **It never reorders.** The redex is always the leftmost innermost one
  applicative order reaches; two runs of one program take the same steps.
- **It never shares a step between moments.** One step is one rewrite, one
  definition, one value or one taking-up; every event is one of them.
- **It never guesses past a model break.** It does not skip the form, or treat
  `set!` as a `define`: it stops.

## Predictions worth making

- `(define (f n) (if (= n 0) 1 (* n (f (- n 1)))))` then `(f 3)`: the depth of
  the `rewrite` events climbs while the multiplications wait, then falls as they
  are done — a linear recursive process.
- The iterative factorial of §1.2.1 on the same `n`: the depth stays level.
- A program that defines `counter` and then `(set! counter 1)`: every step
  before the `set!` runs, and the run ends with a `modelBreak` event naming
  `set!`.
- `(define x 1)` twice: the second ends the run with a `modelBreak` naming a
  redefinition, though most Schemes accept it — the model does not.

## Navigation

- The evaluator: [README.md](./README.md).
- The sketch: [DOCS.md](./DOCS.md).
- The machine's code:
  [`../../lib/substituting/`](../../lib/substituting/README.md).
- The kind: [`../README.md`](../README.md).
