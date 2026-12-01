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

| field    | what it is                                                                              |
| -------- | --------------------------------------------------------------------------------------- |
| `source` | the **stored form**: the code as its author wrote it, in their language                 |
| `pl`     | the id of the programming language it is written in — its file extension                |
| `hl`     | the id of the human language its keywords and builtins are written in — **the code HL** |
| `title`  | optional: the name it goes by in a list of snippets                                     |

`pl` and `hl` are required. Nothing downstream guesses a language: which
embodiment module builds a snippet, which pack translates it and which lenses
support it are all read off these two fields.

**A language adds its own fields in its own directory.** JavaScript's snippet
adds `sourceType` (`script | module`); plain text adds nothing. A language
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

A **programming-language id** is the language's file extension. A
**human-language id** is a BCP 47 tag; that form is provisional, because the ids
must equal the keys of the translation indexes the orchestrator fetches. Both
are plain strings: the sets are open, and no contract lists their members. `en`
is the one id the package itself names — English is canonical and always
supported.

## Glossary — the kind's terms

- **snippet** — a program as written: `source`, `pl`, `hl`, an optional `title`,
  and the fields its language adds.
- **stored form** — a snippet's `source`: what its author wrote, in the human
  language `hl` names.
- **base snippet** — the four fields above, with no language's own: the type
  anything that handles a snippet without knowing its language takes.
- **programming-language id** — a language's file extension, as `pl` carries it.
- **human-language id** — a BCP 47 tag, as `hl` carries it and as a session
  names its UI language.

## Navigation

- Parent: [`../README.md`](../README.md) — the contracts, and the rule between
  them.
- [`types.ts`](./types.ts) — `Snippet`, `ProgrammingLanguageId`,
  `HumanLanguageId`.
- Next: [`../embodiments/`](../embodiments/README.md) — what is built from a
  snippet.
