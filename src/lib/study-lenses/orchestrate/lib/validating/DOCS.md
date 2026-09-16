# validating — Architecture & Decisions

Architecture for the validation library described in [README.md](./README.md).
The region sketch ([../../DOCS.md](../../DOCS.md)) owns the region shape; this
document constrains only this library.

## Architectural sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

## Execution phases

One phase. The reduction that used to stand in front of it belongs to the shared
leaf `lib/distilling` and is called by the region root, never from inside this
library — so its distillate is an **inbound argument** here, not a step.

1. **Validate, memoized** (per settle and per level, pure behind the memo) — a
   level's validator answers over the distilled facts; the answer is held keyed
   by the settled snippet identity and the level key, so repeated reads within
   one settle never consult the level again. An unparsed settle skips
   consultation entirely: every level's verdict is undetermined by the caller's
   own hand. A throwing validator is caught, reported loudly as a defect, and
   answers undetermined — the region's third-party-callback posture, shared with
   honoring. Input: the distillate (or the undetermined signal) + a registered
   level. Output: that level's verdict.

## Data flow

```mermaid
flowchart TD
    PF["INBOUND: distilled parse facts<br/>(values, never envelopes —<br/>from lib/distilling, via the region root)"]
    UND["INBOUND: the undetermined signal<br/>(no level consulted)"]
    LVL["a registered level"]
    VER["that level's verdict<br/>(undetermined · validated + violations)"]
    MEMO["verdicts by level<br/>(memoized per settled snippet identity + level key)"]
    PF -->|"validate, memoized"| VER
    LVL --> VER
    UND -->|"undetermined, by the caller's own hand"| VER
    VER --> MEMO
```

## Structural constraints

- **Values, never envelopes — as an inbound precondition.** No stage envelope,
  no cause and no embody type ever reaches a level, and this library never
  unwraps one: it receives a distillate that already holds values only. The rule
  is enforced at its producer, `lib/distilling`, which also owns "no second
  parse".
- **No level consulted while unparsed** — the undetermined verdict is produced
  by this library's caller-side logic, never by asking a level. ⚠ This one
  **stays here** even though the signal arrives from outside: taking the branch
  is this library's own decision.
- **One validate per settle and per level** — the memo key is the settled
  snippet identity (source and type) plus the level key; nothing validates
  twice, and no consumer holds its own copy of the truth. Realized as ONE held
  settle whose record keys by level: the roster is session-fixed, so the
  identity never keys on the levels, and a new settle replaces the held record
  wholesale — nothing accumulates across an editing session (ruled with the test
  package that ruled it).
- **Frozen outputs** — every verdict leaves this library frozen, and the
  distillate arrives frozen from its producer; the memo the caller holds returns
  those same frozen values.

## Out of scope

- Classification into fit marks (the marking library's).
- The mask (the masking library's).
- Where the memo lives across renders (the top component holds it).
- Level content and validator behavior (each level's own).
