# features

The features kind: how the language features a program uses are named and
listed. One pass over a program lists them, and two judgements read the list —
whether a human language's translation covers the program, and whether the
program stays inside a level. This directory fixes only the envelope those
readers share. The package [README](../../README.md) owns what the shared words
mean; this document owns the contract they name.

No DOCS.md: no data crosses this module's files.

## The contract

A **feature** is whatever the embodiment module that reads a program counts as
one: a keyword, a builtin, a special form, a kind of statement. The contract
says two things about it and nothing more ([`types.ts`](./types.ts)):

- a feature has an **id**, a string its module mints, unique within that module
  — or its language's, where several of the language's modules share their ids;
- an embodiment carries the **features list** of its program — each id the
  program uses, once.

**Every module defines its own features.** The contract names no feature and no
category of feature. Which constructs count, how finely they are cut, what an id
looks like and what data a module keeps about a feature — where it is used, how
often, which form it took — are that module's, in its own directory. A module
that wants its ids checked types them as a union there.

**Everyone else reads ids as opaque strings.** A pack lists the ids it
translates; a level lists or tests the ids it admits; the coverage check
compares the list with what a translation covers, among the features the
module's lexicon names. None of them knows what an id means, so each works on
any module's programs without knowing it. A consumer that does know the module —
one of its levels, a lens that reads it — reads more through that module's own
types and its guard.

## What the list is not

It is not the program's facts: where a feature occurs and what surrounds it stay
in the module's own truth about the program. It is not a verdict: a list says
what is used, and a level or a coverage check says what that means.

## Glossary — the kind's terms

- **feature** — one thing an embodiment module counts as a feature of the
  programs it reads; defined by that module.
- **feature id** — the string a module mints for a feature; opaque outside the
  module.
- **features list** — the ids of the features one program uses, each once;
  carried by the program's embodiment.

## Navigation

- Parent: [`../README.md`](../README.md).
- [`types.ts`](./types.ts) — `FeatureId`, `Features`.
- Readers of the list: [`../pack/`](../pack/README.md) (coverage) and
  [`../levels/`](../levels/README.md) (a level's judgement).
