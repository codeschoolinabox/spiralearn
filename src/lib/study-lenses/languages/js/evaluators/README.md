<!-- cspell:ignore embodiments -->

# languages/js/evaluators

The JavaScript language's evaluators — headless program execution driven by the
evaluation-phase lenses — and the shelf they build on. Every evaluator here
satisfies the evaluator kind's contract in
[`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md),
whose `notional-machine.md` models the kind (the human sent it with the
contract, not the language — "your recommendation", 2026-09-21, on the
pre-flight's reading of the file's own words); the execution machinery is the
language's own [`../lib/engine/`](../lib/engine/README.md), a sandboxed
streaming evaluator in a worker.

- [`run/`](./run/README.md) — runs the program to completion, streaming its
  output and settling on an outcome.
- [`intercept/`](./intercept/README.md) — runs the program and pauses at the
  seams a lens asks about, answering the lens's questions before going on.
- [`lib/`](./lib/README.md) — the shelf: the guarded worker base, the iteration
  guard and step instrumentation; two members that turned out generic
  (`execution-handle`, `environment-refusal`) moved to the package's `lib/` at
  the transport (ruled generic, 2026-09-21).

Both evaluators and the shelf sat under the package's `evaluators/` until the
layout transport's third commit (2026-09-22) — "evaluators … under each
language", the layout ruling of 2026-09-20/21; the kind's contract, README, DOCS
and notional machine moved to `contracts/evaluators/` at the sixth. A future
evaluator — the real-window `danger` evaluator the quarry still holds — is a
post-U4 unit of its own (ledger row 87).

## Navigation

- Parent: [`../README.md`](../README.md) — the JavaScript language directory.
- Contract:
  [`../../../contracts/evaluators/README.md`](../../../contracts/evaluators/README.md).
- Siblings: [`../embodiments/js/`](../embodiments/js/README.md),
  [`../lenses/`](../lenses/README.md), [`../levels/`](../levels/README.md),
  [`../lib/`](../lib/README.md).
