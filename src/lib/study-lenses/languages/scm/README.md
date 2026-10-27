<!-- cspell:ignore embodiments scheming datums lexing skimming -->

# scm

Scheme: the package's second language, the Track B campaign's, named by the id
ruled on 2026-09-16 (`scm`, not `scheme` or `sicp`). Today it holds the
language's reading machinery, its shapes and drawings, and a sandbox; its
embodiment module, its levels and its machine lenses are still to come, and the
contracts they will satisfy are in
[`../../contracts/`](../../contracts/README.md).

## What lives here

```text
scm/
  README.md              this file
  lib/                   the Scheme shelf: reading, skimming, expanding, shapes, and the lexical sub-tier
    README.md            the shelf's own document — a place for Scheme's helpers
    reading/             the reader — a source string into the datums it contains, or typed failures
    skimming/            a projection of the same stage — a flat n-ary array, or cons cells
    expanding/           a skim expanded by hand — derived forms into kernel forms, in skimming's shape
    shapes/              the shared Scheme shapes the drawings and lenses read
    lib/lexing/          the lexical seam reading and skimming share (the shelf's sub-tier)
    lib/README.md        the sub-tier's own document (Track B's)
  sandbox/               a live bench over reading, rebuilt by its dev server
  lenses/                the language's machine lenses — none yet; the shared drawings sit beneath
  lenses/lib/drawings/   the shared Scheme drawings and their shell — eight drawings, one shell
  embodiments/scm/       ○ Track A wave 3's hollow proof slice — one phase after source, no reader, nothing imported from the shelf (TRACK-B-LAUNCH.md B6: "Do not build it early"); Track B fills its real derivations at wave 8
  levels/                ○ Track B's — six nested levels, six evaluators (TRACK-B-LAUNCH.md § 19.1)
```

- [`lib/`](./lib/README.md) — the shelf: a place for Scheme's helpers. Its
  members include [`reading/`](./lib/reading/README.md), which drains a whole
  source string into the datums it contains with a two-way span projection tying
  each datum back to its text, and [`skimming/`](./lib/skimming/README.md), a
  projection of the same stage that drains the same string into a flat n-ary
  array for a tree view or into cons cells for a box-and-pointer one;
  [`expanding/`](./lib/expanding/README.md) rewrites a skim's derived forms into
  the kernel forms they stand for, in the skim's own shape;
  [`shapes/`](./lib/shapes/README.md) holds the shared shapes; beneath them
  [`lib/lexing/`](./lib/lib/lexing/README.md) holds the lexical seam they share
  — the shelf's sub-tier, kept as an inner `lib/` by the human's ruling ("I want
  to keep languages' top-level tidy. let's go with an inner lib/", 2026-09-21),
  so the doubled name is the ruling's.
- [`sandbox/`](./sandbox/README.md) — a live bench over reading, bundled by its
  own dev server.
- [`lenses/lib/drawings/`](./lenses/lib/drawings/README.md) — the shared React
  that keeps nine lenses from each painting their own picture: the shell and the
  eight drawings (arcs, boxes, icicle, pairs, rainbow, skyline, stack-scrub,
  tree).

## The line, applied to Scheme

The skim lens and the cons drawings are two pictures of one reading (human
ruling 2026-09-21): the reader's first move is nesting parentheses into
combinations (SICP 1.1.1), datums come after, so the skim lens is a **machine
lens** — subtractive and re-interpretive on the `scm` canon — and the skimmer is
language machinery the `scm` module publishes as an early phase (`skim` before
`read`), never re-implemented inside a lens. The text/machine line is written
out in [`../../lenses/README.md`](../../lenses/README.md).

## Notional machines under this directory

The `scm` canon — `languages/scm/notional-machine.md` — is unwritten; Track B's
Phase 0 authors it, and every lens on it above is a lens on a canon to come. One
notional machine exists here today, the reader's
([`lib/reading/notional-machine.md`](./lib/reading/notional-machine.md)), which
by the inheritance rule in [`../README.md`](../README.md) is a module specifying
its own — re-interpretive on the canon once the canon is written. The Scheme
embodiment module, when it exists, will carry the language's execution model or
inherit it.

To run what is here:
`npx vitest run --project unit src/lib/study-lenses/languages/scm` — 22 test
files, 911 tests at the authored follow-up (2026-09-22; re-measure, Track B
moves fast).

## What its owners still hold

The shelf, the shapes and the drawings moved here path-only under the human's
word ("the agents building scheming/ can adjust to a path change", 2026-09-21;
ledgered under § The layout transport, commit 7, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`). The
shelf's own documents still speak from their former places — `lib/scheming/` for
the shelf, `lenses/lib/scheme/` for the shapes, `lenses/lib/scheme-drawings/`
for the drawings: a title `# lib/scheming/lib`, tree drawings, a ruling quoted
with the shapes' former path — and so do Track B's dated handoffs under
`.planning-handoffs/scheme-lens-migration/`; those are the peer sessions' to
rewrite, with the move map they hold (ledger rows 120–122). Nothing here is
authored by Track A beyond this file and the two container READMEs under
`lenses/`.

## Navigation

- Parent: [`../README.md`](../README.md) — the language axis and its rules.
- Package: [`../../README.md`](../../README.md).
- Contracts: [`../../contracts/`](../../contracts/README.md).
- Sibling language: [`../js/`](../js/README.md).
- Track B's brief:
  `.planning-handoffs/language-agnostic-study-lenses/TRACK-B-LAUNCH.md`.
