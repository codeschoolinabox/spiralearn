# sandbox — Architecture & Decisions

## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

The bench turns a program — typed, or one of the corpus programs bundled when
the server builds — into one page of panels, each mounting the real thing it
shows. A stand-in lens, the harness, holds a lens's state and hands the shell
what a lens would; every decision about that state, about what the shell and the
direct panel are handed, and about whether a lens opens is made by a plain
function first and only rendered by a component. What a panel mounts may throw,
and so may what it calls to get there; the panel says so and the rest of the
page stands.

## Execution phases

1. **Bundle the corpus** (build time, reads the file system) — every corpus
   program under the corpus root, one directory per level, read when the server
   builds the bundle and again when a program is edited, added, or moved between
   level directories. _Input:_ the corpus root on disk. _Output:_ the corpus
   programs, in a stable order.

2. **Restore** (sync, pure, never throws) — the harness state kept across the
   last reload, or the initial state where nothing is kept or what is kept does
   not read. _Input:_ the kept text, possibly absent. _Output:_ a harness state.

3. **Step** (sync, pure) — each harness event gives the next harness state. The
   handed paths stay in the elements grammar: a shape, mode or drawing change
   never touches them, a program change clears them. _Input:_ a harness state
   and one event. _Output:_ the next harness state.

4. **Keep** (sync, writes session storage) — each new harness state is stored,
   so the reload after a save restores it. _Input:_ a harness state. _Output:_
   the kept text.

5. **Hand to the shell** (sync, pure) — from the harness state and the program's
   skim, what a lens hands the shell: the origin (the source and its skim, or
   the skimmed tree alone where the harness asks for a synthetic tree — one
   rule, shared with the direct panel), the paths, the bench's drawings, the
   fixture knobs, the needs, the harness's feedback; each callback turns what it
   is told into a harness event. The bench's drawings are a fixed list and the
   fixture knobs are made from the harness state alone: neither needs the skim,
   so the controls read them outside any panel's root without calling into
   another module. _Input:_ a harness state, a skim, a way to dispatch events.
   _Output:_ the exercise's properties.

6. **Hand to a drawing directly** (sync, pure) — from the harness state, the
   source facts the drawings gather for the shape on screen, and the direct
   panel's own pointer: what the chosen drawing is handed without the shell. The
   harness's annotations and focus pass only while the shape on screen is the
   elements shape; the pointer stays the panel's, and starts empty for each
   shape and each program. _Input:_ a harness state, source facts, a pointer, a
   way to report a new pointer. _Output:_ a drawing's properties.

7. **Open a lens** (sync, pure, declines) — the courier's moves over a program:
   the Scheme module's applicability, its build, the lens's gate. _Input:_ a
   lens, the Scheme module, a source. _Output:_ the lens's properties, which
   applicability refused — the module's or the lens's — or a build that did not
   answer at once.

8. **Probe and render** — each panel calls what it needs — the skim, the
   gathering, the courier's moves, phases 5 to 7 — and renders the result, both
   inside a root of its own; what either throws is caught by that root and shown
   in its place, and the next render tries again. _Input:_ the harness state and
   the corpus. _Output:_ the page.

## Data flow

```mermaid
flowchart TD
    disk["corpus programs on disk"] -->|"bundle at build, again on a change"| corpus["the corpus programs"]
    kept["kept text, possibly absent"] -->|"restore, pure, never throws"| state["harness state, paths in the elements grammar"]
    corpus -->|"a pick"| events["harness events"]
    events -->|"step, pure"| state
    state -->|"keep, writes session storage"| kept
    state -->|"in the exercise's root: skim, then hand to the shell, pure"| exprops["the exercise's properties"]
    exprops -->|"the shell reports a hover, selection, focus, knob, drawing or shape"| events
    state -->|"in the direct panel's root: gather for the shape on screen, then hand directly, pure"| drawprops["a drawing's properties"]
    pointer["the direct panel's pointer, empty for each shape and program"] --> drawprops
    drawprops -->|"the drawing reports a hover or selection, in its own grammar"| pointer
    state -->|"in each lens's root, slot-fill's then see-the-tree's: the courier's moves, pure, declines"| opening{"did the lens open?"}
    opening -->|"yes"| lensprops["the lens's properties"]
    opening -->|"no: which refused, or an unanswered build"| unopened["said in that lens's panel"]
    exprops --> page["the page: one panel each"]
    drawprops --> page
    lensprops --> page
    page -->|"a call or a render throws: caught by its own root"| shown["its message, in its panel"]
    page -->|"a control moves"| events
```

## Structural constraints

### Hold unconditionally

- The bench renders the real modules, never a copy of one: what it shows is what
  they do.
- Every handed path is in the elements grammar. Nothing a drawing reports in the
  cons grammar reaches the harness's state: in the exercise the shell crosses it
  back first; in the direct panel it stays in the panel's pointer.
- The direct panel's pointer starts empty whenever the shape on screen or the
  program changes: a path from one grammar or one program never reaches a
  drawing in another.
- Every call into another module — the skim, the gathering, the courier's moves,
  a component's render — runs inside the root of the panel that shows its
  result. A throw takes down that panel's content and nothing else, and is tried
  again on the next render.
- Restoring kept state never throws; anything that does not read as a harness
  state gives the initial state.
- A stand-in drawing is labelled as one and differs from `tree`'s capabilities
  in exactly one field.
- The server serves this machine only, and writes nothing to disk.

### Degrade gracefully

- A part whose stub still throws shows "not implemented" with its message until
  its slice lands — a gathering that throws, in the direct panel alone.
- A program the skimmer cannot read whole is still skimmed, failures and all, as
  the drawings expect. Past the reader's and the skimmer's stated limits
  ([the Scheme module's README § Stated limits](../../embodiments/scm/README.md#stated-limits)),
  a run of `#;` before a form overflows the stack: a throw, which each panel
  that skims or builds catches and shows in its own place. A run of `'` before a
  form exhausts the heap instead, which ends the page: nothing throws, and no
  panel can say so. A program the Scheme module or a lens refuses says which
  refused, and a build that does not answer at once says so, in that lens's
  panel only.
- Kept text from an older bench, or cleared storage, gives the initial state.

## Out of scope

- **Whether a module is correct** — its own tests say so; the bench is for
  looking.
- **Crossing paths between shapes** — the shell's; the direct panel crosses
  nothing.
- **Which drawings to offer** — the shell's picker decides; the harness only
  lists them.
- **Registering anything** — the harness is not a lens, the bench not a host the
  orchestrator knows.

## Related

[`README.md`](./README.md) ·
[`../components/drawings/shell/DOCS.md`](../components/drawings/shell/DOCS.md) ·
[`../slot-fill/DOCS.md`](../slot-fill/DOCS.md) ·
[`../see-the-tree/DOCS.md`](../see-the-tree/DOCS.md)
