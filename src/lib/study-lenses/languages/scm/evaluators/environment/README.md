<!-- cspell:ignore datums -->

# scm/evaluators/environment

The environment evaluator: it runs a read Scheme program under SICP's
environment model (§3.2) and streams what its machine does — each frame made,
each binding made or changed, each procedure made and called, each value
returned — then settles with the program's last value, written as Scheme prints
it. Its machine is [`../../lib/framing/`](../../lib/framing/README.md); its
events are defined in [`notional-machine.md`](./notional-machine.md).

## What lives here

```text
environment/
  README.md            this file
  DOCS.md              the architectural sketch
  notional-machine.md  the machine twin: the event vocabulary, moment by moment
  index.ts             the evaluator: name, applicability, main
  resolve-options.ts   a consumer's options into every gate stated
  create-source.ts     the run: the machine stepped, its moments gated into events
  types/               the spec, options, events, result, error and handle
```

## What crosses the boundary

In: the kind's spec — the source, the reader's success for it, `seconds` and
`steps` — widened with `options`, which say which events to emit. Out: a
streaming handle that echoes the source, the resolved options and both bounds;
or a refusal, for options it cannot resolve, a `seconds` that is not a positive
finite number, or a `steps` that is not a positive whole number.

## Which programs it runs

Every program the reader read that uses no special form outside the machine's:
`define`, `lambda`, `if`, `cond`, `and`, `or`, `let`, `begin`, `quote`, `set!`,
`delay` and `cons-stream`, and `apply` and `force` as operators. Where the
substitution model breaks — assignment, a pair written, a second `define` of a
name, a body's own definitions, promises — this model goes on: those are what it
is for. `applicability` is false for a program using a special form neither
machine has a rule for — `let*`, a named `let`, `case`, `do`, `when`, `unless`,
`letrec`, quasiquotation — the same list the substitution evaluator refuses, so
the two are offered for the same programs. `main` does not check it: such a
program still runs, and ends at that form as an `error` of kind `syntax`.

## How a run ends

| outcome           | when                                                                                 | `ok`  |
| ----------------- | ------------------------------------------------------------------------------------ | ----- |
| `complete`        | every top-level form was evaluated                                                   | true  |
| `error`           | the learner's error, a shape the machine has no rule for, or a defect of the machine | false |
| `iteration-limit` | the step cap was reached                                                             | false |
| `timeout`         | the wall-clock budget ran out                                                        | false |
| `cancel`          | the consumer called `cancel()`                                                       | false |

There is no model break: this model describes every program it is offered for.
`ok` is true exactly when the outcome is `complete`. The result carries the last
top-level form's value and its text on `complete` only — and not then when the
last form is a definition or the program has no forms — the steps taken, and the
run's frames, promises and pairs always, so any frame, promise or value an event
names can be read.

## Options

Every event kind has a gate, on unless turned off — the machine twin's moments,
one for one. An empty options object emits everything. A key the evaluator does
not know is refused, never ignored, so a consumer naming a moment this model
does not have — `rewrite`, say — hears about it.

## Agreeing with the substitution evaluator

Two evaluators that both run a program agree on its values, form by form: for
each top-level form both complete — up to the first form one of them does not —
the same `value` text at the same `formIndex`, and the same names defined in the
global frame, in order. A `define` of this evaluator in any frame but the global
frame (0) — a body's own definition — has no counterpart, substitution breaking
there, and is not compared. `value` shares `formIndex` and `text` with the
substitution evaluator's events, `define` shares `name` and `text`, and `form`
shares `formIndex` alone, its `expression` a located datum here and a term
there. A text that holds a procedure's or a promise's — each names an id its
machine mints for itself — is not compared.

## Stated limits

- Operands are evaluated left to right, as the substitution evaluator does; MIT
  Scheme evaluates right to left. No corpus program can tell.
- One step is one move of the machine — one expression evaluated or one value
  handed on — finer than one substitution rewrite, so one `steps` cap lets this
  evaluator do less of a program than the substitution evaluator.
- The budget is the run's own time, as the substitution evaluator's is — the
  wall-clock time it spends stepping, summed from its start: an emitted event
  waiting to be pulled costs nothing, so a run stepped by hand times out only
  once its own steps have taken `seconds`; a loaded machine gives a run fewer
  steps in the same `seconds`.
- No frame is ever reclaimed, and the result holds every emitted event: a run
  near the default step cap holds about a million frames' worth of both.
- A stream is written as a pair whose cdr is a promise; MIT writes `{1 ...}`.
- A value's text is written whole on every event that shows it, so a step costs
  time in the size of the value it shows: a lookup of a long list, or of a
  stream forced far, writes all of it.
- Exact rationals are not modelled: an exact division that does not come out
  even ends the run with an error saying so.

## Glossary

The shelf's and the machine's terms hold here —
[`../../lib/evaluating/`](../../lib/evaluating/README.md) for values,
[`../../lib/framing/`](../../lib/framing/README.md) for frames, closures,
promises and the stack — and the region's for the kind
([`../README.md`](../README.md)). This module adds:

- **gate** — one option: whether an event kind is emitted.
- **resolved options** — every gate stated; the only shape a run reads.
- **text** — a value as Scheme prints it, carried on the events that show one.
- **form by form** — the agreement two evaluators' runs of one program keep:
  each top-level value and definition both reach, equal.

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme evaluators.
- The sketch: [`DOCS.md`](./DOCS.md).
- The machine twin: [`notional-machine.md`](./notional-machine.md).
- The machine: [`../../lib/framing/`](../../lib/framing/README.md).
- The other evaluator: [`../substitution/`](../substitution/README.md).
