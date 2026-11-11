# languages

The language axis of the package: one directory per language, named by its id,
holding everything that knows that language — its embodiment modules, its
machine lenses, its evaluators, its levels, its translations and its private
leaf libraries. What more than one language, or no language, imports lives
beside this directory: the contracts in
[`../contracts/`](../contracts/README.md), the text lenses in
[`../lenses/`](../lenses/README.md), the orchestrator in
[`../orchestrate/`](../orchestrate/README.md), the generic leaves in
[`../lib/`](../lib/README.md).

Each language has one directory under `languages/` — **`languages/js/`**, not a
top-level `js/` — holding its embodiment modules, lenses, evaluators and levels
and the leaves only it uses; **`levels/` may sit at any depth**. A language
directory is named by its id — the string a snippet's `lang` field carries — so
`js` and `scm`, never `javascript` or `scheme` or `sicp`.

## What lives here

```text
languages/
  README.md   this file — the axis, and the rules every language directory obeys
  js/         JavaScript: the first language, complete on every kind
  scm/        Scheme: reading, skimming and expanding, its embodiment module, a first machine lens
```

- [`js/`](./js/README.md) — JavaScript.
- [`scm/`](./scm/README.md) — Scheme.

## The shape of a language directory

```text
languages/<id>/
  README.md              the language's own document (a container: README, no DOCS)
  notional-machine.md    the language's canon — the one model its members are lenses on (○ until written)
  embodiments/<id>/      the language's default embodiment module, named by the language id
  embodiments/<other>/   a second module for the same language, beside it
  lenses/                the language's machine lenses — they take the embodiment
  lenses/lib/            the helpers this language's lenses share — plain TypeScript, no React
  lenses/components/     the React components this language's lenses share, core logic beside the view (○ none yet)
  evaluators/            the language's evaluators, with their own lib/
  levels/                the language's levels — projections of the canon, consulted by the orchestrator
  translations/          keyword translation for the language (Legesher-style)
  sandbox/               a live bench, where a language keeps one (Scheme's runs over its reader)
  lib/                   the language's private leaves — nothing outside the language imports them
```

**`embodiments/` is plural**: a language may have more than one module — for
different levels, or for Scheme's different interpreters in SICP (a simpler one
without macros, one with) — and where more than one accepts the given code, the
orchestrator may offer a drop-down of all that apply. Each module directory is
named by its module id; a language's default module carries the language id
(`languages/js/embodiments/js/`), and a variant sits beside it under its own.

**Notional machines: one canon per language, lower directories are lenses on it,
levels are projections.** The language directory's notional machine is the
canon; the directories below it form lenses on it — re-interpretive, subtractive
— and share their parent language's notional machine unless they specify
otherwise in a `notional-machine.md`. A level only filters static code for the
orchestrator to gate: it defines a sub-language, never a different language. So
a module under a language directory without its own `notional-machine.md`
inherits the language's canon, and one that carries its own is specifying
otherwise — re-interpretive, subtractive, never a second language.
[The `phase-0` skill's twins.md § The machine twin](../../../../.claude/skills/phase-0/twins.md#the-machine-twin)
carries the inheritance clause; this paragraph restates it for the axis. Until a
language's canon is written, a module without its own document has nothing to
inherit — an open question — and the JavaScript canon is authored on its own,
when the human schedules it, never by the package-level Phase 0 and never by
transport.

**Two kinds of lens**: a **text lens** reads characters and takes the snippet
alone — it lives in [`../lenses/`](../lenses/README.md); a **machine lens**
reads a structure the language defines, however shallow, and takes the
embodiment — it lives here, under `languages/<id>/lenses/`. A machine lens may
declare any phase, `source` included: one socratizer per language, only the
active language's in the dropdown. The line is defined in the lens contract,
[`../contracts/lenses/`](../contracts/lenses/README.md), its home; its
operational test and examples are in the text-lens shelf's README. Components
more than one lens uses — stateful ones too, and ones the orchestrator uses as
well — live in a `components/` shelf every importer reaches (**up-or-across**):
a language's `lenses/components/` for its own lenses, the package's
`components/` when a second language or the orchestrator imports it, each with
its core logic in plain TypeScript, tested apart from its React view — the
package's `components/` is "top level" only relative to what imports it.

**The private `lib/`**: a language's leaves are imported only from within that
language. The rule for where a leaf sits is **up-or-across**: a leaf may sit on
any shelf every importer reaches by going up — a member's own shelf, then each
enclosing directory's, to the package's — or across, to a sibling's public
surface, never up and then down into a sibling's shelf; `languages/` itself is
an axis and carries no shelf, and the lowest reachable shelf is not required.
What forces a move is a second language importing a leaf — the hoisting trigger:
a language never imports another, so the leaf moves up to the package's
[`../lib/`](../lib/README.md); the orchestrator or a contract reaching into a
language is an edge to retire, not a hoist (the package glossary's
**up-or-across**). Prospective use — whether other languages' evaluators could
ever use a leaf — is judgement, not a ground for a hoist. What a leaf knows is
not the test either — knowing a language is not knowing the package's domain; a
language-aware leaf sits under its language because only that language imports
it, a description of the members, not a bar. A shelf holds no React; a
`components/` beside it holds the React a language's lenses share. Four leaves
under `js/lib/` are still reached from outside the language: `distilling` by the
orchestrator and the level contract, `screening` by the level contract, `engine`
by a page under `src/pages/` and by `evaluators-deprecated/`, `loop-guard` by
`evaluators-deprecated/` — those two leaves' edges go when that tree is deleted
and the page fixed. A language never imports another language.

## Navigation

- Parent: [`../README.md`](../README.md) — the package.
- [`../contracts/`](../contracts/README.md) — what every member here satisfies.
- Siblings: [`../lenses/`](../lenses/README.md),
  [`../orchestrate/`](../orchestrate/README.md), [`../lib/`](../lib/README.md).
