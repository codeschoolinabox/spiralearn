# expanding — Architecture & Decisions

Module-level architecture for the hand expansion of a skim.
[README.md](./README.md) states the contract and the vocabulary; this document
constrains the structure each function's implementation is held against.

## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

The module is **one top-down walk over a skimmed tree, rewriting as it goes,
followed by one projection**. Rewrites never see paths: a rewrite works on
pieces that carry their origins, and only the projection turns pieces into the
published tree and its indexes. Everything is pure and synchronous: no I/O, no
clock, no randomness, no state between calls, and no state inside one call —
what the walk shares (the input's leaves, the admitted rules) is built once,
frozen, and passed down.

## Execution phases

1. **Guard and refuse** (sync, throws on a malformed call) — input: a skim
   result and the options. A call whose argument is not a skim result of the
   element shape — `ok` a boolean, `failures` an array, a tree of strings and
   arrays only, which a `skimCons` tree holding any proper list is not — or
   whose admitted forms are present but not an array, or name a rule outside the
   macro set, throws; the whole guard runs before the refusal. A skim with any
   failure is refused: the result carries a deep frozen copy of its failures and
   no tree. Output: an ok skim and the admitted rules.

2. **Prepare** (sync, pure) — input: the ok skim. Every leaf the input wrote is
   gathered once, as the names a fresh name must avoid; each form is held as a
   copied piece at its input path, its descendants' origins derived on demand
   rather than tagged up front. Output: the input forms as pieces, and the walk
   context.

3. **Walk** (sync, pure, recursive) — input: one piece and the context. Output:
   its expanded piece. The dispatch order is: a rule's keyword and shape, then
   the quasiquote heads, then the kernel, then the unknown keywords; anything
   else is an application, each of its items walked. The bullets below say what
   each case does, not their order.
   - A form an admitted rule selects is **rewritten to a fixed point before the
     walk descends**: the rule checks the form's whole shape first, and a
     mismatch passes the written form through verbatim, flagged malformed;
     otherwise the rewrite's result is walked again from the top.
   - A kernel form is walked by its own shape: expressions and bodies expanded,
     formals, binders and quoted data left alone.
   - A derived form that is not admitted is walked by its positions, its shape
     still checked.
   - A body — already checked, one level deep, by its owner's shape:
     definitions, then at least one expression — is walked with its definitions
     scanned out into one `letrec*`, when that rule is admitted — unless a
     definition is malformed or headed by an unknown keyword, when none is
     scanned and the walk flags that definition alone; what the scan introduces
     carries the path of the written form that owns the body.
   - A quasiquoted template is walked by unquote level, and only the code at
     level zero is expanded.
   - An unknown form passes through verbatim, flagged; every abbreviation keeps
     the character that was typed.
   - Each rewrite builds introduced nodes that carry the written form's input
     path and its own rule, and binds fresh names that avoid the input's leaves
     and every leaf of the form it rewrites.

4. **Project** (sync, pure) — input: the expanded pieces. Output: the
   skim-shaped tree, every branch of it built here, so it shares no array with
   the input, the provenance of every node keyed by its output path, and the
   flags in output-path order, frozen throughout.

## Data flow

```mermaid
flowchart TD
    S[("skim result<br/>tree + spans + failures")] --> G{"any skim failure?"}
    G -->|"yes · refuse, pure"| R[("refusal<br/>a deep frozen copy of the skim's failures, no tree")]
    G -->|"no · hold each form whole at its input path, pure"| P[("input forms as copied pieces")]
    G -.->|"no · every input leaf, once — the names a fresh name avoids"| C[("walk context<br/>avoided names + admitted rules, frozen")]
    P -->|"walk top-down, pure, recursive —<br/>admitted derived forms rewritten to a fixed point before descending;<br/>kernel forms by shape, other derived forms by position;<br/>quoted data untouched, quasiquote by level;<br/>unknown or malformed forms passed verbatim and flagged"| E[("expanded pieces<br/>copied subtrees by reference,<br/>introduced nodes naming their rule and written form")]
    C -.-> E
    E -->|"project, pure — every branch rebuilt, origins into an index<br/>by output path, flags gathered, everything frozen"| O[("expansion<br/>skim-shaped tree + provenance by output path + flags")]
```

The refusal arm is the one place the module draws a gate, and it gates on the
skim's own verdict: this module adds no failure of its own. What it cannot
expand it reports as a flag beside an expansion, never as a refusal.

## Structural constraints

- **Pure, with exactly two deliberate throws, both at the entry** (the call
  stack's own limit aside, README § Stated limits): a call that is not a skim
  result, and an admitted-forms option that is not an array of names in the
  macro set. Every fact about the program is a returned value.
- **Reads no characters.** A leaf is compared as a whole string with the lists
  and the templates' keywords; nothing slices or classifies it.
- **The output keeps skimming's shape.** Strings and arrays only, abbreviations
  as typed, flags beside the tree; a drawing of a skim draws an expansion
  unchanged.
- **Every lookup by head is on a null-prototype record or tests own keys**, so a
  head that spells an `Object.prototype` member is a miss. The provenance index
  is built on a null prototype, as skimming's `spans` is.
- **No import cycles.** The walk, and the body walk, are handed to the parts
  that recurse into code as parameters; no file imports either back. No lint
  rule enforces this — the review checks the imports.
- **Fresh names are local.** A rewrite's fresh names avoid the input's leaves
  and the leaves of the form it rewrites, which holds every introduced reference
  it encloses, so no introduced binder captures a reference the source wrote or
  an earlier rewrite introduced.
- **Each rewrite terminates by a measure its JSDoc states** — fewer clauses,
  operands or bindings, or a step down from `do` and named `let` to `letrec` to
  `let` to `lambda`, or a non-leaf `case` key bound to a leaf.
- **Frozen at the projection.** Pieces are frozen as they are minted; the
  published tree, index and flags are frozen when projected. A function freezes
  only what it builds: nothing it is handed is frozen or mutated.

## Out of scope

- Evaluating, printing or laying out an expansion.
- `syntax-rules`, user macros, and every keyword on the unknown list.
- Hygiene beyond fresh binders: introduced free references (`not`, `memv`)
  assume the standard bindings.
- Stepping one rewrite at a time; a consumer that wants one rule's effect admits
  only that rule.
- Expanding a skim with failures.

## Related

- [`./README.md`](./README.md) — the contract, the vocabulary, the lists.
- [`../skimming/DOCS.md`](../skimming/DOCS.md) — the input's architecture.
