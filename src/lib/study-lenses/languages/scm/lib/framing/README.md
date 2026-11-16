<!-- cspell:ignore datums -->

# scm/lib/framing

The environment model's machine: SICP §3.2's account of how a program runs, as a
machine that evaluates expressions in environments. An environment is a chain of
frames, each a table of bindings that points to the frame it extends. A name
means the value its first binding up the chain gives. A `lambda` makes a
procedure that remembers the environment it was made in; to apply it, make a new
frame binding its parameters to the arguments, pointing to that remembered
environment, and evaluate its body there. `define` adds a binding to the current
frame; `set!` changes the first binding up the chain. Because a procedure keeps
its environment and a frame can change, this model describes what the
substitution model cannot: state.

The machine is stepped by the environment evaluator,
[`../../evaluators/environment/`](../../evaluators/environment/README.md), which
turns its steps into events. It computes with the values on
[`../evaluating/`](../evaluating/README.md).

## What lives here

```text
framing/
  README.md                   this file
  DOCS.md                     the architectural sketch
  types/                      frames, closures, promises, continuations, the state, what a step gives
  load-program.ts             a program's datums into the machine's first state
  step.ts                     one step: the next form, an expression evaluated, or a value handed on
  check-form.ts               a top-level form's shape, checked when it is taken up
  eval-expression.ts          one step on an expression in a frame
  continue-with.ts            one step handing a value to the waiting work
  apply-procedure.ts          one step applying a procedure to its arguments
  make-closure.ts             a closure made, named where a definition names it
  look-up.ts                  a name's value up the chain of frames
  extend-environment.ts       a new frame, its names bound
  define-name.ts              a binding made in one frame
  assign-name.ts              a binding changed up the chain
  store-forced.ts             a forced promise's value remembered
  write-environment-value.ts  a value as text, closures and promises included
```

The machine sits on the shelf, beside the data it computes with, because the
language puts each evaluator's machine there: the evaluator wraps it in the
kind, and a bench or a lens may step it directly.

## What crosses the boundary

In: the reader's datums for a program, from
[`../reading/`](../reading/README.md). Out: one step's outcome at a time — the
moment it was, and the state after it — until the program is done or fails; and
a value's text.

## How it runs a program

A program is a sequence of top-level forms, run in order in the **global
frame**. Each form's shape is checked when it is taken up, then it is evaluated.

- **Frames.** The global frame holds what the program's top-level `define`s
  bind. A name no frame binds is a primitive the language supplies, or else
  unbound. A procedure call makes a frame; so does a `let`, whose frame extends
  the one the `let` is evaluated in.
- **Procedures.** A `lambda`, or a `define` of a procedure, makes a closure: its
  parameters, its body, and the frame it was made in. A call evaluates its
  operator and operands, left to right, then makes a frame binding each
  parameter to its argument, extending the closure's frame — not the caller's —
  and evaluates the body there, one expression after another.
- **Definitions.** A `define` binds in the frame it is evaluated in: at top
  level the global frame; in a body, that call's frame (§3.2.4's internal
  definitions). Defining a name a frame already binds replaces its value.
- **Assignment.** `set!` changes the binding in the first frame up the chain
  that has the name; a name no frame binds is an error.
- **Pairs.** `set-car!` and `set-cdr!` write a pair on the heap, seen through
  every reference to it.
