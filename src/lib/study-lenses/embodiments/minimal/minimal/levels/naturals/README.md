# naturals — the no-numbers-below-zero level

The one level of `minimal`: the slice of the language with no number below zero.
A program held to it may use `0`, `7` and `007`, and not `-7`.

No DOCS.md: no data crosses this module's files.

## Its judgement

`judge` reads an embodiment the `minimal` module built — its facts, opened
through that module's guard — and answers one of three ways:

- **`yes`**, with an empty report — every number the program holds is zero or
  above. The empty program is inside the level.
- **`no`** — at least one number read is below zero — whether or not reading
  stopped after it. The report has one entry per such number, in the order they
  stand, each quoting the number and carrying its span.
- **`cannot-judge`**, with an empty report — reading stopped before any number
  below zero was read, so one may stand past the point where it stopped; or the
  embodiment's facts are not the `minimal` module's — the `bare` module's, or
  any other module's.

It never throws, keeps nothing between calls, and answers the same embodiment
the same way twice.

## Its words

The level's label and its one report message are in the `minimal` module's
English catalog, [`../../catalogs/en.ts`](../../catalogs/en.ts), which the level
carries.

## Navigation

- Parent: [`../README.md`](../README.md) — the module's levels.
- The contract:
  [`../../../../../contracts/levels/`](../../../../../contracts/levels/README.md)
  — § The judgement.
