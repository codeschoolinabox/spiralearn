# evaluators

The language axis of the study-lenses package: one directory per programming
language, named in full — `python`, `scheme` — or by a test-only language's own
name. A programming language is a semantics: what its programs mean. A language
directory holds what a program of that language means — its program type, its
evaluators and the notional machines they emit — and an evaluator here may wrap
another language's, as Lykn's is to wrap JavaScript's. What reads a program's
text, an embodiment module, lives beside this axis, in the language's folder
under [`../embodiments/`](../embodiments/README.md).

This directory carries a `README.md` and no `DOCS.md`: it holds languages and no
machinery of its own. Each language directory, and each module inside it,
documents itself.

## What shaped it

- **A language is a directory, never a registry entry.** A language joins the
  package by adding its directory here. The id is a plain string, and no
  contract lists the languages.
- **Everything a snippet is written in follows one pattern.** Plain text, a
  markup language and a programming language all export the same kinds of
  member, each held to its [contract](../contracts/README.md); none gets
  anything special from the architecture. What differs is how many members each
  has.
- **A language imports another only by its public surface, and never imports a
  notation or a lens.** An evaluator imports any evaluator, of any language and
  at any depth, by that evaluator's public surface — and that language's program
  type, under its `types/` — and never a shelf inside another language: a leaf
  two languages need lives in [`../lib/`](../lib/README.md) where it knows no
  language, on its language's public surface where it knows one, or is a
  contract. An embodiment module imports any language's evaluators, by their
  public surface. Until `eslint-rules/study-lenses-axes/` is wired, the lint
  holds the older, closed rule. The other way round is refused: nothing here
  imports anything under [`../embodiments/`](../embodiments/README.md), the
  catalogs a language's modules share included. A language holds no lenses —
  every lens lives at the package root, whatever it reads — and no packs:
  translation data is fetched.
- **The axis itself holds no shelf.** A language may keep a `lib/` of its own
  helpers, and so may a module inside it; `evaluators/` has none, because
  nothing may sit where two languages could both reach it but here it would be
  neither's.

## The shape of a language directory

```text
evaluators/<language>/
  README.md         the language: what it is here, what it has, what it lacks
  names.ts          the language's names on this axis — the label and the description a learner reads
  catalogs/         the catalogs that word them
  types/            its own types — its program type
  <evaluator>/      one of its evaluators, with its names and the notional machine it emits — optional, a directory each
  lib/              its private helpers — optional
```

A language needs one embodiment module and no evaluator: with none, its
directory holds little more than its README. Its embodiment modules, each with
its own facts, and its own catalogs and levels where it has them, are
directories of its folder under [`../embodiments/`](../embodiments/README.md),
where its snippet's extra fields and the catalogs several of its modules share
sit too; an embodiment module comes first, and a language's evaluators after it,
since only a module offers one.

## Members

- [`minimal/`](./minimal/README.md) — the contracts' test-only language:
  integers separated by whitespace, or by commas in its second notation. It
  exists so that each kind's conformance suite is proven against a member small
  enough to read whole, and so that the orchestrator can be shown a build that
  stops. No learner route reaches it.

## Navigation

- Parent: [`../README.md`](../README.md) — the package; its § The model says
  what a programming language is here.
- Siblings: [`../embodiments/`](../embodiments/README.md) (the embodiment
  modules), [`../contracts/`](../contracts/README.md) (what each kind is),
  [`../lenses/`](../lenses/README.md) (every lens),
  [`../orchestrate/`](../orchestrate/README.md), [`../lib/`](../lib/README.md).
