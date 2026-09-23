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
  guard, step instrumentation, and the two members both evaluators share —
  `execution-handle` and `environment-refusal` — on this shelf where their
  importers are (ruled generic on 2026-09-21 and hoisted, back on 2026-09-23
  since nothing else imports them — ledger row 158).

Both evaluators and the shelf live under the language — "evaluators … under each
language", the layout ruling of 2026-09-20/21 — and the kind's contract, README,
DOCS and notional machine live with the other contracts under
`contracts/evaluators/` (the moves are ledgered under § The layout transport,
commits 3 and 6, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`). A future
evaluator — the real-window `danger` evaluator `evaluators-deprecated/` still
holds — is a post-U4 unit of its own (ledger row 87).

## Navigation

- Parent: [`../README.md`](../README.md) — the JavaScript language directory.
- Contract:
  [`../../../contracts/evaluators/README.md`](../../../contracts/evaluators/README.md).
- Siblings: [`../embodiments/js/`](../embodiments/js/README.md),
  [`../lenses/`](../lenses/README.md), [`../levels/`](../levels/README.md),
  [`../lib/`](../lib/README.md).
