# scm/lib/evaluating — architectural sketch

> Written at Phase 0, before implementation. Each function's implementation is
> held against this document — not what the code does, but what shape it takes.

## Execution phases

The shelf has no pipeline of its own; a machine calls into it. Three paths run
through it.

1. **Denote a quotation** (sync, allocates) — a datum the program quotes becomes
   the value it denotes. Input: a reader datum and the run's heap. Output: a
   value; each pair in the datum is a new cell on the heap, in the order a walk
   from the car finishes them — a pair's cell after its car's cells and its
   cdr's; numbers are parsed from their atoms.
2. **Apply a primitive** (sync, may allocate or write the heap) — a primitive's
   name and its argument values become its value or a failure. Input: the name,
   the values, the heap. Output: a value, or a failure as data, never a throw.
3. **Write** (sync, pure) — a value becomes its printed text. Input: a value,
   the heap, and how the machine describes its own compound procedures. Output:
   a string.

## Data flow

```mermaid
flowchart LR
  D["quoted datum"] -->|denote · parse number atoms, allocate pairs| V["value"]
  N["primitive name + argument values"] -->|apply · reads and may write the heap| O{"applicable?"}
  O -->|yes| V
  O -->|no| F["failure, as data"]
  V -->|write · pure| T["printed text"]
```

## Structural constraints

- A learner's error — the wrong number of arguments, the wrong type, a division
  by zero, an exact rational — is a failure returned as data. A throw from this
  shelf is a defect of the shelf.
- The heap array is the one mutable thing: allocation appends a frozen cell,
  `set-car!` and `set-cdr!` put a new frozen cell at a pair's id, and nothing
  else writes it. A value and a cell never change.
- No walk recurses on the depth of a datum or a value: a list of ten thousand
  elements is quoted and written without growing the JavaScript stack.
- No code here knows any machine: a compound procedure reaches the printer only
  through the description the machine passes in.

## Out of scope

- Evaluating anything: `apply`, `force` and `delay` are a machine's.
- Rationals, characters, vectors, and the numeric tower above exact integers and
  inexact reals.
- Printing a circular structure.
