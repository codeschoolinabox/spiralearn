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
   through Project — and the human language of the result named. Input: a
   message + a showing context. Output: a resolved message.

3. **Show a run** (async, lazy) — a run's handle is wrapped: each event it
   delivers passes through Resolve for its label and through Project for its own
   span, and the result it settles with has its events, where it carries them,
   shown the same way. The result's events are shown from the result itself,
   whether or not the handle was iterated. Nothing runs before the wrapped
   handle is first consumed. Input: a handle + a showing context. Output: a
   handle delivering shown events.

## Data flow

```mermaid
flowchart TD
    CSP["a canonical span"] -->|"project through the text map — pure; widened inside a translated pair"| WSP["a written span"]
    WOF["a written offset<br/>(a learner's cursor)"] -->|"read the text map the other way — pure; nothing outside the text"| CAN["a canonical span, or nothing"]
    MSG["a message<br/>(id + typed slots, unworded)"] -->|"resolve — pure; each slot by its kind, a span slot as the written text it projects onto; English where the catalog lacks the message"| RES["a resolved message<br/>(text + its human language, slots kept)"]
    EVT["a run's events as delivered<br/>(labels unworded, own spans canonical)"] -->|"show each — lazy, in order; label resolved, own span projected, ids and diff kept"| SHN["shown events"]
    RRS["a run's settled result<br/>(its events canonical, where it carries them)"] -->|"show its events the same way — every other member kept"| SRS["a shown result"]
```

## Structural constraints

- **Pure but for the run.** Projecting and resolving read only what they are
  handed and return new values; wrapping holds only what the handle's laws need
  — its memoized result — beside the run's own state.
- **Nothing throws at a caller.** A lookup that finds nothing answers with data:
  a message falls back to the owner's English catalog, an offset outside the
  text is nothing.
- **Inert until consumed.** Wrapping a handle starts nothing; the wrapped handle
  keeps the consumption laws of the handle it wraps — the same three touches
  start the run, cancelling is idempotent, the result always fulfils. Breaking
  out of the wrapped handle's iteration breaks out of the run's.
- **Ids are never resolved here.** An event's ids are handed on as written;
  reaching an entity is the lens's, through the embodiment.
- **A diff is handed on as written.** Showing touches an event's label and its
  own span, and nothing inside its diff.
- **Text out is plain text.** A resolved message's text carries a learner's
  names, a machine's words and a fetched pack's words, and is never markup.
- **Resolve reads inside the pack.** Wording a builtin or keyword slot reads the
  pack's words, so this leaf is a member of the seam the
  [pack](../../contracts/pack/README.md) kind reserves that to: the pack's final
  shape changes Resolve, and no other phase.
- **Which spans are written.** A shown event's own span, and the own span of
  each event of a shown result, is in the source as written; every other span —
  a resolved message's span slots among them — stays canonical, and a consumer
  that draws one projects it first.
- **Fresh values are frozen; shared ones are not.** A shown event, a resolved
  message and a shown result are frozen; what a shown event shares with the
  event — its diff, its ids — is handed on by reference and never frozen or
  cloned here.

## Decisions

- **Why one leaf for wording and projecting.** A span slot is worded as the
  written text it projects onto, and a shown event needs both at once: the two
  are one crossing, from canonical data to the learner's side.
- **Why the context is handed in.** The catalogs are a module's, its language's
  or a machine's, the lexicon a module's, the pack and the map a build's: this
  leaf knows none of them, so it sits where every language reaches it.
- **Why a result's events are shown too.** A settled handle does not replay, so
  the result's events are the record a lens reads afterwards; a record in
  another span currency than the stream would make one event mean two places.
- **The wrapper's one type assertion.** A value built for a type parameter
  cannot be shown to be a conditional type over it; the wrapper asserts each
  shown event and the shown result to their types once, at the function's
  boundary.

## Out of scope

- **Fetching a pack, translating source, building the text map** — other members
  of this shelf, and the embodiment module's canonicalizing stage.
- **Resolving an event's ids, and drawing** — a lens's.
- **A refusal** — the caller hands it on; only a handle is wrapped.
- **How a diff's builtin and keyword slots are shown** — each notional machine's
  to state.
- **The exact rules** — each function's, in its own JSDoc.
