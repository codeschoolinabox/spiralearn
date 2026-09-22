<!-- cspell:ignore embodiments scanme spellme socratize -->

# languages

The language axis of the package: one directory per language, named by its ruled
id, holding everything that knows that language — its embodiment modules, its
machine lenses, its evaluators, its levels, its translations and its private
leaf libraries. What is language-agnostic lives beside this directory, not
inside it: the contracts in [`../contracts/`](../contracts/README.md), the text
lenses in [`../lenses/`](../lenses/README.md), the orchestrator in
[`../orchestrate/`](../orchestrate/README.md), the generic leaves in
[`../lib/`](../lib/README.md).

The axis is the human's ruling of 2026-09-20/21: "languages move to the top
level of src/lib/study-lenses/ — js/ and later scm/ — with embody/, lenses/,
evaluators/, levels/ and the JS-only lib/ leaves under each language"; then
"**languages/js/**, not top-level" and "**levels/ at all depths**". A language
directory is named by its id — the string a snippet's `lang` field carries — so
`js` and `scm`, never `javascript` or `scheme` or `sicp` (the id ruled
2026-09-16).

## What lives here

```text
languages/
  README.md   this file — the axis, and the rules every language directory obeys
  js/         JavaScript: the first language, complete on every kind
  scm/        Scheme: the Track B campaign's, reading and skimming first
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
  evaluators/            the language's evaluators, with their own lib/
  levels/                the language's levels — projections of the canon, consulted by the orchestrator
  translations/          keyword translation for the language (Legesher-style)
  lib/                   the language's private leaves — nothing outside the language imports them
```

**`embodiments/` is plural** (human ruling 2026-09-21): "there may be more than
one. possibly for different levels or with scm where there are different
interpreters in SICP (a simpler one without macros, one with, etc.). if more
than one embodiment accept the given code, the orchestrator can give a drop-down
offering all that apply." Each module directory is named by its module id; a
language's default module carries the language id
(`languages/js/embodiments/js/`), and a variant sits beside it under its own.

**Notional machines: one canon per language, lower directories are lenses on it,
levels are projections** (human ruling 2026-09-21): "I'd rather my
top-level-under-lang-is-canon with lower directories forming lenses
(re-interpretive, subtractive, etc) on that one … they are implied to have the
same nm as their parent lang dir unless they specify otherwise in a nm.md"; and
of levels, "they only provide a filter on static code for the orchestrator to
gate. they truly define sub-languages not different languages." So a module
under a language directory without its own `notional-machine.md` inherits the
language's canon, and one that carries its own is specifying otherwise —
re-interpretive, subtractive, never a second language. The first DEV.md
amendment after the transport carries the inheritance clause into § Directory
Documentation Convention; until it lands, this paragraph is the clause's home.

**Two kinds of lens** (human ruling 2026-09-21): a **text lens** reads
characters and takes the snippet alone — it lives in
[`../lenses/`](../lenses/README.md); a **machine lens** reads a structure the
language defines, however shallow, and takes the embodiment — it lives here,
under `languages/<id>/lenses/`. A machine lens may declare any phase, `source`
included: one socratizer per language, only the active language's in the
dropdown. The full line, verbatim, is in the text-lens shelf's README and, from
U3's Phase 0 on, in the lens contract's.

**The private `lib/`**: a language's leaves are imported only from within that
language. The rule that decides where a leaf lives is the human's test of
2026-09-21 — "could these ever be used by other language evaluators?" — a test
of **need**: a leaf a second language would need is generic and moves up to the
package's [`../lib/`](../lib/README.md) (`execution-handle` and
`environment-refusal` measured generic and moved); a consumer arriving from
outside the language is that need showing, the hoisting trigger, not the
definition; and a leaf that knows a language and nothing of the package's domain
is admissible under that language on the same ground the old shared shelf
admitted it — knowing a language is not knowing the package's domain. Four
leaves under `js/lib/` are still reached from outside the language today:
`distilling` and `screening` by the orchestrator and the level contract
(ledgered for the Phase 0 units that retire the edges), `engine` by a page under
`src/pages/` and by the quarry, `loop-guard` by the quarry — the last two retire
with the quarry's ruled deletion and a page fix. A language never imports
another language.

## Navigation

- Parent: [`../README.md`](../README.md) — the package.
- [`../contracts/`](../contracts/README.md) — what every member here satisfies.
- Siblings: [`../lenses/`](../lenses/README.md),
  [`../orchestrate/`](../orchestrate/README.md), [`../lib/`](../lib/README.md).
- The rulings above, by wording and date:
  `.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md` §
  Rulings; the transport that shaped this directory, § The layout transport.
