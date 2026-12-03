# contracts

The kind contracts of the study-lenses package, gathered in one directory: what
a **snippet** is, how a program's **features** are listed, what a **pack** and
its coverage are, what a **message** and a catalog are, what the text **map**
and a static entity are, what a **notional machine** is, what an **evaluator**
is, what an **embodiment module** publishes, what a **language level** is, and
what a **lens** is. Nothing here runs in a learner's session. Each subdirectory
holds a `README.md` (the kind's mechanics and the rules every member obeys) and
a `types.ts` (the contract the compiler holds every member to); a `DOCS.md` (the
kind's architectural sketch) where data crosses the kind's files or its members'
hands, and the README's no-DOCS line where it does not; the kind's own tests
where it has them; and the twins two kinds owe — the evaluator kind's machine
twin, the model of the handle every evaluator answers with, and the embodiment
kind's data twin, the model of who holds an embodiment and for how long.

Every contract sits here rather than in a contract-only directory of its own
beside its members, so that the package's top level is `lenses/`,
`embodiments/`, `evaluators/`, `orchestrate/`, `contracts/`, `lib/` and
`components/`; the directory is `contracts/`, not `types/`. The members live
under [`../embodiments/`](../embodiments/README.md),
[`../evaluators/`](../evaluators/README.md) and
[`../lenses/`](../lenses/README.md), and the contracts here, so that what a kind
_is_ can be read in one place and what satisfies it in another.

## What lives here

```text
contracts/
  README.md          this file — what a contract directory is, and the rule between them
  snippet/           a program as written, and the two ids it carries
  features/          how the language features a program uses are named and listed
  map/               a span of source, the text map between a program's two texts, and the static entity
  message/           learner copy as a message id with typed slots, and the catalog that words it
  pack/              translation data for one language in one human language, coverage, and the translations root
  nm/                a notional machine: an event vocabulary and the state its events change
  evaluators/        the evaluator-kind contract, with the kind's machine twin
  embodiments/       the embodiment contract: the module, the build input, the envelope, the join contract; its data twin
  levels/            the level contract: a passive, consultable slice of a language
  lenses/            the lens-kind contract: a mount function and its declarations
```

The kinds build on one another in that order; none imports a kind listed below
it.

- [`snippet/`](./snippet/README.md) — a program as written: `source`,
  `extension`, `hl`, an optional `title`, and the fields a language adds, in its
  folder under `embodiments/`.
- [`features/`](./features/README.md) — the envelope by which a program's
  features are listed: ids an embodiment module mints, read as opaque strings by
  everyone else.
- [`map/`](./map/README.md) — the span, in UTF-16 code units; the text map
  between the source as written and the canonical source; and the static entity,
  with the two indexes that reach one.
- [`message/`](./message/README.md) — everything a learner reads about a
  program, as a message id with typed slots; the catalog; resolving.
- [`pack/`](./pack/README.md) — translation data and the coverage answer, both
  provisional, read inside at one seam; and the translations root they are
  fetched from, opaque outside it.
- [`nm/`](./nm/README.md) — the notional machine: events with reversible diffs,
  the functions that apply and revert them, the filtering configuration.
- [`evaluators/`](./evaluators/README.md) — the evaluator kind: headless program
  execution; the consumption laws every handle obeys, the outcome vocabulary,
  and the kind's machine twin
  ([`machine-twin.md`](./evaluators/machine-twin.md)).
- [`embodiments/`](./embodiments/README.md) — the embodiment kind: what every
  module publishes — an id, its names, its language, the extensions it reads,
  the evaluators it lists, phase specs, a builder that never throws and never
  rejects, a guard. And what every consumer may rely on: the build input, the
  embodiment, and the join contract every language is held to. Its data twin is
  [`data-model.md`](./embodiments/data-model.md).
- [`levels/`](./levels/README.md) — the level contract: a curated slice of a
  language packaged as data and a pure judgement, consulted and never in charge;
  the three answers and the unworded report.
- [`lenses/`](./lenses/README.md) — the lens kind: one pedagogical view of the
  embodiment, a mount function listed where what it reads and draws fits the
  picked entry of the `pl` slot and its applicability holds; the totality rule
  (refusal before mount) and the rules every lens obeys.

## The rule between contracts and languages

A contract states what a kind is; a notation or a language directory holds what
satisfies it. The rule is the human's: all contracts are language-agnostic. Its
encodable half is one-directional: anything under `contracts/` imports only from
`contracts/`, and the modules of a notation or a language import their
contracts, never the other way round —
[DEV.md § Module Boundaries](../../../../DEV.md#module-boundaries) states that
tier. Its prose half is that a contract names no language: an example in a
contract's prose may mention one in passing, and no contract's types, rules or
conformance suite know one. The same holds of frameworks: a contract imports
none, which is why a lens and the public door are DOM mount functions.

What a kind cannot type is held by a **conformance suite**: a registering
factory under the kind's `tests/`, carrying no `.test.ts` suffix so that the
unit project never collects it on its own, which every member's own tests call
with that member. A clause one language satisfies and another does not then
fails the second language's run and no other. The embodiment, level, lens and
notional-machine kinds each have one. A factory imports only `contracts/` and
the test runner; the tests that call it live with the member they prove.

## Entwinement — one word, every tie

**Entwinement** is the binding of everything static about a program: every
stage's data tied to the other stages' and to the text, and every event of a run
tied back to that data. Its first strand is the tie between a program's two
texts: the source as its author wrote it, in their human language, and the
canonical source, in English, which every stage after canonicalizing runs on.
The [map kind](./map/README.md) types that strand — the **text map** an
embodiment carries — and the vocabulary of the rest: the **static entity**, the
header every piece of static data a language publishes carries, and the two
indexes, by id and by canonical offset, through which a consumer that knows no
language reaches one without walking a tree. The word is defined here so every
contract and every language uses the one word for it.

A module that reads a program ties what it built back to the characters it read
— each entity's span, which the shared header carries — and each stage's data to
the others': a token to the node it belongs to, a node to its tokens, a scope to
the node that opens it. Every language is encouraged to tie as deeply as its
data allows. The ties among its entities are the language's own: references
among its own frozen objects, kept in its facts in whatever shape it gives them,
with no type here. What is shared is the header each entity carries, and the
`entwinement` member of an [embodiment](./embodiments/README.md), which holds
the two indexes over the same objects — both empty for a module with nothing to
tie.

The binding runs one way. An [event](./nm/README.md) names the static entities
its moment belongs to, by id; nothing static names a run, an event or a step.
How deep a language ties is its own, and no suite measures it. What the
embodiment conformance suite holds is that the indexes a module publishes are
sound — every entity filed under its own id and stage, every span inside the
canonical source, the same stage keys for every program, two builds of one input
publishing the same ids — and that nothing static reaches a run
([the join contract](./embodiments/README.md#the-join-contract), clauses 13 and
14).

## Navigation

- Parent: [`../README.md`](../README.md) — the package: the story, the model,
  the glossary every word here is spelled by.
- Siblings: [`../embodiments/`](../embodiments/README.md) (the embodiment
  modules, with their levels), [`../evaluators/`](../evaluators/README.md) (the
  languages, with their evaluators), [`../lenses/`](../lenses/README.md) (the
  lenses), [`../orchestrate/`](../orchestrate/README.md) (the orchestrator,
  behind the public door), [`../lib/`](../lib/README.md) (the generic leaves).
