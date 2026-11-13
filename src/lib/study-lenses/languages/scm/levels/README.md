<!-- cspell:ignore datums scheming metacircular -->

# levels

**Scheme's static levels: six filters on what a learner wrote, one per stage of
SICP.** A level reads the datums the reader made of a program, before any
expansion, and says which of the program's features it does not admit — and, for
each, the level that does, where one does. `(set! x 1)` at the procedures level
is refused, and the refusal says `set!` is admitted from the state level.

A level never runs a program. It has no events and no notional machine, and it
knows nothing of evaluators: a level says what a program may be written with, an
evaluator how a program runs, and the two map many to many.

## Where this sits

A directory in [`languages/scm/`](../README.md). Its one input is a successful
read from [`../lib/reading/`](../lib/reading/README.md): the datums and the span
of each, by its path — the reader's published types, and nothing of the
embodiment, of skimming or of expanding. A source that does not read has no
datums, so no level is consulted about it.

There is no `index.ts`: [`make-level.ts`](./make-level.ts) builds a level from
its key, [`find-lowest-level.ts`](./find-lowest-level.ts) answers which level a
program needs, and [`level-keys.ts`](./level-keys.ts) and
[`ladder.ts`](./ladder.ts) are their data.

## Ubiquitous language

- **level** — one filter on a program's source, named by its **key**, the same
  as its directory in the corpus (`l0-arithmetic` … `l5-metacircular`), and by
  its **label** (`L0 arithmetic`). The levels are listed in
  [`level-keys.ts`](./level-keys.ts), lowest first; a level's **rank** is its
  place there. They **nest**: each admits every feature the levels below it
  admit.
- **facts** — what a level judges: the datums of a successful read and the span
  of each, by its path.
- **feature** — something a level admits or refuses: a **keyword**, a special
  form's head or a word inside one (`define`, `if`, `else`, `quote`, `set!`); a
  **primitive**, a name the language provides (`+`, `car`, `false`); or a
  **structure**, a shape no single name carries (a body of several expressions;
  dotted-tail parameters).
- **a body of several expressions** — a body holding more than one expression
  after its leading definitions, or a `cond` clause holding more than one
  expression after its test. The program's top level is not a body.
- **the ladder** — the one table of features, each with its kind, the lowest
  level that admits it and the SICP section that introduces it, or a note where
  it is placed by choice: [`ladder.ts`](./ladder.ts). A feature on no row is
  admitted at no level.
- **own name** — a name the program binds itself — by `define`, as a parameter,
  or in a `let` — wherever that binding reaches. Using an own name is no
  feature: a program that defines `map` may call `map` at any level.
- **demand** — one place a program uses a feature: the feature, the path of the
  datum it is anchored to, and its **admitting level**, the lowest level that
  admits it, or none.
- **violation** — a demand a level refuses, with its span and a message that
  names the admitting level, where there is one.
- **lowest level** — the lowest level that admits every demand of a program —
  the lowest of all where it has none; none, where some demand has no admitting
  level.
- **reference** — a level's markdown listing of what it admits, made from the
  ladder.

## What it owns

- The ladder — which features each level adds.
- The walk that finds a program's demands: which datums are code, which are
  quoted data, which are binders; how far an own name reaches. Its exact rules
  are in [`collect-demands.ts`](./collect-demands.ts).
- Each level's validate and its messages ([`make-level.ts`](./make-level.ts)),
  and the lowest level of a program
  ([`find-lowest-level.ts`](./find-lowest-level.ts)).
- The corpus check: every program in
  [`spiralearn/scheming/`](../../../../../../spiralearn/scheming/README.md) is
  admitted at its directory's level and refused at the one below it. The check
  reads the corpus's directories when it runs, and names no program.

## What it does not own

- Reading the source, and what a failed read reports — the reader's.
- Running a program, or whether a program is well formed beyond its features: a
  malformed form — `(if)`, `(define)` — is walked as far as its shape allows and
  reported by whatever runs it.
- Whether violations block anything, which level is selected, and how levels are
  offered to a learner — whatever consults the levels decides, over the whole
  program.
- Editor support, and semantic models: a Scheme level has neither.

## Stated limits

- A level sees source, never evaluation: it cannot tell a program whose result
  depends on evaluation order from one whose result does not.
- Binding a keyword does not make it an own name: `(if …)` is the `if` form
  wherever it is written. Binding a primitive does: a program that defines
  `false` uses its own `false`.
- The ladder lists a chosen set of SICP's primitives. One it does not list —
  `display`, `newline`, `random`, `nil`, `the-empty-stream`, `stream-null?` — is
  admitted at no level, so SICP code that uses one is refused at every level
  until the program defines it.
- A list's length never deepens the walk, but each form of code written inside
  another does, by a few calls. A program nested deeper than the JavaScript call
  stack allows — some hundreds of forms, each inside the last (about 500 nested
  `lambda`s on Node's default stack) — makes collecting its demands, and so a
  level's validate and the lowest level, throw a `RangeError`. Quoted data is
  never walked, so its depth never deepens the walk. A learner's program nests a
  few levels deep.

## Navigation

- [`DOCS.md`](./DOCS.md) — the architectural sketch and its data flow.
- [`sandbox/`](./sandbox/README.md) — a live bench over the levels and the
  corpus.
- [`../README.md`](../README.md) — the language.
- [`../lib/reading/`](../lib/reading/README.md) — the reader whose datums a
  level judges.
- [`spiralearn/scheming/`](../../../../../../spiralearn/scheming/README.md) —
  the corpus the levels are checked against.
