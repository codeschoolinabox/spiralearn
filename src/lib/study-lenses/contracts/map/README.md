# map

The map kind: how a place in a program is named, how a place in the canonical
source is tied back to what the learner wrote, and how a piece of a program's
static data is named and reached. A program has two texts — the **source as
written**, in its author's human language, and the **canonical source**, in
English, which every stage after canonicalizing runs on. The map between them is
what lets a parser's error, a level's report or an evaluator's event, each found
in the canonical text, be shown on the learner's own. That map is the first
strand of [entwinement](../README.md#entwinement--one-word-every-tie); this kind
also holds the vocabulary of the rest — the **static entity** and the two
indexes that reach one. The package [README](../../README.md) owns what the
shared words mean; this document owns the contract they name.

No DOCS.md: no data crosses this module's files.

## The contract

- A **span** is a run of text: a start offset, inclusive, and an end offset,
  exclusive, in **UTF-16 code units**. That is the one unit every contract
  speaks. A language whose tokenizer counts in bytes, code points or lines and
  columns converts at that tokenizer's edge.
- **A member named `span` indexes the canonical source, wherever it stands** —
  in a module's facts, a static entity, a stage cause, an event as its evaluator
  emits it and as a lens receives it — so one name means one thing wherever it
  travels.
- **A place handed to a consumer carries both spans.** Beside its `span` stands
  `written`: the same place in the source as written, which is `span` projected
  through the text map. A static entity, a stage cause, an element left
  untranslated, a shown event and a span slot of a resolved message each carry
  the pair ([`types.ts`](./types.ts), `Placed`), present together or absent
  together. Whoever hands a lens a place projects it first — a module's build
  for what an embodiment holds, the wrapper of a run for its events — so a lens
  draws `written` and converts none of them. One span stands outside that: a
  span a module keeps in its own facts beyond the entity header is promised no
  `written`, and a lens that draws it projects it. An evaluator, which holds no
  map, emits `span` alone, and a level's report entry, which no lens reads,
  carries `span` alone for the orchestrator to project.
- The **text map** is a sorted list of **span pairs**, each naming one stretch
  of the program in both texts. Together the pairs cover both texts whole and
  overlap in neither. Neighbouring stretches that are the same text in both are
  merged into one pair. Translation keeps the order of a program's stretches, so
  the pairs are sorted in both texts at once. Projecting maps an offset inside
  an identity pair exactly, and widens one inside a translated pair to that
  pair's whole written span.
- **The text map is read both ways.** A learner's cursor is in the source as
  written, so a consumer also goes from a written offset to the canonical text:
  an offset inside an identity pair maps exactly, and one inside a translated
  pair maps to that pair's whole canonical span, whose start is the offset a
  consumer that needs one reads at.
- **The identity map is one pair.** With `hl` English, or a language with
  nothing to translate, in a notation that is not lowered, both texts are the
  same and the map is a single pair covering the whole source. The pair and the
  map exist even where they coincide, so no consumer branches on whether a
  program was translated or lowered.

An embodiment carries the canonical source and the text map. The map is built by
the embodiment module's canonicalizing stage, from what the translator hands
back; what the translator takes and returns is its own member's contract, on the
package's `lib/`. The functions that project a canonical span and that read the
map the other way are members of the package's `lib/` too; this kind states only
the shape they read.

## Static entities

A **static entity** is one piece of what a language's stages derive from a
program before any run: a token, a tree node, a scope, a number read. Every
entity of every language carries the same header ([`types.ts`](./types.ts)):

| member    | what it is                                                                   |
| --------- | ---------------------------------------------------------------------------- |
| `id`      | the entity's name within its program, minted by the language                 |
| `stage`   | the stage of the module's derivation that produced it, in the module's words |
| `span`    | optional: the stretch of canonical source it occupies                        |
| `written` | present exactly where `span` is: the same stretch, in the source as written  |

- **An id is a function of the program, never of a build.** It is derived from
  the program value an evaluator is handed — the canonical source and the
  language's own configuration — or, in a language with no evaluator, from the
  canonical source and the fields its language adds to the snippet. An evaluator
  sees no embodiment and names an entity by an id it derives itself, which is
  why an event carries ids and not objects. So two builds of one program mint
  the same ids, and a switch of human language that leaves the canonical source
  unchanged leaves them unchanged; nothing is promised across an edit. An
  entity's `stage` and `span` are functions of the program too; its `written` is
  a function of the build input, since the text map is, and changes with the
  human language the program is written in.
- **One program's ids share one namespace across its stages**, so a language
  prefixes an id by what it names — `token:3`, `node:body.0`. An entity has
  exactly one id; two entities may describe one object of a parser's.
- **An entity's `span` is canonical**, like every `span`, and its `written` is
  the same place in what the learner wrote, attached by the stage that makes the
  entity, before the embodiment is frozen — so the object the facts hold and the
  object the indexes hold stay one object. Both are absent for an entity with no
  place in the text. A consumer that draws an entity draws its `written`.
- **The header carries no tie and no kind.** What an entity holds beyond it —
  its data, and its references to other entities — is its language's own type,
  read behind that language's guard.

## The two indexes

An embodiment's **`entwinement`** member holds the two entry points into a
program's static data that need no knowledge of its language:

- **`byId`** — every entity the module publishes, under its id: one record for
  all stages. An id no entity answers to reads as `undefined`, and that is not a
  defect: evaluators know no module, so a module that derives fewer stages than
  its language's evaluator names publishes no entity for some ids. A consumer
  reads own keys only (`Object.hasOwn`): an id arrives on an event, and one may
  equal a member of `Object.prototype`.
- **`byOffset`** — for each stage that places entities in the text, a list with
  one slot per UTF-16 code unit of the canonical source. A slot holds the
  innermost entity of that stage at that offset — the one with the smallest
  covering span; where spans tie or do not nest, which one is the language's to
  say — or `null` where the stage has none there. An entity with an empty span,
  or with none, is in `byId` only.

The entries of both are the language's own entity objects — the same frozen
objects its facts hold — so an index is an entry point into the language's data,
not a copy of it. **The stage keys of `byOffset` are the same for every program
of a module**, as its phases are: the empty program has every key with an empty
list; a stage that failed or did not run keeps its key, its list as long as the
canonical source, holding what the stage read before it stopped and `null`
elsewhere — `null` throughout where canonicalizing failed and the source as
written stands in. A read at or past the end of a list, or under a stage the
module's `byOffset` has no key for, is `undefined`; where a caret at the very
end of the text belongs is the consumer's to decide. A module with nothing to
tie publishes both indexes empty, so no consumer branches on whether a language
ties anything.

A consumer that knows no language relates one stage to another through
`byOffset` and through one span containing another.

## What this kind does not hold

A lens's own map from a surface of its own — a block, a flowchart box — to
source is that lens's, and private. The ties among a language's entities — a
token's node, a node's tokens, a scope's node — are that language's own types,
in its facts; this kind types the header and the two indexes and never a tie.
Nothing here goes from an entity to the moments of a run that touched it: a
consumer derives that from the run's events, which name entities and are never
named by them.

## Glossary — the kind's terms

- **span** — a run of text, start inclusive and end exclusive, in UTF-16 code
  units.
- **source as written** — a snippet's `source`.
- **canonical source** — the program in English, in the notation its module's
  stages read; the text every member named `span` indexes.
- **span pair** — one stretch of a program, as a span in each text.
- **text map** — the sorted span pairs covering a program's two texts; the first
  strand of entwinement.
- **identity map** — the one-pair text map of a program whose two texts are the
  same.
- **projecting** — turning a canonical span into the span of what the learner
  wrote, through the text map.
- **place** — a stretch of a program in both texts: `span`, canonical, and
  `written`, its projection; what a consumer is handed wherever something has a
  position, but for a span a module keeps in its own facts beyond the entity
  header, which stands alone.
- **static entity** — one piece of what a language's stages derive from a
  program: an id, the stage that derived it, and its place where it has one;
  whatever else it holds is its language's.
- **entity id** — an entity's name within its program: a function of the
  program, the same in every build of it.
- **entwinement** (the member) — an embodiment's two indexes over its static
  entities, by id and by canonical offset. The word alone names the whole
  binding, which [`../README.md`](../README.md#entwinement--one-word-every-tie)
  defines.

## Navigation

- Parent: [`../README.md`](../README.md).
- [`types.ts`](./types.ts) — `Span`, `Placed`, `Unplaced`, `SpanPair`,
  `TextMap`, `EntityId`, `StaticEntity`, `Entwinement`.
- Carried by: [`../embodiments/`](../embodiments/README.md). Used in slots by:
  [`../message/`](../message/README.md). Named by events:
  [`../nm/`](../nm/README.md).
