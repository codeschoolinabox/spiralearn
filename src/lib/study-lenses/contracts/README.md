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

Every contract sits here rather than in a contract-only directory of its own at
the top of the package, so that the package's top level is `lenses/`,
`languages/`, `orchestrate/`, `contracts/` and `lib/`; the directory is
`contracts/`, not `types/`, and the lenses stay together under one contract —
both its forms. A spine no longer sits at the top of its own region beside the
members that satisfy it: the members live under
[`../languages/`](../languages/README.md) and the spines here, so that what a
kind _is_ can be read in one place and what satisfies it in another.

## What lives here

```text
contracts/
  README.md          this file — what a contract directory is, and the rule between them
  embodiments/       the embodiment contract: the snippet, the module, the envelope, the join contract
  lenses/            the lens-kind contract, in two forms: the phases a lens declares, fit, the barring edge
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
  refusal), what a phase declaration means, the rules every lens obeys; and its
  two forms, over the JavaScript embodiment and over the generic one.
- [`evaluators/`](./evaluators/README.md) — the evaluator kind: headless program
  execution driven by evaluation-phase lenses; the consumption laws every handle
  obeys, the outcome vocabulary, and the kind's notional machine
  ([`notional-machine.md`](./evaluators/notional-machine.md)).
- [`levels/`](./levels/README.md) — the level contract: a curated slice of a
  language packaged as data and pure functions, consulted and never in charge;
  the injection recipe and the built-in roster.

## The rule between contracts and languages

A contract states what a kind is; a language directory holds what satisfies it.
The rule is the human's: all contracts are language-agnostic. Its encodable half
is one-directional: anything under `contracts/` imports only from `contracts/`,
and a language's modules import their contracts, never the other way round. Its
prose half is that a contract names no language — where one does today (the
embodiment contract's worked example "the JavaScript module", the level
contract's "a curated slice of JavaScript" and its acorn types, the evaluator
contract's Acorn conventions), that is debt each contract's own Phase 0 retires.
Today three edges still run the wrong way: the lens contract's JavaScript form
imports the JS module's `Embodiment` and `Gateable` types (`lenses/types.ts`;
its generic form imports only `embodiments/`), the evaluator contract and its
test import the JS module (`evaluators/`), and the level contract imports two JS
leaves' types (`levels/types.ts`). Until they are gone the contracts tier of the
boundary rule — `contracts/**` imports only `contracts/**` — is stated in
[DEV.md § Module Boundaries](../../../../DEV.md#module-boundaries) and not
encoded; the two tiers that are encoded, no region into a sibling's `lib/` and
no language into another, hold today. Other edges into `languages/js/` are by
design or foreign, not the contracts': the orchestrator's imports of the JS
module and the level roster (by design until the language table lands), a page
under `src/pages/` reaching the language's `lib/engine` from outside the
package, and `evaluators-deprecated/`'s imports of `lib/engine` and
`lib/loop-guard`, which that tree's planned deletion retires.

Two of the four kinds have a second language's member: the Scheme embodiment
module,
[`../languages/scm/embodiments/scm/`](../languages/scm/embodiments/scm/README.md),
publishing three phases after `source` — the tokens, the read and the expansion
— with the skim beside them in its facts; and slot-fill,
[`../languages/scm/lenses/slot-fill/`](../languages/scm/lenses/slot-fill/README.md),
a lens in the contract's generic form. Scheme's levels,
[`../languages/scm/levels/`](../languages/scm/levels/README.md), declare their
own type, with the level contract's key, label and validate — over the reader's
datums, not the parse facts — and, of its docs, the reference alone: none of its
snippet types, editor support, models or notional-machine documentation; its
evaluators,
[`../languages/scm/evaluators/`](../languages/scm/evaluators/README.md), mirror
the evaluator contract in their own types. Neither imports its contract. The
join contract in [`embodiments/`](./embodiments/README.md) is the bar a second
language's embodiment is held to.

## Entwinement — one concept, no type

A language that reads a program may tie what it built back to the characters it
read: **entwinement**, the binding between the source's spans and the paths of
the tree a language reads. JavaScript's module publishes it as its `entwined`
stage; Scheme's skim publishes `spans`, one span per tree path. The word is
defined here so every contract and every language uses the one word for it. It
is not a type: the generic embodiment holds a barring edge and opaque facts, and
where a language's facts carry its binding, and in what shape, is that
language's own.

## Navigation

- Parent: [`../README.md`](../README.md) — the package: the story, the model,
  the glossary every word here is spelled by.
- Siblings: [`../languages/`](../languages/README.md) (the members, per
  language), [`../lenses/`](../lenses/README.md) (the text lenses),
  [`../orchestrate/`](../orchestrate/README.md) (the one mounted component),
  [`../lib/`](../lib/README.md) (the generic leaves).