- **Promises.** `delay` makes a promise of its expression in the current frame;
  `cons-stream` makes a pair whose cdr is such a promise. `force` evaluates an
  unforced promise's expression in its frame, remembers the value, and gives the
  remembered value every time after (§3.5.1's memoized promise). A promise its
  own expression forces again before it has a value is evaluated once per such
  force, and the first value to arrive is the one remembered, and the one every
  one of those forces gives, as MIT 12.1 keeps it.
- **`apply`** applies a procedure to the elements of a list. `apply` and `force`
  are rules of application: standing anywhere but as an operator, each is an
  ordinary name, unbound unless the program defines it — and a program that
  defines one calls its own.
- **The waiting work** is a stack: each step either evaluates an expression or
  hands a value to the work on top. A call in tail position — one whose value is
  the body's value: the last expression of a body, of a `begin` or a `let` body
  in that place, an `if`'s or a `cond` clause's chosen branch, the last operand
  of an `and` or an `or` — pushes no return, so an iterative process runs in
  constant stack, as Scheme requires; its frames still accumulate.
- **Forms with no rule here** are those
  [`../substituting/find-unsupported-form.ts`](../substituting/find-unsupported-form.ts)
  names (`let*`, a named `let`, `case`, `do`, `when`, `unless`, `letrec`,
  quasiquotation and the rest): the evaluator does not offer itself for a
  program using one, and a form headed by one is a `syntax` failure when it is
  taken up. The evaluator imports that list for its applicability, so the two
  evaluators are offered for the same programs;
  [`check-form.ts`](./check-form.ts) restates it for the `syntax` failure, which
  needs the form's path — a change to one is a change to both.

## Stated limits

- Operands are evaluated left to right. Scheme leaves the order unspecified, and
  MIT Scheme evaluates right to left; no corpus program can tell.
- No frame is ever reclaimed: every call and every `let` adds one to the run's
  frame store, so a run's memory grows with its calls.
- A body's definitions are made in order as they are reached, not scanned out
  first (SICP §4.1.6): a name used before its body's `define` of it means its
  binding further up the chain — the global's, where there is one — or else is
  unbound, as MIT 12.1 answers both.
- MIT binds `apply` and `force` as procedures, so `(map force s)` runs there;
  here either name, anywhere but as an operator, is an ordinary name, unbound
  unless the program defines it — as the substitution machine has it.
- A value's text is written whole wherever it is written, so writing costs time
  in the size of the value.
- The shapes this machine refuses when a form is taken up — rest parameters, a
  `=>` clause, a `define` inside `begin`, `(define x)`, `()` unquoted and
  `(begin)` — are the substitution machine's, restated here
  ([`check-form.ts`](./check-form.ts)); a change to one is a change to both.
- A value that reaches itself — through `set-car!`, `set-cdr!` or a promise's
  remembered value — is written with datum labels, as MIT 12.1 writes
  `#0=(1 2 . #0#)`, so writing it ends.
- A pair whose cdr is a promise is written as a pair,
  `(1 . #[promise 13 (unevaluated)])`; MIT writes it as a stream, `{1 ...}`. No
  corpus program's value is a stream.
- `force` of a value that is not a promise is an error, as in MIT 12.1, its
  message in the machine's own terms
  ([`apply-procedure.ts`](./apply-procedure.ts)).
- What a `set!` and a `define` hand on, and the stated limits of `apply` and of
  `set!` on a primitive's name, are their stubs'
  ([`continue-with.ts`](./continue-with.ts),
  [`apply-procedure.ts`](./apply-procedure.ts),
  [`assign-name.ts`](./assign-name.ts)): MIT 12.1 differs on each.
- What a function here returns is deep-frozen whenever what it was handed is.
  Frames, closures, promise cells and continuations are frozen as they are
  built. A state is deep-frozen but for its three stores — the frame store, the
  promise store and the heap — the run's mutable arrays, shared by every state
  of the run and written only by appending a frozen cell or putting a new frozen
  cell at an id: no cell, value or state field changes, but an earlier state
  sees what was appended or replaced after it, so each state is stepped once.

## Glossary

- **environment** — a chain of frames, named by its first frame.
- **frame** — a table of bindings and a pointer to the frame it extends; the
  **global frame** extends none.
- **binding** — a name and its value, in one frame.
- **closure** — the environment model's compound procedure: parameters, a body
  and the frame it was made in.
- **promise** — a delayed expression and its frame, or once forced the value it
  gave, remembered.
- **frame store**, **promise store** — every frame, every promise, one run has
  made, indexed by id.
- **continuation** — one piece of work waiting for a value; **the stack** holds
  them, innermost first.
- **control** — what the machine does next: evaluate an expression in a frame,
  or continue with a value.
- **move** — a step that is no moment: a literal's value handed on, a waiting
  piece of work taken up.
- **tail position** — where an expression's value is the body's value: the
  body's last expression, and within it an `if`'s or a `cond` clause's branch,
  the last operand of an `and` or `or`, the last expression of a `begin` or a
  `let` body; a call there pushes no return. A call at top level, outside any
  procedure's body, is never in tail position: a return waits for it.

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme shelf.
- The sketch: [`DOCS.md`](./DOCS.md).
- The evaluator that steps it:
  [`../../evaluators/environment/`](../../evaluators/environment/README.md).
- The other machine: [`../substituting/`](../substituting/README.md).
