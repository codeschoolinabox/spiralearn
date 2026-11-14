<!-- cspell:ignore datums redex redexes -->

# scm/lib/substituting

The substitution model's machine: SICP §1.1.5's account of how a program runs,
as a machine that rewrites one expression a step at a time. To apply a compound
procedure, substitute each argument for the matching parameter in the body, and
evaluate the body; to apply a primitive, compute. Each step replaces one
sub-expression — the **redex** — by what it rewrites to, so the expression
itself is the whole picture of the run at every moment: `(square (+ 2 3))`, then
`(square 5)`, then `(* 5 5)`, then `25`.

The machine is stepped by the substitution evaluator,
[`../../evaluators/substitution/`](../../evaluators/substitution/README.md),
which turns its steps into events. It computes with the values on
[`../evaluating/`](../evaluating/README.md).

## What lives here

```text
substituting/
  README.md        this file
  DOCS.md          the architectural sketch
  types/           terms, lambdas, rewrites, the machine state, what a step gives
  load-program.ts  a program's datums into the machine's first state
  step.ts          one step: the next form, one rewrite, a binding, a value
  to-term.ts       a datum read as an expression
  find-redex.ts    which sub-term applicative order rewrites next
  rewrite-redex.ts one redex rewritten by its rule
  substitute.ts    arguments substituted for parameters in a body
  replace-at.ts    a sub-term replaced inside an expression
  write-term.ts    an expression as text
  find-unsupported-form.ts  the first special form the machine has no rule for
```

The machine sits on the shelf, beside the data it computes with, because the
language puts each evaluator's machine there: the evaluator wraps it in the
kind, and a bench or a lens may step it directly.

## How it runs a program

A program is a sequence of top-level forms, run in order. Each one becomes the
**current expression** and is rewritten until it is a value.

- **Applicative order.** A combination's operator and operands are each
  rewritten to values, left to right, before the combination is applied. Scheme
  leaves the order of operands unspecified; this machine takes the leftmost, so
  a step's place is predictable.
- **A special form** takes its own steps: `if` evaluates its predicate and
  becomes one of its branches; `cond` its clauses' tests in turn; `and` and `or`
  their operands until the answer is known; `let` its initial values, then
  becomes its body with the names substituted; `begin` its forms, keeping the
  last; `lambda` becomes a procedure; `quote` becomes the value it denotes.
- **A top-level `define`** binds a global name: `(define (f x) …)` at once, to a
  procedure; `(define x e)` once `e` is a value.
- **A name** means, in this order: a parameter — already substituted away by the
  time it is reached; a name a top-level `define` bound; a primitive the
  language supplies. The special-form keywords — `define`, `lambda`, `if`,
  `cond`, `else`, `and`, `or`, `let`, `begin`, `quote`, `set!`, `delay`,
  `cons-stream` — are reserved and cannot be rebound. The keywords of the forms
  it has no rule for (below) are ordinary names, except at the head of a list
  where an expression is expected ([`to-term.ts`](./to-term.ts)'s **Keywords.**
  paragraph).
- **Shapes are checked when a form is taken up** ([`to-term.ts`](./to-term.ts)):
  a misshapen form is a `syntax` failure when it is taken up, before any of its
  own steps, and a `define` is allowed only at top level and directly in a body.
- **`apply`** becomes the combination it describes: `(apply f (list 1 2))`
  becomes `(f 1 2)`, its operator the procedure value.
- **A special form it has no rule for** — `let*`, a named `let`, `case`, `do`,
  `when`, `unless`, `letrec`, quasiquotation and the rest of the list
  [`find-unsupported-form.ts`](./find-unsupported-form.ts) gives — is not run:
  the evaluator does not offer itself for a program that uses one, and a list
  headed by one where an expression is expected is a `syntax` failure naming it
  when taken up, so a bench that steps the machine directly meets it too.

## Where the model breaks

