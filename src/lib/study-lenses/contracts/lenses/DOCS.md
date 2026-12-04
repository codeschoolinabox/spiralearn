# lenses — Architecture & Decisions

Kind-level architecture for the lens kind described in [README.md](./README.md).
The package sketch ([../../DOCS.md](../../DOCS.md)) owns the package-level shape
— its Mount and Interact phases among it; this document constrains only this
kind, at its root abstraction. Each lens's own directory zooms into that lens.

## Architectural sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

**Inbound contract.** A lens comes alive already gated and already mounted. Its
applicability ran over the UI's human language and each embodiment it is handed,
one at a time — the lens supplies only the predicate. The orchestrator then
called its mount function with the element and the mount parameters. Those are
the UI's human language, the frozen embodiments — one or several, each built by
a module the lens reads — its resolved configuration, the packs fetched for the
modules it translates into, the session's translations root and the callback it
raises through. The orchestrator hands it nothing else, at mount or after; what
reaches a lens later it pulls itself — an evaluation's events, learner intent, a
pack it fetches from that root.

## Execution phases

1. **Derive** (sync, pure) — the lens core — pure functions of the embodiment
   and the configuration — derives the view-model the view will render, opening
   the facts through its module's guard and narrowing what it reads. The lens's
   working state (an answer in progress) merges into the derivation; it is local
   and disposable. Input: the embodiments + resolved config + local working
   state. Output: the derived view-model.

2. **Render** (mechanical) — the view renders what the core derived, inside the
   element the lens was given; it stays a thin wrapper and derives nothing
   downstream consumers read. Input: the derived view-model. Output: the
   rendered lens view.

3. **Interact** (async at the edges) — learner intent updates local state and
   re-enters Derive. A lens that runs the program takes an evaluation from an
   embodiment it holds, supplies its event-filtering configuration, and receives
   shown events behind refusal-as-data; it moves state only with the machine's
   own functions, from the evaluation's initial state. A lens that builds
   through a module it was handed no pack for may fetch that pack here, from the
   translations root it was told, checked before it is used; a root that gives
   none is no failure of the lens. Input: the rendered view + learner intent +
   the translations root. Output: a re-render, a fetched pack — or nothing.

