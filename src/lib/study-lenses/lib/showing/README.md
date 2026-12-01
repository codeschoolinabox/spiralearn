# showing

What turns canonical data into what a learner is shown. Every span an embodiment
stores and everything an evaluator emits is canonical: spans in the canonical
source, an event's label unworded; a module's own copy stays unworded until its
build resolves it. This module holds the four functions that cross from there to
the learner's side — wording a message, projecting a span, reading the text map
the other way, and doing the first two to every event of a run — so that every
embodiment module and every lens crosses in one way.

It knows no language, no lens and nothing of the orchestrator: whoever owns the
messages — an embodiment module, its language, a machine — hands it the
catalogs, the module its lexicon, and a build the pack and the text map.

## What it does

- **`resolveMessage`** words one message: a
  [message](../../contracts/message/README.md) and a showing context in, a
  resolved message out — the same id and slots, with the text a learner reads
  and the human language that text is in. The template comes from the owner's
  catalog in the code's human language, or from the owner's English catalog
  where that one lacks the message; a builtin or keyword slot is worded through
  the pack, or through the lexicon in English or where the pack lacks it; a name
  or a value is kept as written; a span slot is worded as the written text it
  projects onto.
- **`projectSpan`** turns a span of the canonical source into the span of what
  the learner wrote, through the [text map](../../contracts/map/README.md):
  exact inside an identity pair, widened to the pair's whole written span inside
  a translated one.
- **`canonicalSpanAt`** reads the text map the other way: an offset in the
  source as written in, the canonical span it stands for out — a single code
  unit inside an identity pair, the pair's whole canonical span inside a
  translated one. It is how a lens goes from a learner's cursor to the canonical
  text, and from there to an entity through the embodiment's `byOffset`.
- **`showEvents`** wraps the handle of a run so that what it delivers are
  **shown events**: each event's label resolved and its own span projected, its
  ids, its diff and everything else kept as the evaluator wrote them. The
  wrapped handle is the same run: consuming it starts the run, cancelling it
  cancels the run, and it settles when the run does.

## Who calls what

An embodiment module's build calls `resolveMessage` for its phase labels and its
stage causes' framings, and each of its evaluations whose evaluator names a
machine calls `showEvents` around the handle the evaluator answers with, once a
lens runs it — a refusal handed on as it is; an evaluation that names none hands
its result-only handle on unwrapped. A lens calls `projectSpan` before it draws
a canonical span — an entity's, reached by an event's id or through the facts,
or a resolved message's span slot — and `canonicalSpanAt` to go from a cursor to
the canonical text. The orchestrator calls `resolveMessage` for the entries of a
level's report.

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
in the result's own order — so that a run's record and its stream are in one
span currency ([`types/shown-result.ts`](./types/shown-result.ts)). Every other
member of a result is handed on untouched, and a result with no `events` is
handed on whole. What a wrapped handle offers is the streaming handle: members a
particular evaluator's handle adds beside it are not carried through.

## What crosses the boundary

**In** — a message, an event stream's handle, a span or an offset; a showing
context or a text map.

**Out** — a resolved message, a handle delivering shown events, a span, or a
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
- **wrapped handle** — the handle `showEvents` returns: the evaluator's run,
  delivering shown events.
- **shown result** — a run's result with its `events`, where it has them, shown.

The shared words — message, slot, catalog, resolved message, span, text map,
projecting, shown event, pack, lexicon and the seam — are their kinds':
[message](../../contracts/message/README.md),
[map](../../contracts/map/README.md),
[notional machine](../../contracts/nm/README.md),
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
