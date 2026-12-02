# showing

What turns canonical data into what a learner is shown. What a module's stages
derive and everything an evaluator emits is canonical: spans in the canonical
source, an event's label unworded; a module's own copy stays unworded until its
build resolves it. This module holds the four functions that cross from there to
the learner's side — wording a message, projecting a span, reading the text map
the other way, and doing the first two to every event of a run — so that every
embodiment module crosses in one way, and a lens is handed every place an
embodiment publishes or a shown event carries in both texts, and converts none
of them.

It knows no language, no lens and nothing of the orchestrator: whoever owns the
messages — an embodiment module, its language, a machine — hands it the
catalogs, the module its lexicon, and a build the pack and the text map.

## What it does

- **`resolveMessage`** words one message: a
  [message](../../contracts/message/README.md) and a showing context in, a
  resolved message out — the same id, its slots, the text a learner reads and
  the human language that text is in. The template comes from the owner's
  catalog in the code's human language, or from the owner's English catalog
  where that one lacks the message; a builtin or keyword slot is worded through
  the pack, or through the lexicon in English or where the pack lacks it; a name
  or a value is kept as written; a span slot is worded as the written text it
  projects onto, and comes back carrying that written span beside its canonical
  one.
- **`projectSpan`** turns a span of the canonical source into the span of what
  the learner wrote, through the [text map](../../contracts/map/README.md):
  exact inside an identity pair, widened to the pair's whole written span inside
  a translated one.
- **`canonicalSpanAt`** reads the text map the other way: an offset in the
  source as written in, the canonical span it stands for out — a single code
  unit inside an identity pair, the pair's whole canonical span inside a
  translated one. It is how a lens goes from a learner's cursor to the canonical
  text, and from there to an entity through the embodiment's `byOffset`.
- **`showEvents`** wraps the handle of a run so that its events arrive as
  **shown events**: each event's label resolved and, beside its span, that span
  projected — its `written` — with its canonical span, its ids, its diff and
  everything else kept as the evaluator wrote them. It has two forms, and the
  handle decides which. A handle that streams is wrapped so that the events it
  delivers are shown, and the `events` of its result where it has them. A
  **settle-only** handle — no iterator, its run's events listed on its result —
  is wrapped so that its result's `events` are shown, and gains no iterator.
  Either way the wrapped handle is the same run: consuming it starts the run,
  cancelling it cancels the run, and it settles when the run does. Whatever the
  evaluator's handle adds beside the evaluator kind's own — a control, an echo —
  is on the wrapped handle too, as the evaluator made it.

## Who calls what

An embodiment module's build calls `resolveMessage` for its phase labels and its
stage causes' framings, and `projectSpan` for every place it publishes — each
static entity as its stage makes it, a stage cause, an element left untranslated
— so that each carries its written span beside its canonical one. Each of its
evaluations whose evaluator names a machine calls `showEvents` around the handle
the evaluator answers with, once a lens runs it — a refusal handed on as it is.
A handle with nothing to show is handed on unwrapped: the handle of an evaluator
that names no machine, and a settle-only handle whose result has no `events` of
its machine's events. A lens converts none of the places an embodiment publishes
or a shown event carries — each is already in both texts. It calls
`canonicalSpanAt` to go from a cursor to the canonical text, and `projectSpan`
for a span a module keeps in its own facts beyond the entity header, which is
promised no `written`. The orchestrator calls `resolveMessage` for the entries
of a level's report, and `projectSpan` for each entry's own span.

## The showing context

What wording and projecting need beside the thing shown, as one value
([`types/showing-context.ts`](./types/showing-context.ts)): the code's human
language; the catalogs of whoever owns the messages; the pack, or none; the
module's lexicon — the English word of each feature a pack may translate; the
text map; and the source as written. No contract yet types a lexicon or carries
one to the orchestrator or a lens; how a caller other than the module's own
build reaches that lexicon is still to be settled, so the context's lexicon
member is provisional. A build makes one for its module's own messages, one for
its language's where it words any of them, and one for each notional machine
whose events it shows, since each owner has its own catalogs.

## What a wrapped run's result holds

A result is its evaluator's own type. Where it carries the run's `events`, the
wrapped handle's result carries them shown — each shown as a delivered event is,
in the result's own order — so that a run's record and its stream say the same
thing of each event ([`types/shown-result.ts`](./types/shown-result.ts)). Every
other member of a result is handed on untouched, and a result with no `events`
is handed on whole. That last case is a streaming handle's alone: a settle-only
handle whose result has no `events` has nothing to show, and `showEvents` does
not take it.

## What a wrapped handle carries through

The evaluator kind's own members — `then`, `result` and `cancel`, and the
iterator where the handle streams — are the wrapper's: a settle-only handle has
no iterator before it is wrapped and none after. Every other member of the
handle the evaluator answered with is on the wrapped handle as the evaluator
made it ([`types/wrapped-handle.ts`](./types/wrapped-handle.ts)): a lens that
knows the evaluator calls its `fail`, or reads its echo, on the handle it was
given. The wrapper shows nothing of them, and has no need to: an evaluator names
a place only on its events
([the evaluator kind](../../contracts/evaluators/README.md), its rules).

## What crosses the boundary

**In** — a message, a run's handle, a span or an offset; a showing context or a
text map.

**Out** — a resolved message, a handle whose events arrive shown, a span, or a
span or nothing.

**Imports** — the message, map, notional-machine, evaluator, pack, features and
snippet kinds' types, type-only. Wording a builtin or keyword slot reads inside
the pack, so this leaf is a member of the seam the
[pack](../../contracts/pack/README.md) kind reserves that to. No function here
throws at its caller: a message its owner's English catalog lacks, a slot a
template names and the message lacks, and an offset outside the text each have a
stated answer in the function's own rules. A span that crosses pairs projects to
the written span from its start's pair to its end's; an offset at the very end
of the source as written is outside the text; a slot's text is never read as a
template; the lexicon and the pack's words, like a catalog's messages and a
message's slots, are read by own key only; and a resolved message's text is
neither markup nor escaped.

## Glossary

- **showing** — crossing from canonical data to what a learner is shown:
  resolving a message and projecting a span; never drawing, which is a lens's.
- **showing context** — what showing needs beside the thing shown: the code's
  human language, the owner's catalogs, the pack, the lexicon, the text map and
  the source as written.
- **wrapped handle** — the handle `showEvents` returns: the evaluator's run, its
  events shown — delivered, listed on its result, or both — with whatever the
  evaluator's handle adds carried through.
- **shown result** — a run's result with its `events`, where it has them, shown.

The shared words — message, slot, catalog, resolved message, span, text map,
projecting, shown event, streaming handle, settle-only handle, pack, lexicon and
the seam — are their kinds': [message](../../contracts/message/README.md),
[map](../../contracts/map/README.md),
[notional machine](../../contracts/nm/README.md),
[evaluator](../../contracts/evaluators/README.md),
[pack](../../contracts/pack/README.md).

## Navigation

- Parent: [`../README.md`](../README.md) — the package's shelf of generic
  leaves.
- [`DOCS.md`](./DOCS.md) — the architectural sketch.
- The contracts it serves:
  [`../../contracts/message/`](../../contracts/message/README.md) § Where
  resolving happens; [`../../contracts/map/`](../../contracts/map/README.md);
  [`../../contracts/embodiments/`](../../contracts/embodiments/README.md), its
  join contract, clauses 8, 10 and 11.
