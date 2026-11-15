<!-- cspell:ignore datums redex -->

# scm/evaluators/substitution

The substitution evaluator: it runs a read Scheme program under SICP's
substitution model (§1.1.5) and streams what its machine does — each top-level
form taken up, each rewrite of the expression, each definition, each value —
then settles with the program's last value, written as Scheme prints it. Its
machine is [`../../lib/substituting/`](../../lib/substituting/README.md); its
events are defined in [`notional-machine.md`](./notional-machine.md).

## What lives here

```text
substitution/
  README.md            this file
  DOCS.md              the architectural sketch
  notional-machine.md  the machine twin: the event vocabulary, moment by moment
  index.ts             the evaluator: name, applicability, main
  resolve-options.ts   a consumer's options into every gate stated
  create-source.ts     the run: the machine stepped, its steps gated into events
  types/               the spec, options, events, result, outcome, error and handle
```

## What crosses the boundary

In: the kind's spec — the source, the reader's success for it, `seconds` and
`steps` — widened with `options`, which say which events to emit. Out: a
streaming handle that echoes the source, the resolved options and both bounds;
or a refusal, for options it cannot resolve, a `seconds` that is not a positive
finite number, or a `steps` that is not a positive whole number.

## Which programs it runs

Every program the reader read that uses no special form outside the machine's:
its own forms — `define`, `lambda`, `if`, `cond`, `and`, `or`, `let`, `begin`,
`quote` — and the forms where the model breaks. `applicability` is false for a
program using any other — `let*`, a named `let`, `case`, `do`, `when`, `unless`,
`letrec`, quasiquotation — because the machine has no rule for it, and running
it would blame the learner for what the machine lacks. `main` does not check it:
a program it is false for still runs, and ends at that form as an `error` of
kind `syntax` — so a lens offers this evaluator only where `applicability` is
true. A few shapes of valid Scheme the machine also has no rule for — rest
parameters, a `=>` clause, a `define` inside `begin`, `(define x)`, `()`
unquoted and `(begin)` — are refused when taken up, as an `error` whose message
says what the machine lacks
([`../../lib/substituting/README.md` § Stated limits](../../lib/substituting/README.md#stated-limits)).

A program using a form the model cannot describe is applicable: the model can
describe it up to that form, and a run shows how far that is. A program that
never reaches such a form runs to its value; one that does ends there, with
outcome `'model-break'` and a `modelBreak` event naming the form. Most of them
need state — `set!`, `set-car!`, `set-cdr!`, a second `define` of one global
name, `delay`, `cons-stream`, `force` — the moment SICP §3.1.3 describes, when
assignment arrives and the substitution model stops being able to describe a
program. One does not: a `define` inside a body — SICP §1.1.8's block structure
— needs no state, but substitution has no rule for a body's own definitions;
their meaning is the environment model's (§3.2.4), and the environment evaluator
runs them. A model break is the model's boundary, not the learner's error: the
program may be correct Scheme, and a lens must not show it as the learner's
failure.

## How a run ends

| outcome           | when                                                                                 | `ok`  |
| ----------------- | ------------------------------------------------------------------------------------ | ----- |
| `complete`        | every top-level form was evaluated                                                   | true  |
| `model-break`     | a form the model cannot describe was reached                                         | false |
| `error`           | the learner's error, a shape the machine has no rule for, or a defect of the machine | false |
| `iteration-limit` | the step cap was reached                                                             | false |
| `timeout`         | the wall-clock budget ran out                                                        | false |
| `cancel`          | the consumer called `cancel()`                                                       | false |

`ok` is true exactly when the outcome is `complete`. The result carries the last
top-level form's value and its text on `complete` only — and not then when the
last form is a definition or the program has no forms — the steps taken, and its
heap always, so any value an event holds can be written.

## Options

Every event kind has a gate, on unless turned off: `form`, `rewrite` — all
rules, or one gate per rule — `define`, `value`, `modelBreak`, `error`. An empty
options object emits everything. A key the evaluator does not know is refused,
never ignored, so a consumer naming a moment this model does not have hears
about it. The gates are the machine twin's moments, one for one.

## Stated limits

- Operands are evaluated left to right. Scheme leaves the order unspecified, and
  MIT Scheme evaluates right to left; no corpus program can tell, because none
  has an operand with a side effect.
- Applicative order only; SICP's normal order is not here.
- Each step costs time in the size of the current expression.
- The budget is the run's own time — the wall-clock time it spends stepping,
  summed from its start — not the time since it started: an emitted event
  waiting to be pulled costs nothing, so a run a learner steps through at their
  own pace, one pull per click, times out only once its own steps have taken
  `seconds` ([`create-source.ts`](./create-source.ts), **The loop.**). It is
  still wall-clock time while the run steps: a loaded machine gives a run fewer
  steps in the same `seconds`.
- Exact rationals are not modelled: an exact division that does not come out
  even ends the run with an error saying so.
- `applicability` over-refuses: a list headed by the keyword of a form the
  machine has no rule for counts as a use wherever it sits, even as a binding or
  a parameter list the machine could run, such as `(let ((do 1)) do)`
  ([`../../lib/substituting/find-unsupported-form.ts`](../../lib/substituting/find-unsupported-form.ts)).
- The result holds every emitted event: a run near the default step cap with
  every gate on holds about a million events.

## Glossary

The shelf's and the machine's terms hold here —
[`../../lib/evaluating/`](../../lib/evaluating/README.md) for values,
[`../../lib/substituting/`](../../lib/substituting/README.md) for terms,
redexes, rewrites and rules — and the region's for the kind
([`../README.md`](../README.md)). This module adds:

- **gate** — one option: whether an event kind, or one rewrite rule, is emitted.
- **resolved options** — every gate stated; the only shape a run reads.
- **model break** — the outcome, and its event, for a form the model cannot
  describe.
- **text** — a term or value as Scheme prints it, carried on the events that
  show one.

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme evaluators.
- The sketch: [`DOCS.md`](./DOCS.md).
- The machine twin: [`notional-machine.md`](./notional-machine.md).
- The machine: [`../../lib/substituting/`](../../lib/substituting/README.md).