4. **Raise** (sync at the lens's edge; a lens that declares it only) — the lens
   builds an embodiment through a module it reads or translates into, and hands
   it up through the callback. It builds with the pack and the posture an
   embodiment it holds carries — or, through a module it translates into, the
   pack it was handed at mount for that module, or one it fetched earlier, in
   Interact. It is told nothing back and stays mounted over what it was mounted
   with. Input: a program the lens made + the pack and posture it holds, a pack
   it was handed or a pack it fetched. Output: an embodiment, handed up.

5. **Unmount** (sync) — the function `mount` returned is called: whatever the
   lens was driving is cancelled and the element is left empty. Teardown is
   unmounting; the next mount starts fresh. Input: a mounted lens. Output:
   nothing.

## Data flow

```mermaid
flowchart TD
    INP["mount parameters<br/>(UI language · frozen embodiments, one or several · resolved config · handed packs · translations root)"]
    LOC["lens-local working state<br/>(disposable, mount-scoped)"]
    VM["derived view-model<br/>(pure core output, per render)"]
    VIEW["rendered lens view<br/>(inside the element it was given)"]
    EVT["shown events<br/>(from an evaluation an embodiment carries)"]
    STA["machine state at a step<br/>(the initial state, moved by the machine's functions)"]
    NEW["a new embodiment<br/>(built through a module it reads or translates into)"]
    PCK["a fetched pack<br/>(for a module it was handed none for — checked, or none)"]
    INP -->|"fetch from the translations root, through the package's fetching members — async, graceful"| PCK
    PCK -->|"build with it — never throws"| NEW
    INP -->|"derive in the lens core, pure — facts opened through the module's guard"| VM
    LOC -->|"merges into the per-render derivation, pure"| VM
    VM -->|"render, mechanical"| VIEW
    VIEW -->|"learner intent, local only"| LOC
    VIEW -->|"run an evaluation with a filtering configuration — async, refusal-as-data"| EVT
    EVT -->|"apply or revert each event's diff — the machine's functions, pure"| STA
    STA --> VM
    EVT --> VM
    VIEW -->|"build with the pack and posture an embodiment carries, or a handed pack — never throws"| NEW
    NEW -->|"raise — handed up through the callback; nothing comes back"| ORC["the orchestrator<br/>(outside the kind)"]
```

## Structural constraints

- **Read-only views.** A lens never mutates an embodiment or its resolved
  configuration; both arrive frozen from upstream owners.
- **One form.** A lens is a mount function with its declarations; the contract
  names no framework, and a lens written in one reaches the contract through an
  adapter.
- **Told once.** Everything a lens is told arrives at mount; nothing is sent
  into a mounted lens, and a raise is answered with nothing.
- **One root.** A lens fetches a pack from the translations root it was told and
  from nowhere else, and hands that root on whole: it builds no address from it.
- **Totality at mount.** A lens refuses before mount: by its declarations — it
  is handed only embodiments of modules it reads — and by its gate, asked of
  each. `mount` assumes both held of every embodiment it is handed. No defensive
  re-checking inside a view. Which carried evaluation it runs is outside this:
  no evaluator is named to it, and it copes where a run refuses.
- **Core-first.** Every non-trivial derivation lives in the lens core — pure
  functions of the embodiment and the configuration; the view renders what the
  core derives.
- **The kind boundary holds.** A lens is never an evaluator; a lens takes
  evaluations from the embodiment, never by import, and their runs die with the
  mount that started them.
- **State is the machine's to move.** A lens that shows a machine's state
  derives it only with that machine's own functions, so two lenses never
  disagree about one program.
- **No level.** No contract field, parameter or export names a level, and a lens
  reads no verdict: none is on an embodiment.
- **No translation of programs.** A lens translates its own text and nothing
  else; events and copy reach it already in the code's human language.
- **The module surface is synchronous.** Async work lives inside the view; the
  contract's members are all sync.
- **Configuration is flat and serializable.** Primitives and primitive arrays
  only — deterministic hashes, no schema drift.
- **Nothing outlives the mount.** Unmounting cancels whatever the lens was
  driving and leaves its element empty.

## Decisions

- **Why a mount function, and not a component.** The package is used standalone,
  so neither its public door nor its lenses may assume a host's framework. A
  function over an element is the one shape every framework can call and every
  framework can produce.
- **Why two-layer modules (pure core + thin view).** The core's tests run
  without a DOM and stay fast; the view boundary is explicit; and the narrowing
  of the facts happens in one place — the core's signatures — instead of being
  scattered through the view.
- **Why totality instead of defensive checks.** Every mount path guarantees the
  gate held. A defensive re-check inside `mount` would not protect the learner —
  it would hide the consumer bug that put the lens there.
- **Why teardown is unmounting.** No dispose keeps disposable practice coherent:
  a lens is disposable study, and a remount resets it, so lens state must not be
  worth saving. Anything a lens was driving is cancelled by the unmount itself.
- **Why `raise` is a parameter.** A lens is told everything at mount and is sent
  nothing after; a callback handed in keeps the one channel out of a lens inside
  the same rule, and needs no event bus between a lens and whatever mounted it.
- **Why packs are handed, and the translations root is still told, as an
  address.** The orchestrator fetches the packs for the modules a lens
  translates into and hands them at mount, so a lens that translates need fetch
  nothing. A lens may still fetch a pack itself, and a host may pin its
  translations or serve them offline; a lens told no root would fetch past that
  choice. It is told the address, not handed functions that fetch: an address is
  data, as the UI HL, the embodiments and the configuration are, and the
  contract then types no fetch — whose shape is the seam's, and provisional.
- **Why capabilities are declared.** Which notations a lens reads, what it
  translates into and whether it raises are read before any embodiment exists —
  to fill a selector, to check a host's starting choice, to fetch the packs it
  is handed. So they are data on the lens, never something asked of a mounted
  one. The machines it draws are declared beside them, and nothing lists a lens
  by them.

## Out of scope

- **Mounting, the selector lists, cascade resolution, and when a lens is
  remounted** — the orchestrator's, and so is how many of a program's
  embodiments a lens is handed and which comes first. The package's machine twin
  states the mounting lifecycle, and this kind only declares what a mounted lens
  receives.
- **What the orchestrator does with a raised embodiment** — adopting it, judging
  it, redrawing: its own.
- **The evaluator and notional-machine contracts** — owned by their kinds
  ([`../evaluators/`](../evaluators/README.md), [`../nm/`](../nm/README.md)); a
  lens consumes them.
- **Fetching, checking and caching a pack** — the package's fetching members' on
  its `lib/`, what [the pack kind](../pack/README.md) calls its seam; which root
  a session has, and its default, are the public door's.
- **Levels** — a level's judgement and what follows from it never reach a lens.
- **The adapter from a React component** — a member of the package's
  `components/`, with its own documents.
- **Per-lens internals** — each lens's directory owns its own architecture.
