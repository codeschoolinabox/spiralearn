# embodiments

The notation axis of the study-lenses package: one directory per language, named
in full, holding that language's embodiment modules, one directory per module. A
module's directory is named for the first file extension it reads, or has a name
of its own where several modules read one, as a test-only module has. A module's
id is its directory's path here, its folders joined by `:` — `minimal:bare`. A
**notation** is one way of writing a language's programs: the marks and their
grammar, never the editor that makes them. An embodiment module reads a notation
and builds the embodiment every consumer works from; what the language whose
programs it produces means lives beside this axis, under
[`../evaluators/`](../evaluators/README.md). A keyword translation of a notation
is a notation of the same language too, and has no directory here: a module
reads it at build, through a pack. A module's directory is one module, not one
notation — two modules may read one notation — and where the boundary rule names
a notation, it means such a directory.

This directory carries a `README.md` and no `DOCS.md`: it holds language
folders, each holding modules, and no machinery of its own. Each module
documents itself.

## What shaped it

- **A program's data flows text, then embodiment, then the rest.** What reads a
  text sits here; what a program means — its program type, its evaluators and
  the notional machines they emit — sits with its language, under
  [`../evaluators/`](../evaluators/README.md). So two modules of one language
  are two directories in its folder here and one folder there.
- **A module is a directory, never a registry entry.** A module joins the
  package by adding its directory to its language's folder here. Once its rule
  is wired, the lint judges the module's imports by where it sits, naming no
  module
  ([`eslint-rules/study-lenses-axes/`](../../../../eslint-rules/study-lenses-axes/README.md)).
  Until that rule is wired, [`eslint.config.mjs`](../../../../eslint.config.mjs)
  lists each module with its path and the languages it produces, and holds it to
  the older, closed rule.
- **A module imports any module or evaluator, of any language, by its public
  surface, and never a shelf inside it** — what another language's folder here
  shares among its modules included. A module that extends another's reading, in
  its own language or another's, takes the pieces it needs from that module's
  public surface. A tokenizer or a syntax tree another module reuses is
  published there, or moves to the package's `lib/` where it knows no language.
  A language imports no notation, and no notation imports a lens
  ([DEV.md § Module Boundaries](../../../../DEV.md#module-boundaries)).
- **A module declares the file extensions it reads, and there is no default
  module.** A snippet carries its extension, and every module that declares it
  builds the snippet; where none does the snippet is not offered. A version or a
  mode of one extension is another module, or a field its language adds to the
  snippet, and what a learner sees of several modules is the orchestrator's. A
  module may read more than one extension, and two modules that read one
  extension are two directories. A language may so have several modules — each
  builds the same kind of thing from a snippet, by its own reading of the
  notation.
- **Tokenizing, the lexicon, the features list and the pack are the module's.**
  How the source it reads is split into tokens, the English word of each feature
  a pack may translate, which features a program uses and which pack its builds
  take are each module's own, not its language's: two notations of one language
  may spell its keywords differently.
- **A notation's grammar is not typed.** The module's parser or reader states
  it, and its tests prove it. What a module publishes is typed, by the
  [embodiment contract](../contracts/embodiments/README.md): the embodiment, its
  own facts behind its guard, the features list.
- **The axis itself holds no shelf.** A module may keep a `lib/` of its own
  helpers; `embodiments/` has none, because nothing may sit where two languages'
  modules could both reach it but here it would be neither's.

## The shape of a language folder and a notation directory

```text
embodiments/<language>/
  README.md         the language's folder on this axis: its modules and what they share
  names.ts          the language's names on this axis — the label and the description a learner reads
  types/            the language's snippet type — the fields it adds to a snippet — optional
  catalogs/         its message catalogs — its names, and what several of its embodiment modules word alike
  <module>/         one module — named for the first extension it reads, or by a name of its own where several read one or it is test-only; its id is <language>:<module>
    README.md       the module: its lifecycle, what it builds, its guard
    index.ts        the embodiment module (default export) — its own names and the evaluators it lists among its declarations
    types/          its own types — its facts
    catalogs/       its message catalogs — its names, the labels of the phases it alone declares, its stage causes' framings, its levels' reports
    levels/         the language levels that judge what it builds, each a subset of this notation — optional
    lib/            its private helpers — optional
```

## Members

One language folder, [`minimal/`](./minimal/README.md). All three of its modules
are modules of the contracts' test-only language,
[`minimal`](../evaluators/minimal/README.md), which has several so that the
embodiment contract's conformance suite is proven against the shapes a module
can take. One lists some of its language's evaluators, one lists none, and one
reads a second notation of the language, lowers it to the first and lists them
all. Two declare the one extension `minimal`, so a `minimal` snippet is one both
build; the third declares `commas`, and a `commas` snippet is built by it alone.

- [`minimal/minimal/`](./minimal/minimal/README.md) — three phases, a reading
  stage that fails on a word that is not a number, the features list, and the
  evaluations of two of the language's three evaluators. Its level,
  [`naturals`](./minimal/minimal/levels/naturals/README.md), sits with it.
- [`minimal/bare/`](./minimal/bare/README.md) — the smallest module the contract
  admits: one phase, no stage that can fail, no feature, no evaluation.
- [`minimal/commas/`](./minimal/commas/README.md) — a second notation of the
  language, numbers separated by commas, lowered to the first before it is read:
  the one module here whose canonical source is not its source as written, and
  the one that lists all three of the language's evaluators.

Each module's facts are its own, and each module's guard rejects the others': a
consumer that reads `minimal`'s facts reads nothing of an embodiment `bare` or
`commas` built.

## Navigation

- Parent: [`../README.md`](../README.md) — the package; its § The model says
  what an embodiment module is here.
- Siblings: [`../evaluators/`](../evaluators/README.md) (the languages),
  [`../contracts/`](../contracts/README.md) (what each kind is),
  [`../lenses/`](../lenses/README.md) (every lens),
  [`../orchestrate/`](../orchestrate/README.md), [`../lib/`](../lib/README.md).
- The contract every member is held to:
  [`../contracts/embodiments/`](../contracts/embodiments/README.md).
