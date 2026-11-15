<!-- cspell:ignore sexp skimmed -->

# see-the-tree — Architecture & Decisions

[README.md](./README.md) says what this lens is and names its vocabulary; this
document constrains its structure — the shape each function's implementation is
held against, not what the code happens to do.

## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

The lens is **a thin component over six pure functions, seated in the drawings'
shell.** The shell does the hard part — gathering, crossing, the trail, the
picker, the source pane, the announcements — so what is left here is what a lens
owns: the learner's pointing and its two rules, the failure marks, the words,
and the settings. Nothing is asynchronous, nothing reads a clock, and nothing
derives a source fact the shell derives.

## Execution phases

1. **Gate** (sync, pure, total) — the snippet and the embodiment in; out,
   whether an embodiment is present and the Scheme module's guard accepts its
   facts. The host runs it; the component may assume it held.
2. **Read** (sync, pure) — at mount, the settings from the configuration, each
   field its default where it gives no usable value; and the skim from the
   embodiment through the guard, a `TypeError` where the gate did not hold (a
   host's breach).
3. **Derive** (sync, pure, per render) — once per skim: the origin handed to the
   shell, from the snippet's source and the skim; the failure marks and the
   failure message, from the skim alone; from the skim, the pointing and the
   shape-only knob: the status line. _Input:_ the skim, the working state.
   _Output:_ what the shell is handed.
4. **Render** (mechanical) — the shell's exercise, handed the task, the status
   line, the help, the failure message, the shape-only knob, the drawing list,
   the needs, the origin, the shape, the mode, the pointing and the failure
   marks as the handed paths.
5. **Interact** (local, pure) — a hover, a selection or a focus the shell
   reports, already in the elements grammar, becomes the next pointing by the
   pointing rules; a knob, a drawing or a shape becomes the next setting. Each
   re-enters Derive.

## Working state

Local to one mount, disposable, never persisted: **the pointing** (hovered,
selected, focus — elements paths, or none), **shape only**, **the shape**, and
**the drawing chosen**. The two settings seed shape only and the shape at mount.
A host that hands the lens a new program mounts it afresh (the demo page keys
the lens by the source), so no pointing outlives the program it names.

## Data flow

```mermaid
flowchart TD
    P[("the pair + configuration<br/>snippet · embodiment · config")] -->|"read the settings once, at mount — pure"| W[("working state<br/>pointing · shape only · shape · drawing")]
    P -->|"read the skim through the guard — pure"| SK[("the skim<br/>tree · spans · failures")]
    P -->|"the source"| O
    SK -->|"once per skim"| O[("the origin")]
    SK -->|"the innermost part over each failure — pure"| M[("failure marks")]
    SK -->|"in words — pure"| F[("the failure message")]
    SK -->|"what the lit node is, in words — pure"| ST[("the status line")]
    W -->|"the pointing · shape only"| ST
    O & M & F & ST & W -->|"render — the shell's exercise"| E["the six regions, the stage with<br/>the drawing and the source pane"]
    E -->|"a hover, a selection, a focus — elements grammar"| U{"the pointing rules — pure"}
    U -->|"the next pointing"| W
    E -->|"a knob, a drawing, a shape"| W
```

## Structural constraints

- **Only `index.tsx` imports React.** The six functions import none.
- **Imports.** The drawings' shell `exercise.tsx`, its types and `tree`'s entry;
  the drawings' `shorten-label.ts`, for a quoted lexeme, their `Annotation`
  type, for the failure marks, and their `Drawing` type, for the list of
  drawings the lens offers; the shape helpers, for the walk and the lookup by
  path, and their `Shape` type, for the settings; the skimmer's types; the
  Scheme module object, for its guard; `freezeInPlace` from the package's
  `lib/utils/`; the contracts' types, type-only; React. Never the orchestrator,
  never another lens.
- **The lens never crosses, gathers, names a trail step or lights text.** Every
  path it holds is in the elements grammar; what the shell reports is already
  crossed back.
- **Stable hand-downs.** The origin, the failure marks and the failure message
  are derived once per skim, not per render — a cost choice: the shell compares
  the lens's message by value and gathers again only when the source changes, so
  a fresh but equal one is harmless.
- **Learner copy.** The task, the help, the status line and the failure message
  name no raw path, no offset and none of the package's machine vocabulary; with
  shape only on, the status line names no lexeme.
- **Text, never markup.** Every lexeme the status line quotes is source a
  learner typed, and is rendered as text.
- **Plain data, frozen.** Every record the core returns is frozen; nothing here
  holds a `Map`, a `Set` or a class.

## Out of scope

- **The picture, the source pane, the trail, the picker, the crossing and the
  announcements** — the drawings' shell and `tree`.
- **Registration on an orchestrator's roster** — the demo page
  `src/pages/see-the-tree-preview.tsx` is the host.
- **Grading, hints and progress** — nothing is asked.

## Related

- [`./README.md`](./README.md) — the contract and the vocabulary.
- [`./ux/user-journeys.md`](./ux/user-journeys.md) — the user twin.
- [`./types/`](./types/) — the contract in TypeScript.
- [`../components/drawings/shell/DOCS.md`](../components/drawings/shell/DOCS.md)
  — the shell this lens is seated in.
