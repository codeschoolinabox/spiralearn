<!-- cspell:ignore embodiments scheming datums lexing skimming -->

# scm

Scheme: the package's second language, named by its id, `scm` — never `scheme`
or `sicp`. Today it holds the language's reading machinery, its shapes and
drawings, a sandbox, its embodiment module, its six static levels and one
machine lens; its evaluators are being built: the substitution evaluator and the
environment evaluator each run a program end to end, and only the substitution
evaluator is on a live bench so far. The contracts its members satisfy or mirror
are in [`../../contracts/`](../../contracts/README.md).

## What lives here

```text
scm/
  README.md              this file
  lib/                   the Scheme shelf: reading, skimming, expanding, shapes, evaluating, substituting, framing, and the lexical sub-tier
    README.md            the shelf's own document — a place for Scheme's helpers
    reading/             the reader — a source string into the datums it contains, or typed failures
    skimming/            a projection of the same stage — a flat n-ary array, or cons cells
    expanding/           a skim expanded by hand — derived forms into kernel forms, in skimming's shape
    shapes/              the shared Scheme shapes the drawings and lenses read
    evaluating/          the data the evaluators compute with — values, the heap, the primitives, the printer
    substituting/        the substitution model's machine — one expression rewritten a step at a time
    framing/             the environment model's machine — expressions evaluated in frames, one step at a time
    lib/lexing/          the lexical seam reading and skimming share (the shelf's sub-tier)
    lib/README.md        the sub-tier's own document
  sandbox/               a live bench over reading, skimming, expanding and the embodiment, with the corpus to load
  lenses/                the language's machine lenses — slot-fill so far; the shared drawings sit beneath
  lenses/slot-fill/      the slot-fill exercise — hide a skim's leaves, keep the brackets, put them back
  lenses/lib/README.md   the lens shelf's document — empty since the drawings moved to components/
  lenses/components/drawings/  the shared Scheme drawings and their shell — eight drawings, one shell
  embodiments/scm/       the Scheme embodiment module — a program's tokens, read, skim and expansion behind the module's mark; three phases
  levels/                six static levels, one per stage of SICP, each a filter on the learner's source
  evaluators/            ○ one evaluator per semantic model — substitution runs programs, watched on a live bench; the environment model runs programs too, on no bench yet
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
  — the shelf's sub-tier, kept as an inner `lib/` so the language's top level
  stays tidy; the doubled name is deliberate.
- [`sandbox/`](./sandbox/README.md) — a live bench over the reader, the skimmer,
  the expander and the embodiment module, bundled by its own dev server, which
  also loads the programs of `spiralearn/scheming/`.
- [`embodiments/scm/`](./embodiments/scm/README.md) — the Scheme embodiment
  module: it opts in for a snippet that lists Scheme, builds the program's
  tokens, read, skim and expansion as its facts behind the module's own mark,
  and publishes three phases after `source` — the tokens, the read and the
  expansion — with the one barring edge their failures set.
- [`lenses/slot-fill/`](./lenses/slot-fill/README.md) — the slot-fill exercise,
  the language's first machine lens: it lifts a seeded fraction of a skim's
  leaves into a shuffled bank and judges each chip a learner puts back.
- [`lenses/components/drawings/`](./lenses/components/drawings/README.md) — the
  shared React that keeps nine lenses from each painting their own picture: the
  shell and the eight drawings (arcs, boxes, icicle, pairs, rainbow, skyline,
  stack-scrub, tree).
- [`levels/`](./levels/README.md) — the language's six static levels, one per
  stage of SICP, nested so each admits every form the one below it does. A level
  is a filter on the code the learner wrote: it checks the reader's datums
  before any expansion and, for a form it refuses, names the level that admits
  it, where one does. A level carries no events and no machine. Every corpus
  program is checked to be admitted at its directory's level and refused at the
  one below.
- [`evaluators/`](./evaluators/README.md) — ○ one evaluator per semantic model —
  SICP's substitution model and its environment model — each running the
  programs its model can describe, whichever level admits them, and each its own
  machine on the shelf: [`lib/substituting/`](./lib/substituting/README.md) for
  substitution, [`lib/framing/`](./lib/framing/README.md) for the environment
  model, both computing with the values on
  [`lib/evaluating/`](./lib/evaluating/README.md). Levels and evaluators are two
  axes and map many to many: a level says what a program may be written with, an
  evaluator how it runs, and neither is defined by the other.
- [`spiralearn/scheming/`](../../../../../spiralearn/scheming/README.md) —
  outside this directory, a corpus of Scheme programs, one directory per level,
  that the levels, the evaluators and the lenses are tested against.

## The line, applied to Scheme

The skim lens and the cons drawings are two pictures of one reading: the
reader's first move is nesting parentheses into combinations (SICP 1.1.1),
datums come after, so the skim lens is a **machine lens** — subtractive and
re-interpretive on the reader's machine
([`lib/reading/notional-machine.md`](./lib/reading/notional-machine.md)). The
skim is language machinery — the skimmer on the language's shelf, its result
carried in the embodiment module's facts, an internal reading of the source and
not a phase — never re-implemented inside a lens: two lenses must not disagree
about one program. The text/machine line is defined in the lens contract,
[`../../contracts/lenses/`](../../contracts/lenses/README.md), and its
operational test is in [`../../lenses/README.md`](../../lenses/README.md).

## Notional machines under this directory

Scheme has no single canon — no `languages/scm/notional-machine.md` — and is not
meant to have one: a Scheme program runs under more than one semantic model, and
each model is its own machine. Each evaluator's `notional-machine.md` is defined
by its events — the vocabulary of what that machine does as a program runs — and
lenses choose how to show those events, so two lenses drawing one evaluator draw
from the same events: a lens may show fewer, never others. Levels carry no
machine: they filter source and never run it. Three notional machines exist here
today: the reader's
([`lib/reading/notional-machine.md`](./lib/reading/notional-machine.md)), a
module specifying its own; the substitution evaluator's
([`evaluators/substitution/notional-machine.md`](./evaluators/substitution/notional-machine.md));
and the environment evaluator's
([`evaluators/environment/notional-machine.md`](./evaluators/environment/notional-machine.md))
— these two each defined by its events. This is where Scheme departs from the
inheritance rule in [`../README.md`](../README.md), which gives each language
one canon: Scheme's programs run under more than one model, so it has none. The
Scheme embodiment module carries no execution model yet: the events belong to
the evaluators, which consume the embodiment it builds.

To run what is here:
`npx vitest run --project unit src/lib/study-lenses/languages/scm`.

## Documents that still speak from former paths

The shelf, the shapes and the drawings moved here path-only, and some of their
own documents and code comments still name their former places — `lib/scheming/`
for the shelf, `lenses/lib/scheme/` for the shapes,
`lenses/lib/scheme-drawings/` and then `lenses/lib/drawings/` for the drawings:
titles, tree drawings, prose, a quoted rule and code comments. They are listed
by
`git grep -n -E "lib/scheming|lenses/lib/scheme/|scheme-drawings|lib/drawings" -- src/lib/study-lenses/languages/scm`.

## Navigation

- Parent: [`../README.md`](../README.md) — the language axis and its rules.
- Package: [`../../README.md`](../../README.md).
- Contracts: [`../../contracts/`](../../contracts/README.md).
- Sibling language: [`../js/`](../js/README.md).
