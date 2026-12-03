# showing — Architecture & Decisions

Module-level architecture for the leaf described in [README.md](./README.md).

## Architectural sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

## Execution phases

1. **Project** (sync, pure) — a span of the canonical source becomes the span of
   what the learner wrote, by a lookup in the text map; or, the other way, a
   written offset becomes a canonical span. Input: a text map + a canonical
   span, or a written offset. Output: a written span; or a canonical span, or
   nothing for an offset outside the text.

2. **Resolve** (sync, pure) — a message becomes a resolved message: its template
   chosen from the owner's catalogs, each slot worded by its kind — a span slot
   through Project, whose result it then carries beside its canonical span — and
   the human language of the result named. Input: a message + a showing context.
   Output: a resolved message.

3. **Show a run** (async, lazy) — a run's handle is wrapped, in the form the
   handle has. Where it streams, each event it delivers passes through Resolve
   for its label and through Project for its span, whose result is added beside
   it, and the result it settles with has its events, where it carries them,
   shown the same way — from the result itself, whether or not the handle was
   iterated. Where it only settles, its result's events are shown that way and
   the wrapped handle has no iterator. What the handle holds beside the
   evaluator kind's own handle is carried onto the wrapped one. Nothing runs
   before the wrapped handle is first consumed. Input: a handle + a showing
   context. Output: a handle whose events arrive shown.

## Data flow

```mermaid
flowchart TD
    CSP["a canonical span"] -->|"project through the text map — pure; widened inside a translated pair"| WSP["a written span"]
    WOF["a written offset<br/>(a learner's cursor)"] -->|"read the text map the other way — pure; nothing outside the text"| CAN["a canonical span, or nothing"]
    MSG["a message<br/>(id + typed slots, unworded)"] -->|"resolve — pure; each slot by its kind, a span slot as the written text it projects onto; English where the catalog lacks the message"| RES["a resolved message<br/>(text + its human language, slots kept, each span slot in both texts)"]
    EVT["a run's events as delivered, where its handle streams<br/>(labels unworded, spans canonical)"] -->|"show each — lazy, in order; label resolved, written span added beside the span, ids and diff kept"| SHN["shown events"]
    HND["the evaluator's handle<br/>(what it adds beside the evaluator kind's own handle — streaming, or settle-only)"] -->|"carried through, untouched"| WRP["the wrapped handle"]
    SHN --> WRP
    RRS["a run's settled result<br/>(its events canonical, where it carries them — the only events of a settle-only run)"] -->|"show its events the same way — every other member kept"| SRS["a shown result"]
    SRS --> WRP
```

## Structural constraints

- **Pure but for the run.** Projecting and resolving read only what they are
  handed and return new values; wrapping holds only what the handle's laws need
  — its memoized result — beside the run's own state.
- **Nothing throws at a caller.** A lookup that finds nothing answers with data:
  a message falls back to the owner's English catalog, an offset outside the
  text is nothing.
- **Inert until consumed.** Wrapping a handle starts nothing; the wrapped handle
  keeps the consumption laws of the handle it wraps — the same touches start the
  run, three on a streaming handle and two on a settle-only one, cancelling is
  idempotent, the result always fulfils. Breaking out of the wrapped handle's
  iteration breaks out of the run's.
- **The form follows the handle.** A handle that has an iterator is wrapped as a
  stream; one that has none is wrapped as settle-only, and gains none. Which
  form a handle takes is read off the handle itself, without a touch. An
  iterator is never carried through as an addition, so no event reaches a lens
  unshown by that door.
- **Ids are never resolved here.** An event's ids are handed on as written;
  reaching an entity is the lens's, through the embodiment.
- **A diff is handed on as written.** Showing resolves an event's label and adds
  `written` beside its span, and touches nothing inside its diff.
- **Text out is plain text.** A resolved message's text carries a learner's
  names, a machine's words and a fetched pack's words, and is never markup.
- **Resolve reads inside the pack.** Wording a builtin or keyword slot reads the
  pack's words, so this leaf is a member of the seam the
  [pack](../../contracts/pack/README.md) kind reserves that to: the pack's final
  shape changes Resolve, and no other phase.
- **A span is never replaced.** `span` is canonical before and after this leaf.
  What it adds is `written`, beside the span: on a shown event, on each event of
  a shown result, and on every span slot of a resolved message. Nothing that
  leaves here with a place — a shown event, an event of a shown result, a span
  slot — carries one span without the other; `projectSpan` and `canonicalSpanAt`
  answer with the one span asked for.
- **A handle's additions are carried, not shown.** Each member the evaluator's
  handle holds beside the evaluator kind's own handle goes onto the wrapped
  handle by reference — a function as the evaluator made it, not rebound — and
  this leaf inspects none of them. Carrying reads none of the evaluator kind's
  own members: a read of `result` is one of the touches that start a run.
- **Fresh values are frozen; shared ones are not.** A shown event, a resolved
  message and a shown result are frozen; what a shown event shares with the
  event — its diff, its ids — and what a wrapped handle carries through are
  handed on by reference and never frozen or cloned here.

## Decisions

- **Why one leaf for wording and projecting.** A span slot is worded as the
  written text it projects onto, and a shown event needs both at once: the two
  are one crossing, from canonical data to the learner's side.
- **Why the context is handed in.** The catalogs are a module's, its language's
  or a machine's, the lexicon a module's, the pack and the map a build's: this
  leaf knows none of them, so it sits where every language reaches it.
- **Why a result's events are shown too.** A settled handle does not replay, so
  the result's events, where the evaluator lists them there, are the record a
  lens reads afterwards; a record without the written spans the stream carries
  would send a lens back to the map. For a handle that only settles, the
  result's events are the only ones there are.
- **Why one function with two forms.** A module wraps whatever handle its
  evaluator answers with, and one evaluator may stream where another only
  settles; one function, typed over both, wraps either with one call. A second
  function would make each caller pick the form from the handle's type, and a
  module's helper over several evaluators branch where one call does; typed over
  the bare settle base, it would also accept a streaming handle and hand its
  iterator on unshown.
- **Why the written span is added and the span kept.** A lens draws in what the
  learner wrote and looks an offset up in the canonical text; with both on the
  event it does each without a conversion, and `span` means the same thing on an
  event before and after it is shown.
- **The wrapper's one type assertion.** A value built for a type parameter
  cannot be shown to be a conditional type over it: the wrapper asserts the
  handle it returns to `WrappedHandle<THandle>` once, at the function's boundary
  — through `unknown`, since the compiler finds no overlap to check a direct
  assertion against.

## Out of scope

- **Fetching a pack, translating source, building the text map** — other members
  of this shelf, and the embodiment module's canonicalizing stage.
- **Resolving an event's ids, and drawing** — a lens's.
- **A refusal** — the caller hands it on; only a handle is wrapped.
- **A handle with nothing to show** — one from an evaluator that names no
  machine, or a settle-only one whose result has no `events` of its machine's
  events: the caller hands it on as it is.
- **A handle already wrapped** — a module wraps the evaluator's handle once;
  wrapping a wrapped one is not a form.
- **How a diff's builtin and keyword slots are shown** — each notional machine's
  to state.
- **The exact rules** — each function's, in its own JSDoc.
