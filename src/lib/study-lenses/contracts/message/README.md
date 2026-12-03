# message

The message kind: everything a learner reads about a program — a phase's label,
the framing of a stage cause, an entry of a level's report, the label of a
machine's event — is a **message id with typed slots**, never a sentence written
in code. A sentence in code can be shown in one human language; an id with slots
can be shown in any. This directory states what a message is, what a slot may
carry, and what a catalog is. The package [README](../../README.md) owns what
the shared words mean; this document owns the contract they name.

No DOCS.md: no data crosses this module's files.

## The contract

A **message** is an id and its slots ([`types.ts`](./types.ts)). The id names
which thing is being said; the slots carry what varies. A **slot** is typed by
the kind of text it carries, because each kind is shown differently:

| slot kind | what it carries                                           | how it is shown                                                                                                 |
| --------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `builtin` | a feature id of the program's language — `print`          | through the pack, in the code's human language — through the lexicon where that is English or the pack lacks it |
| `keyword` | a feature id of the program's language — `True`           | through the pack, in the code's human language — through the lexicon where that is English or the pack lacks it |
| `name`    | a name the learner chose                                  | as written; never translated                                                                                    |
| `value`   | a value the program or its machine produced               | as written; never translated                                                                                    |
| `span`    | a place in the canonical source ([map](../map/README.md)) | worded as the text the learner wrote there; resolved, it carries that place in both texts                       |

A machine's own message — a parser's error text — rides as a `value` slot inside
a message whose id frames it: the framing is translated, the machine's words are
quoted.

A **catalog** maps message ids to template text in one human language. Whoever
owns the ids owns the catalogs:

- an embodiment module owns the labels of the phases it alone declares, its
  stage-cause framings and its levels' reports;
- a programming language owns what several of its modules word alike;
- a folder that is a step of a module's or an evaluator's id owns its names;
- a notional machine owns its event labels;
- a lens owns its own text;
- the orchestrator owns its interface and guides.

An owner's catalogs are enumerable by human language, so that what a session can
be shown in is a question the catalogs answer.

A template marks a slot as `{name}`, `name` a key of the message's `slots`; a
slot a template names and its message lacks, or the reverse, is a breach its
owner's conformance suite catches. A `span` slot is worded as the written text
it projects onto. A template has no plural or select form: wording that varies
by count is two ids. `messages` and `slots` are read by own key only
(`Object.hasOwn`): their keys are strings an owner mints, and one may equal a
member of `Object.prototype`.

The slot union is this kind's; a kind another contract needs is added to it
here.

**Resolving** a message turns it into a **resolved message**: the same id, its
slots, and the text a learner reads, in one human language. The catalog supplies
the template, the pack supplies the words for builtin and keyword slots, and the
text map projects span slots: a resolved span slot keeps its canonical `span`
and gains `written`, the same place in what the learner wrote
([map](../map/README.md)). Every other slot is as its owner wrote it. A resolved
message keeps its slots so that a consumer may draw a span as a highlight rather
than read it as words — it draws `written`, and converts nothing — and it names
the human language its text is in — English, where the catalog fell back. A
resolved message's `text` is plain text, shown as text and never as markup: its
slots carry a learner's names, a machine's words and a fetched pack's words.

**English is complete, and is the fallback for one message at a time.** Where an
owner's catalog in some human language lacks a message, that message is resolved
from the owner's English catalog, and the human language is still offered.
Missing interface text narrows nothing; only a program's features decide what a
program can be shown in ([pack](../pack/README.md)).

## Where resolving happens

An embodiment's own learner copy is resolved while it is built, into the code's
human language. An evaluation's events are resolved between the evaluator and
the lens. Either way a lens receives resolved messages and translates nothing
but its own text. The function that resolves is a member of the package's
`lib/`; this kind states only the shapes it takes and returns.

One kind of message is about no program, and is resolved in neither place. A
folder's **names** — the label and the description of one folder of a module's
or an evaluator's id — say what that folder's member is. The orchestrator words
them, in the human language of its own frame, as it words a lens's label, and
where a learner reads them is its own to state. They travel unresolved, each
with the catalogs that word it, on the member that declares them.

## Glossary — the kind's terms

- **message** — a message id and its slots: learner copy before it is worded.
- **message id** — which thing is being said; minted by the message's owner.
- **slot** — one varying part of a message, typed by the kind of text it
  carries: `builtin`, `keyword`, `name`, `value` or `span`.
- **catalog** — one owner's message ids mapped to template text, in one human
  language.
- **resolved message** — a message with the text a learner reads, in one human
  language, each of its span slots carrying its place in both texts.
- **resolving** — wording a message through its catalog, the pack and the text
  map.
- **learner copy** — any text a learner reads about a program; always a message.
- **names** (a folder's) — the label and the one-sentence description a learner
  reads for one folder of a module's or an evaluator's id, with the catalogs
  that word them.

## Navigation

- Parent: [`../README.md`](../README.md).
- [`types.ts`](./types.ts) — `MessageId`, `Slot`, `Message`, `ResolvedSlot`,
  `ResolvedMessage`, `Catalog`, `FolderNames`.
- Carried by: [`../embodiments/`](../embodiments/README.md) (phase labels, stage
  causes, a module's names), [`../evaluators/`](../evaluators/README.md) (an
  evaluator's names), [`../levels/`](../levels/README.md) (report entries),
  [`../nm/`](../nm/README.md) (event labels).
