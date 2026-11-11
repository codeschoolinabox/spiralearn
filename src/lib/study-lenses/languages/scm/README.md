<!-- cspell:ignore embodiments scheming datums lexing skimming -->

# scm

Scheme: the package's second language, named by its id, `scm` — never `scheme`
or `sicp`. Today it holds the language's reading machinery, its shapes and
drawings, a sandbox, its embodiment module and one machine lens; its levels are
still to come. The contracts its members satisfy are in
[`../../contracts/`](../../contracts/README.md).

## What lives here

```text
scm/
  README.md              this file
  lib/                   the Scheme shelf: reading, skimming, expanding, shapes and lexing
    README.md            the shelf's own document — a place for Scheme's helpers
    reading/             the reader — a source string into the datums it contains, or typed failures
    skimming/            a projection of the same stage — a flat n-ary array, or cons cells
    expanding/           a skim expanded by hand — derived forms into kernel forms, in skimming's shape
    shapes/              the shared Scheme shapes the drawings and lenses read
    lexing/              the lexical seam reading and skimming share
    lib/README.md        the former sub-tier's document, from before lexing moved up
  sandbox/               a live bench over reading, rebuilt by its dev server
  lenses/                the language's machine lenses — slot-fill so far; the shared drawings sit beneath
  lenses/slot-fill/      the slot-fill exercise — hide a skim's leaves, keep the brackets, put them back
  lenses/lib/README.md   the lens shelf's document — empty since the drawings moved to components/; its member sentence predates the move
  lenses/components/drawings/  the shared Scheme drawings and their shell — eight drawings, one shell
  embodiments/scm/       the Scheme embodiment module — a program's skim behind the module's mark; no phase after source yet
  levels/                ○ six nested levels, six evaluators — none written yet
```

- [`lib/`](./lib/README.md) — the shelf: a place for Scheme's helpers. Its
  members include [`reading/`](./lib/reading/README.md), which drains a whole
  source string into the datums it contains with a two-way span projection tying
  each datum back to its text, and [`skimming/`](./lib/skimming/README.md), a
  projection of the same stage that drains the same string into a flat n-ary
  array for a tree view or into cons cells for a box-and-pointer one;
  [`expanding/`](./lib/expanding/README.md) rewrites a skim's derived forms into
  the kernel forms they stand for, in the skim's own shape;
  [`shapes/`](./lib/shapes/README.md) holds the shared shapes; and
  [`lexing/`](./lib/lexing/README.md) holds the lexical seam they share, beside
  them since it moved up from the inner `lib/` — its own documents still
  describe it as the sub-tier, not a member.
- [`sandbox/`](./sandbox/README.md) — a live bench over reading, bundled by its
  own dev server.
- [`embodiments/scm/`](./embodiments/scm/README.md) — the Scheme embodiment
  module: it opts in for a snippet that lists Scheme, builds the program's skim
  as its facts behind the module's own mark, and publishes no phase after
  `source` yet.
- [`lenses/slot-fill/`](./lenses/slot-fill/README.md) — the slot-fill exercise,
  the language's first machine lens: it lifts a seeded fraction of a skim's
  leaves into a shuffled bank and judges each chip a learner puts back.
- [`lenses/components/drawings/`](./lenses/components/drawings/README.md) — the
  shared React that keeps nine lenses from each painting their own picture: the
  shell and the eight drawings (arcs, boxes, icicle, pairs, rainbow, skyline,
  stack-scrub, tree).

## The line, applied to Scheme

The skim lens and the cons drawings are two pictures of one reading: the
reader's first move is nesting parentheses into combinations (SICP 1.1.1),
datums come after, so the skim lens is a **machine lens** — subtractive and
re-interpretive on the `scm` canon. The skim is language machinery — the skimmer
on the language's shelf, its result carried in the embodiment module's facts, an
internal reading of the source and not a phase — never re-implemented inside a
lens: two lenses must not disagree about one program. The text/machine line is
defined in the lens contract,
[`../../contracts/lenses/`](../../contracts/lenses/README.md), and its
operational test is in [`../../lenses/README.md`](../../lenses/README.md).

## Notional machines under this directory

The `scm` canon — `languages/scm/notional-machine.md` — is unwritten, and every
lens on it above is a lens on a canon to come. One notional machine exists here
today, the reader's
([`lib/reading/notional-machine.md`](./lib/reading/notional-machine.md)), which
by the inheritance rule in [`../README.md`](../README.md) is a module specifying
its own — re-interpretive on the canon once the canon is written. The Scheme
embodiment module carries no execution model yet; it will carry the language's
or inherit it.

To run what is here:
`npx vitest run --project unit src/lib/study-lenses/languages/scm`.

## Documents that still speak from former paths

The shelf, the shapes and the drawings moved here path-only, and some of their
own documents and code comments still name their former places — `lib/scheming/`
for the shelf, `lenses/lib/scheme/` for the shapes,
`lenses/lib/scheme-drawings/` and then `lenses/lib/drawings/` for the drawings,
`lib/lib/lexing/` for the lexer: titles, tree drawings, prose, a quoted rule and
code comments. They are listed by
`git grep -n -E "lib/scheming|lenses/lib/scheme/|scheme-drawings|lenses/lib/drawings|lib/lib/lexing" -- src/lib/study-lenses/languages/scm`.
The lexer's and the drawings' moves also left relative links that name their
former places, many of them now broken, which that grep does not find:
`../lib/lexing/` under `lib/`
(`git grep -n "\.\./lib/lexing" -- src/lib/study-lenses/languages/scm/lib`),
`../../reading/` and `../../skimming/` under `lib/lexing/`
(`git grep -n -E "\.\./\.\./(reading|skimming)/" -- src/lib/study-lenses/languages/scm/lib/lexing`),
and `lib/drawings/` under `lenses/`
(`git grep -n "lib/drawings/" -- src/lib/study-lenses/languages/scm/lenses`).

## Navigation

- Parent: [`../README.md`](../README.md) — the language axis and its rules.
- Package: [`../../README.md`](../../README.md).
- Contracts: [`../../contracts/`](../../contracts/README.md).
- Sibling language: [`../js/`](../js/README.md).