When the machine reaches a form it cannot describe, it stops and says so — a
**model break**. Most such forms need state, and substitution has none: a name
means one value for the whole run. They are `set!`, `set-car!`, `set-cdr!`, a
second `define` of one global name, `delay`, `cons-stream`, `force`; SICP §3.1.3
makes the point that once assignment arrives the substitution model can no
longer describe a program, and the machine shows where, by running up to it. A
`define` inside a body — §1.1.8's block structure — needs no state, but the
machine has no rule for a body's own definitions, whose meaning is the
environment model's (§3.2.4), so it breaks there too. `set!`, `delay` and
`cons-stream` break when the form is reached, before its operands are rewritten;
`set-car!` and `set-cdr!` when the primitive is applied, however the operator
was spelled; `force` when it is applied and the program has not defined it. A
program defining its own `force` calls its own, and nothing breaks.

## Stated limits

- Some valid Scheme the machine has no rule for is refused when taken up, as a
  `syntax` failure whose message says what the machine lacks: rest parameters
  (`(lambda args …)`, `(lambda (x . rest) …)`), a `cond` clause with `=>`, a
  `define` inside `begin`, `(define x)` with no value, `()` as an expression and
  `(begin)`. MIT accepts each.
- Keywords are matched case-exact; MIT folds identifier case, so `(WHEN #t 1)`
  runs under MIT and fails here.
- A name a body uses before that body's own `define` of it is not substituted:
  the body's definitions scope over all of it. The name is looked up when the
  step reaches it — the global of that name, or an `unbound-name` error that
  ends the run before the `define` would break it. MIT's answer differs by
  program.
- What a function here returns is deep-frozen whenever what it was handed is —
  and every term, value and datum a run makes is, the reader's datums included.
  A function freezes each object it builds into what it returns — a term, its
  items, a lambda and its parameter and body arrays, a path, a rewrite, a
  failure, a globals record, a state, an outcome — one level, as it builds it,
  and all it embeds is one of those or a term, value or datum it was handed. So
  nothing is walked to freeze a result, at any depth, and what was handed is
  shared as itself, never frozen again or copied: a sub-term no step touched
  stays the same object, and a substituted argument is the value itself, so
  `eq?` on it is unchanged. The package clones an object a caller owns before
  freezing it (`cloneAndFreeze`), which would break that sharing, so it is not
  used here; nor is its recursive `freezeInPlace`, which recurses on a term's
  depth and walks again what is already frozen. A term or value a caller builds
  by hand is the caller's: no function freezes it.
- A state is deep-frozen but for two fields: `heap`, the run's one mutable
  store, shared by every state of the run — so an earlier state sees the pairs
  allocated after it — whose cells are frozen
  ([`../evaluating/README.md`](../evaluating/README.md) § Stated limits); and
  `program`, the sequence the caller loaded, which is frozen when it is the
  reader's.
- The module's lookup tables are frozen. Its `Set` and `Map` constants — the
  keyword lists, the rules by keyword — are not, a frozen `Set` or `Map` being
  still changeable, though the package's conventions (§ 13) keep them to data
  used and discarded in one pass: they live as long as the module, but no
  function returns one or lets a caller reach it.

## Glossary

- **term** — one expression as the machine rewrites it: a value, a name, a
  quotation, or a form of items.
- **current expression** — the top-level form being rewritten.
- **redex** — the sub-term the next step rewrites.
- **rewrite** — one step: the redex, its path, what it became, and the rule.
- **rule** — which rewrite applied: `primitive`, `compound`, `apply`, `name`,
  `lambda`, `quote`, `if`, `cond`, `and`, `or`, `let`, `begin`.
- **path** — where a sub-term sits in the current expression, as item indices
  from the root.
- **depth** — how many combinations enclose the redex: §1.2.1's deferred
  operations, each waiting for its value. Special-form positions on the path are
  not counted.
- **lambda** — the substitution model's compound procedure: parameters and a
  body, and no environment.
- **model break** — reaching a form the model cannot describe; the run ends
  there.
- **origin** — the reader's path of the datum a term was written as, or of the
  redex it was computed from.

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme shelf.
- The sketch: [`DOCS.md`](./DOCS.md).
- The evaluator that steps it:
  [`../../evaluators/substitution/`](../../evaluators/substitution/README.md).
