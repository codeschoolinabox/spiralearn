<!-- cspell:ignore embodiments -->

# contracts

The four kind contracts of the study-lenses package, gathered in one directory:
what an **embodiment module** publishes, what a **lens** is, what an
**evaluator** is, and what a **language level** is. Nothing here runs in a
learner's session. Each subdirectory holds a `README.md` (the kind's mechanics
and the rules every member obeys), a `DOCS.md` (the kind's architectural sketch)
and a `types.ts` (the contract the compiler holds every member to), plus the
kind's own tests where it has them and, for the evaluator kind, its notional
machine — the model of the evaluator kind itself, not of any language's
execution.

This directory exists by the human's ruling of 2026-09-21: "what if all
contracts are under study-lenses/contracts/ instead of in a bunch of
contract-only top-levels? then only lenses/ …, languages/, orchestrate/,
contracts/ and lib/ … would be top-level"; `types/` was considered and rejected
("keep contracts"); the lens kind stays one contract ("keep the lenses together
under contracts"). A spine no longer sits at the top of its own region beside
the members that satisfy it: the members live under
[`../languages/`](../languages/README.md) and the spines here, moved path-only,
so that what a kind _is_ can be read in one place and what satisfies it in
another (the moves are ledgered under § The layout transport, commit 6, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`).

## What lives here

```text
contracts/
  README.md          this file — what a contract directory is, and the rule between them
  embodiments/       the embodiment contract: the snippet, the module, the envelope, the join contract
  lenses/            the lens-kind contract: the phases a lens declares, fit, the barring edge
  evaluators/        the evaluator-kind contract, with the kind's notional machine
  levels/            the level contract: a passive, consultable slice of a language
```

- [`embodiments/`](./embodiments/README.md) — the embodiment spine: what every
  module publishes (id, label, phase specs, goals, an applicability over the
  snippet, a builder that never throws and never rejects) and what every
  consumer may rely on — the snippet, the module contract, the embodiment
  envelope, and the join contract a second language is held to.
- [`lenses/`](./lenses/README.md) — the lens kind: one pedagogical view of the
  embodiment, offered per phase by fit; the totality rule (the gate is the
  refusal), what a phase declaration means, the rules every lens obeys.
- [`evaluators/`](./evaluators/README.md) — the evaluator kind: headless program
  execution driven by evaluation-phase lenses; the consumption laws every handle
  obeys, the outcome vocabulary, and the kind's notional machine
  ([`notional-machine.md`](./evaluators/notional-machine.md)).
- [`levels/`](./levels/README.md) — the level contract: a curated slice of a
  language packaged as data and pure functions, consulted and never in charge;
  the injection recipe and the built-in roster.

## The rule between contracts and languages

A contract states what a kind is; a language directory holds what satisfies it.
The rule is the human's, given on reading this directory (2026-09-22): "all
contracts should be language-agnostic." Its encodable half is one-directional:
anything under `contracts/` imports only from `contracts/`, and a language's
modules import their contracts, never the other way round. Its prose half is
that a contract names no language — where one does today (the embodiment
contract's worked example "the JavaScript module", the level contract's "a
curated slice of JavaScript" and its acorn types, the evaluator contract's Acorn
conventions), that is debt the contract's own Phase 0 retires (ledger row 133).
Today three edges still run the wrong way, preserved path-for-path by the
transport and each ledgered for the Phase 0 that retires it: the lens contract
imports the JS module's `Facts` type (`lenses/types.ts` — U3), the evaluator
contract and its test import the JS module (`evaluators/` — U4), and the level
contract imports two JS leaves' types (`levels/types.ts` — U5). Until they are
gone the contracts tier of the boundary rule — `contracts/**` imports only
`contracts/**` — is stated in
[DEV.md § Module Boundaries](../../../../DEV.md#module-boundaries) and not
encoded (ledger rows 112–114); the two tiers that are encoded, no region into a
sibling's `lib/` and no language into another, hold today (the first DEV.md
amendment after the transport, 2026-09-22). Other edges into `languages/js/` are
by design or foreign, not the contracts': the orchestrator's imports of the JS
module and the level roster (by design until the language table lands), a page
under `src/pages/` reaching the language's `lib/engine` from outside the
package, and `evaluators-deprecated/`'s imports of `lib/engine` and
`lib/loop-guard`, which its ruled deletion retires.

Two of the four kinds already have a second language's member on the way: the
Scheme levels are the Track B campaign's, the Scheme embodiment module is Track
A wave 3's hollow proof slice that Track B fills at wave 8 (TRACK-B-LAUNCH.md
B6: "Do not build it early"), and the join contract in
[`embodiments/`](./embodiments/README.md) is the bar both are held to.

## Navigation

- Parent: [`../README.md`](../README.md) — the package: the story, the model,
  the glossary every word here is spelled by.
- Siblings: [`../languages/`](../languages/README.md) (the members, per
  language), [`../lenses/`](../lenses/README.md) (the text lenses),
  [`../orchestrate/`](../orchestrate/README.md) (the one mounted component),
  [`../lib/`](../lib/README.md) (the generic leaves).
- The record of how this layout came to be, ruling by ruling:
  `.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md` §
  Rulings and § The layout transport.
