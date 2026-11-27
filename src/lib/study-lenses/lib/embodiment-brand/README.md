# embodiment-brand

The one immutability boundary of the package. Every embodiment module passes
what it built through `freezeAndBrand`, which deep-freezes it and marks it as
built; `isEmbodiment` recognises that mark. Together they are what makes "only a
build creates an embodiment" something a holder can check rather than trust.

No DOCS.md: no data crosses this module's files.

## What it does

- **`freezeAndBrand`** takes the embodiment a module assembled and the module's
  freeze exceptions — objects reachable from the embodiment that the module
  holds but does not own — and returns the same object, deep-frozen and branded.
  Everything reachable is frozen except what the exceptions name; the
  evaluations' functions are frozen as objects and stay callable. An
  embodiment's static entities are reached many ways — from the facts, from both
  indexes of its entwinement, from one another — and their ties may run in
  circles: an object met a second time is not walked again, so shared and cyclic
  references are frozen once and the walk ends.
- **`isEmbodiment`** takes any value and says whether `freezeAndBrand` returned
  it. It is how the orchestrator tells an embodiment a lens raised from a
  hand-made object of the same shape.

## What the brand is

A runtime mark, not a type: the compiler accepts a literal of the embodiment's
shape wherever an embodiment is expected, and only `isEmbodiment` tells the two
apart. The mark belongs to the object `freezeAndBrand` returned and to no copy
of it — a spread, a structured clone or a JSON round trip of an embodiment is
not an embodiment. It says nothing of which module built the object or whose
facts it holds: `module` on the embodiment names the first, and that module's
`guard` answers the second.

## What crosses the boundary

**In** — an embodiment as a module assembled it, not yet frozen; the module's
freeze exceptions. Or, for `isEmbodiment`, anything.

**Out** — the same embodiment, frozen and branded; or a boolean.

**Imports** — the embodiment kind's types, type-only, and the package's
deep-freeze utilities: `deepFreezeExcept` is the walk it is built on. It knows
no language, no lens and nothing of the orchestrator.

## Glossary

- **brand** — the mark `freezeAndBrand` leaves, by which a holder can tell an
  embodiment was built.
- **freeze exception** — an object reachable from an embodiment that its module
  holds but does not own, which the freeze must not reach.

## Navigation

- Parent: [`../README.md`](../README.md) — the package's shelf of generic
  leaves.
- The contract it serves:
  [`../../contracts/embodiments/`](../../contracts/embodiments/README.md) — its
  join contract, clause 7, and its data twin's § Identity.
- [`../utils/`](../utils/README.md) — the deep-freeze utilities it is built on.
