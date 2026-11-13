# levels — Architecture & Decisions

The architecture of the Scheme levels described in [README.md](./README.md).

## Architectural sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

## Execution phases

1. **Collect the demands** (sync, pure, never throws on a read program nested
   within the call stack) — one walk over the program's datums, each top-level
   form in turn, telling code from quoted data and binders, carrying the
   program's own names inward, and looking every other feature up in the ladder
   — a keyword whatever the program binds, a primitive only where no own name
   shadows it. Input: the datums of a successful read. Output: the program's
   demands, in source order, frozen.

2. **Judge at one level** (sync, pure) — keep the demands whose admitting level
   ranks above the level's own, or that no level admits, and give each its span
   and its message. A demand whose path the spans miss is a malformed call, and
   throws. Input: the facts, whose demands are collected through the one walk,
   and their spans by path. Output: the level's violations, in source order,
   frozen; empty when the level admits the program.

3. **Find the lowest level** (sync, pure) — the highest-ranked admitting level
   among the demands; the lowest level of all where there are none; none where a
   demand has no admitting level. Input: the facts, whose demands are collected
   through the one walk. Output: a level key, or none.

## Data flow

```mermaid
flowchart TD
    SRC[a successful read<br/>datums · spans by path]
    DEM[the program's demands<br/>feature · path · admitting level]
    VIO[one level's violations<br/>feature · message · span · admitting level]
    LOW[the program's lowest level<br/>a level key, or none]
    LAD[the ladder<br/>feature to its admitting level]
    SRC -->|"collect, pure — one walk, never a second read"| DEM
    LAD -.->|"looked up during the walk"| DEM
    DEM -->|"judge at one level, pure — keeps the demands ranked above it"| VIO
    SRC -.->|"spans looked up by path"| VIO
    DEM -->|"find the lowest, pure — the highest-ranked admitting level"| LOW
```

## Structural constraints

- **One walk, many filters.** Every level and the lowest-level answer collect a
  program's demands through the one walk and filter them, so no two levels can
  disagree about what a program uses. Each call walks again; memoizing is the
  caller's. The levels nest by construction: what a level refuses, every level
  below it refuses too.
- **One home for what each level adds.** Every feature sits on one row of the
  ladder, with its kind; every keyword the walk knows the shape of is a keyword
  row there. A level's reference is made from it, never written beside it.
- **Source only.** The input is the reader's values; nothing here reads text,
  expands a form or runs one, and no type reaches the embodiment, skimming,
  expanding or the reader's lexical tier.
- **A read program is always judged.** A malformed form is walked as far as its
  shape allows; collecting the demands of any read program nested within the
  call stack never throws (README § Stated limits).
- **Frozen, plain results.** Demands and violations are frozen arrays of plain
  records; the ladder is a frozen null-prototype record, so no symbol finds an
  inherited row.

## Decisions

- **Why demands, not one validator per level.** Six validators would each have
  their own walk and could each drift in what counts as code; one walk keeps a
  single answer to "what does this program use", and makes nesting a property of
  the filters rather than a hope.
- **Why own names are features of no level.** A program that defines `map` or
  `abs` is using what it wrote, not what the language provides; SICP defines
  such procedures in its own text, so they are the learner's to write.
- **Why structures sit in the same table as names.** A body of several
  expressions is placed with state, since without effects a sequence has no use;
  dotted-tail parameters arrive with lists. Keyed by a phrase no symbol can
  spell, they need no second table and no second lookup.
- **Why no editor support and no models.** A Scheme level has no editor adapter
  to feed and no machine to model; the contract a level satisfies carries only
  what a Scheme level has.

## Out of scope

- Selecting a level, enforcing one, and memoizing a validate — whatever consults
  the levels.
- What a failed read reports — the reader's.
- Evaluation order and every other property of running a program — the
  evaluators'.
- A bench to watch the levels at work — the levels' sandbox, in its own
  `sandbox/` directory here, which nothing in the module imports.
