# snippet

The snippet kind: a program as written. A snippet is the one thing a host hands
the package and the one input an embodiment module builds from. This directory
states what every language's snippet has, and the two ids it carries. The
package [README](../../README.md) owns what the shared words mean; this document
owns the contract they name.

No DOCS.md: no data crosses this module's files.

## The contract

Every snippet has four fields, and the base type knows only these
([`types.ts`](./types.ts)):

| field       | what it is                                                                               |
| ----------- | ---------------------------------------------------------------------------------------- |
| `source`    | the **stored form**: the code as its author wrote it, in their language                  |
| `extension` | the file extension of the notation it is written in, without its dot — `py`, `hy`, `scm` |
| `hl`        | the id of the human language its keywords and builtins are written in — **the code HL**  |
| `title`     | optional: the name it goes by in a list of snippets                                      |

`extension` and `hl` are required. Nothing downstream guesses either: which
embodiment modules build a snippet, which packs translate it and which lenses
read it all follow from these two fields. Every module that declares the
extension builds it. A snippet names no language: its language is the one a
module that builds it produces. Modules of more than one language may declare
one extension, and each embodiment's language is then its own module's.

**A language adds its own fields in its folder under `embodiments/`**
(`embodiments/<language>/types/`). JavaScript's snippet adds `sourceType`
(`script | module`); a language that needs none adds nothing. A language
declares its snippet type as an intersection with the base type, so its snippet
is still a snippet wherever the language is not known — in the orchestrator's
history, in a list of snippets, at the public door. What a language's extra
field means, and its default, are that language's to state. Whatever hands a
snippet on without knowing its language passes the base type; the language reads
its own fields off it, a missing one at its default.

**What a snippet never carries.** A level: the level a learner holds a program
to is the session's. A translation: `source` is never pre-translated, and the
canonical form is derived at build, never stored. A lens or its configuration:
those are the session's starting choices, beside the snippet.

## The ids

A **file extension** names a notation — one way a program is written — of each
language whose modules declare it, and is carried without its dot. An embodiment
module declares the extensions it reads; a snippet is built by every module that
reads its extension. A **human-language id** is a BCP 47 tag; that form is
provisional, because the ids must equal the keys of the translation indexes the
orchestrator fetches. A **language id** names a language in full — a programming
language, `python`, or a markup language, `markdown`; no snippet carries one,
and an embodiment module declares the language it produces. All three are plain
strings: the sets are open, and no contract lists their members. `en` is the one
id the package itself names — English is canonical and always supported.

## Glossary — the kind's terms

- **snippet** — a program as written: `source`, `extension`, `hl`, an optional
  `title`, and the fields its language adds.
- **stored form** — a snippet's `source`: what its author wrote, in the human
  language `hl` names.
- **base snippet** — the four fields above, with no language's own: the type
  anything that handles a snippet without knowing its language takes.
- **file extension** — the name of a notation — one of each language whose
  modules declare it — as `extension` carries it, without its dot.
- **language id** — a language's name in full, as an embodiment module declares
  it; a programming language's or a markup language's.
- **human-language id** — a BCP 47 tag, as `hl` carries it and as a session
  names its UI language.

## Navigation

- Parent: [`../README.md`](../README.md) — the contracts, and the rule between
  them.
- [`types.ts`](./types.ts) — `Snippet`, `FileExtension`, `HumanLanguageId`,
  `LanguageId`.
- Next: [`../embodiments/`](../embodiments/README.md) — what is built from a
  snippet.
