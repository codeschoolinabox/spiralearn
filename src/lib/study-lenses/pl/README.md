# pl

The language axis of the study-lenses package: one directory per programming
language, named by the id a snippet's `pl` carries — the language's file
extension, or a test-only language's own name. A language directory holds
everything that knows that language, and nothing here knows two.

This directory carries a `README.md` and no `DOCS.md`: it holds languages and no
machinery of its own. Each language directory, and each module inside it,
documents itself.

## What shaped it

- **A language is a directory, never a registry entry.** A language joins the
  package by adding its directory here. The id is a plain string, and no
  contract lists the languages.
- **Every language follows one pattern.** Plain text, a markup language and a
  language that is parsed and run all export the same kinds of member, each held
  to its [contract](../contracts/README.md); none gets anything special from the
  architecture. What differs is how many members a language has.
- **A language never imports another language, and never imports a lens.** What
  two languages both need is generic and lives in [`../lib/`](../lib/README.md),
  or is a contract. A language holds no lenses — every lens lives at the package
  root, whatever it supports — and no packs: translation data is fetched.
- **The axis itself holds no shelf.** A language may keep a `lib/` of its own
  helpers, and so may a module inside it; `pl/` has none, because nothing may
  sit where two languages could both reach it but here it would be neither's.

## The shape of a language directory

```text
pl/<id>/
  README.md         the language: what it is here, what it has, what it lacks
  types/            its own types — its snippet's extra fields, its program type, its facts
  catalogs/         its message catalogs — phase labels, stage-cause framings, level reports
  embodiments/      its embodiment modules, one directory each; the default carries the language's id
  evaluators/       its evaluators, each with the notional machine it emits — optional
  levels/           its language levels — optional
  lib/              its private helpers — optional
```

Only the embodiment module is required: a language with no evaluator and no
level conforms. An embodiment module comes first, and a language's evaluators
after it, since each is offered by a module.

## Members

- [`minimal/`](./minimal/README.md) — the contracts' test-only language: whole
  numbers separated by spaces. It exists so that each kind's conformance suite
  is proven against a member small enough to read whole, and so that the
  orchestrator can be shown a build that stops. No learner route reaches it.

## Navigation

- Parent: [`../README.md`](../README.md) — the package; its § The model says
  what a programming language is here.
- Siblings: [`../contracts/`](../contracts/README.md) (what each kind is),
  [`../lenses/`](../lenses/README.md) (every lens),
  [`../orchestrate/`](../orchestrate/README.md), [`../lib/`](../lib/README.md).
