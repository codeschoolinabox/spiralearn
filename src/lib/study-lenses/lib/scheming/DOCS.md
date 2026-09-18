<!-- cspell:ignore scheming -->

# lib/scheming — retired

**This file should be deleted.** It is kept only so a link landing here says
where to go instead.

`scheming/` is a **shelf** — a folder holding a family of independent entries —
not a module, so it has no single architecture to describe and no data flow of
its own. That is the tier's own standing ruling for a `lib/`-shaped directory
[read: [`../README.md`](../README.md), human ruling 2026-09-16], applied here on
2026-09-18. A shelf documents itself with a `README.md` and nothing else.

Everything that belonged at this level is now in [`./README.md`](./README.md):
the bar, the inventory, and the four
[**structural constraints**](./README.md#structural-constraints) more than one
entry has to agree on — no runtime file at this level, no barrels and no shelf
entry point, entries do not import each other, and a published path-keyed index
is built on a null prototype.

Everything that was **architecture** belonged to an entry rather than to the
folder, and is in that entry's own document:

- [`./reading/DOCS.md`](./reading/DOCS.md) — the read stage.
- [`./skimming/DOCS.md`](./skimming/DOCS.md) — the projection, both shapes.
- [`./lib/lexing/DOCS.md`](./lib/lexing/DOCS.md) — the shared lexical seam.
