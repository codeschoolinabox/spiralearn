# The mounting machine

The package's machine twin — the operational model a host and a lens author
predict against. It models two lifecycles and nothing else: the **door's**, from
a host's mount to its unmount, and a **lens's**, from the orchestrator's mount
to its unmount. Both are the same shape — a mount function called with
everything it will ever be told, and an unmount handed back — and that shape is
the whole of what the door promises its host and what the orchestrator promises
every lens it mounts.

**What belongs here, and what does not.** A transition is in this document when
a host or a lens can observe it and must be able to rely on it: when the door
reads its props, when a lens is mounted, remounted or left alone, what a raise
does. Everything the orchestrator does between those moments is the
orchestrator's own machine and belongs to its twin, beside its README: how the
selector row narrows, when translations are fetched and what an unreachable root
does, when the chosen level is judged and what a block holds back, what history
stores and how a step moves through it. A lens never sees a level, a verdict,
the orchestrator's fetch or a history step — it sees a mount — so none of them
is modelled here. What each member is, is the [README](./README.md)'s; what
shape the data takes on its way through is [DOCS.md](./DOCS.md)'s.

## The machine at a glance

A host mounts the door once, with props, and gets an unmount back. From then
until the host calls it, the door holds a session: one active program, with the
embodiments built from it, and at most one **mounted lens**. Two things can
replace the active program. A **load** — the orchestrator's own doing — builds a
snippet, by every module that reads its extension, and mounts the lens afresh. A
**raise** — a lens's doing — hands the orchestrator a finished embodiment, whose
program it adopts without touching the lens.

Failure is data in this machine, never a state: a build that stops at a stage
still returns an embodiment, and the lens is mounted over it.

## The door's life

```mermaid
stateDiagram-v2
    [*] --> opening: the host calls the door's mount function
    opening --> open: props read once — a lens is mounted
    open --> open: the session moves — the host sees nothing
    open --> [*]: the host calls unmount
    opening --> [*]: the host calls unmount
```

- **Opening.** The door reads its props once. A starting choice that is not
  supported is replaced by the nearest that is, and the replacement is reported
  inside the door, where the learner reads it. The door never refuses to open
  and never throws at its host.
- **Open.** The session runs. Nothing comes out: the host receives no event and
  no state, and a prop it changes is not seen.
- **Closed.** The host calls the unmount it was handed. Whatever the mounted
  lens was running is cancelled with it.

## A lens's life

```mermaid
stateDiagram-v2
    [*] --> mounted: the orchestrator calls the lens's mount function
    mounted --> mounted: the lens raises an embodiment — adopted, the lens left as it is
    mounted --> [*]: the orchestrator calls unmount
```

- **Mounted.** A lens is mounted with the UI HL, the embodiments it is handed —
  one or several of the active program's — its resolved configuration, the packs
  fetched for the modules it translates into, the session's translations root
  and the `raise` callback. It receives nothing afterwards: whatever it needs to
  know later, it learns by being mounted again.
- **A raise.** The lens calls `raise` with an embodiment it built. The
  orchestrator always adopts its program as the active one, and does not remount
  the lens that raised.
- **A remount.** The orchestrator unmounts the lens and mounts it — or another —
  afresh whenever one of the things a lens is told at mount changes by the
  orchestrator's own doing. That is: a load replaces the program, the learner
  chooses another lens, the orchestrator hands the lens other embodiments of the
  same program, or the UI HL changes. On nothing else: a setting a learner
  changes inside a lens is the lens's own, never seen by the orchestrator, and
  gone at the next remount.
- **Unmounted.** Nothing a lens started outlives its mount: an evaluation or a
  generation in flight is cancelled.

## What the machine never does

- It never sends anything into a mounted lens. A lens is told things once, at
  mount.
- It never declines a raise, and never answers one: there is no echo.
- It never mounts two lenses at once, and never holds two active programs.
- It never remounts a lens because of something the lens was not told at mount.
- It never tells two mounts of one session different translations roots: the
  root is settled when the door opens, and is never a reason for a remount.
- It never reads a prop twice, never reports to its host, and never throws at
  it.
- It never enters an error state: what went wrong is shown inside the door, over
  an embodiment the lens can still be mounted on.

## Predictions worth making

- **A learner types in the editor.** The editor raises; everything the
  orchestrator shows about the program changes, and the editor itself is not
  remounted — the cursor stays where it was.
- **A learner changes the programming language, or the code's human language.**
  That is a load: the lens is mounted afresh over the new program's embodiments,
  and whatever view state it kept is gone.
- **A learner switches the UI HL.** Nothing is rebuilt, and the lens is still
  mounted afresh, because the UI HL is one of the things it was told at mount.
- **A learner wants another machine for the same program.** They choose a lens
  that draws it, or a setting inside the lens they are in. No selector names an
  evaluator, so nothing is rebuilt and nothing is remounted on that account.
- **A learner chooses another lens.** The one they were in is unmounted and what
  it was running is cancelled; the new one is mounted over embodiments of the
  same program.
- **A lens raises a program in another programming language.** It stays mounted,
  even where it would no longer be offered for the new program.
- **A host changes a prop after mount.** Nothing happens. A host that wants a
  fresh start unmounts and mounts again.
- **A host opens the door on a lens that does not read the snippet's notation.**
  The door opens on the editor and says which choice it replaced.

## Navigation

- [README.md](./README.md) — the model: what a snippet, an embodiment, a lens, a
  level and the orchestrator are.
- [DOCS.md](./DOCS.md) — the architectural sketch: the phases a load runs
  through and the data flow.
- [`orchestrate/README.md`](./orchestrate/README.md) — the orchestrator, whose
  own machine carries the session between these moments.
