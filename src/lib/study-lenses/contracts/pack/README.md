# pack

The pack kind: translation data for a program's keywords and builtins, and what
is read off it — whether a human language's translation **covers** a program.
The package owns no translation data: packs are fetched as JSON from a
translations root, and applied by the package's own translator. This directory
states the shapes that cross between fetching, translating and building. The
package [README](../../README.md) owns what the shared words mean; this document
owns the contract they name.

No DOCS.md: no data crosses this module's files.

## The seam, and why these shapes are provisional

**`Pack` and `Coverage` are provisional.** The data comes from an outside
service whose schema decides their final form. So the package reads inside a
pack in exactly one place — **the seam**: the members of the package's `lib/`
that fetch packs and indexes, translate source through a pack, check coverage,
and word a builtin or keyword slot. Everything else — an embodiment module, the
orchestrator, a lens — receives a pack and hands it on whole, and reads a
coverage answer through its fields. A lens that fetches a pack itself fetches it
through the seam's members, so the same check stands between an outside pack and
a build. Where they fetch from is the session's **translations root**: the
orchestrator and a lens each hand the root they hold to the seam's members
whole, and build no address from it — how a pack or an index is addressed under
a root is the seam's alone. The outside schema's final form changes the seam and
this file, and nothing else.

## The contract

A **pack** is translation data for one programming language, one version of that
language and one human language ([`types.ts`](./types.ts)). It maps
[feature ids](../features/README.md) to the words a learner writes in that human
language, and it is reversible: no two features share a word, so a program can
be translated to English and back and come out the same. English has no pack; it
is canonical, by identity. A language with nothing to translate has none either,
and is available in every human language.

`words` is read by own key only (`Object.hasOwn`): its keys are strings a module
mints and a fetched pack carries, and one may equal a member of
`Object.prototype`. The seam checks a fetched pack against this shape,
reversibility included, before use; a pack that fails is treated as unreachable.

**Coverage** is the answer to "does this human language's translation cover this
program?" — read off the features a translation covers, which the index gives
for every human language without its pack being fetched. It is always the whole
answer: the features the program uses that its module's lexicon names, and those
among them the translation lacks. A program is **covered** when none is missing.
The share a selector shows beside a human language — how many of this program's
features that language translates — is counted off the same answer. For English,
and for a language with nothing to translate, coverage is whole: nothing is
missing, and the share is all.

What a build does with a code element its pack leaves untranslated is the
build's **untranslated posture**, an input of `build` stated with
[the embodiment kind](../embodiments/README.md). Where `hl` is not English and
no pack is handed — the translations root unreachable — canonicalizing is a
stage cause under every posture. So are two things only a build can find,
whatever the coverage answer: a learner's own name that collides with a
translated word, and a word the pack cannot place.

## What this kind does not hold

Each embodiment module supplies the translator two things: how the source it
reads is split into tokens, and its **lexicon** — the English word of each
feature a pack may translate. Which pack its builds take — how it maps itself to
the name and version the translation source has for what it translates — is that
module's to say too. A feature the lexicon does not name is never missing from a
pack: coverage counts only the used features the lexicon names, and a builtin or
keyword slot is worded through the lexicon wherever it is shown in English. The
indexes that say which packs exist, and the vetting level of a translation, are
read by the seam and have no shape here. The text map a translation produces is
the [map](../map/README.md) kind's.

## Glossary — the kind's terms

- **pack** — translation data for one programming language, one version and one
  human language: feature ids to that language's words, reversibly.
- **translations root** — where packs and indexes are fetched from: an address,
  as text, one for a whole session ([`types.ts`](./types.ts)). Opaque outside
  the seam: everything else hands it on whole.
- **the seam** — the only members that read inside a pack: fetching,
  translating, the coverage check, and wording a builtin or keyword slot.
- **lexicon** — an embodiment module's own list of the features a pack may
  translate, each with its English word; supplied to the translator by that
  module.
- **coverage** — the whole answer to whether a human language's translation
  covers a program: the features used that the lexicon names, and those among
  them missing.
- **covered** — said of a program when `missing` is empty.

## Navigation

- Parent: [`../README.md`](../README.md).
- [`types.ts`](./types.ts) — `Pack`, `Coverage`, `TranslationsRoot`.
- Reads: [`../features/`](../features/README.md). Taken by:
  [`../embodiments/`](../embodiments/README.md), whose `build` is handed a pack,
  and [`../lenses/`](../lenses/README.md), whose mount parameters carry the
  packs a lens is handed and the translations root.
