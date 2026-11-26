# The session machine

The package's machine twin — the operational model a host, a lens author or a
contributor predicts against when a study session is open. One opening of the
public door is one **session**, and a session is one state machine: this
document gives its states, its transitions and the predictions they allow, and
nothing else. What each member is, is the [README](./README.md)'s; what shape
the data takes on its way through is [DOCS.md](./DOCS.md)'s. What stays closed
here is every machine inside a member — an embodiment module's own lifecycle, an
evaluator's run, a lens's interior — each of which has a twin of its own where
its module owes one.

## The machine at a glance

A session holds one **active embodiment** and one **mounted lens**, and rests in
one state, _studying_, for almost all of its life. Everything that happens to it
is one of two things. A **load** — the orchestrator's own doing — builds an
embodiment from a snippet the orchestrator holds and mounts the lens afresh. A
**raise** — a lens's doing — hands the orchestrator a finished embodiment, which
it adopts without touching the lens. Around that pair nest four smaller
machines, each with a state of its own: the lens, the chosen level, the
translations root, and history.

Failure is data in this machine, never a state: a build that stops at a stage
still returns an embodiment, and the session studies it.

## States and transitions

```mermaid
stateDiagram-v2
    [*] --> opening: the host calls the door's mount function
    opening --> loading: props read once, checked against what is supported
    loading --> studying: embodiment built, level judged, lens mounted
    studying --> studying: a lens raises — adopted, the lens left mounted
    studying --> studying: the lens is changed — the old one unmounted, the new one mounted
    studying --> studying: the UI HL is changed — the lens remounted, nothing rebuilt
    studying --> studying: a level is chosen or dropped — judged, nothing rebuilt
    studying --> loading: an hl or pl selector change, a history step, a selected snippet
    studying --> [*]: the host calls unmount
    loading --> [*]: the host calls unmount
```

- **Opening.** The door reads its props once and checks each starting choice
  against what is supported; one that is not is replaced by the nearest that is
  — the language's editor, English — and the replacement is reported in the
  lifecycle display. The session never refuses to open.
- **Loading.** One path, whatever asked for it. The pack for the snippet's `pl`
  and `hl` is fetched, the embodiment module builds, what was settled from the
  previous program is reset, the level held is judged over the new embodiment,
  and the lens is mounted afresh — the old one unmounted first. A load that
  replaces a program stores the one it replaces in history, as it then stands;
  whether a step through history does so too is the orchestrator's to state.
- **Studying.** The resting state. The lens is mounted over the active
  embodiment and the session waits on the learner. Five things can happen, and
  only the last leaves the state:
  - a **raise** — the active embodiment is replaced by the raised one, the
    selector lists re-filter, the lifecycle display is redrawn from the new
    embodiment and the level held is judged again; the lens that raised is not
    remounted;
  - a **change of lens** — the mounted lens is unmounted and the chosen one
    mounted over the same embodiment; nothing is rebuilt;
  - a **change of the UI HL** — the selectors, guides and frame are redrawn in
    it and the lens is remounted with it; nothing is rebuilt, and the code and
    everything shown about it stay in the code HL;
  - a **change of the chosen level** — the verdict of the level left is dropped,
    the level taken is judged over the active embodiment; nothing is rebuilt and
    the lens is not remounted;
  - a **load** — an `hl` or `pl` change in the selector row, a step in history,
    a snippet selected from a list.

## The machines nested in it

**The lens** is either mounted or not, and at most one is. It is mounted with
the UI HL, the active embodiment, its resolved configuration and the `raise`
callback, and receives nothing afterwards: whatever it needs to know later, it
learns by being mounted again. The orchestrator remounts it on a load and on a
change of the lens or of the UI HL, and on nothing else — never on a raise, and
never on a change of level.

**The chosen level** is _none_, or one level of the active program's PL with a
verdict beside it. The verdict is _conforms_ or _outside_, with its report — or,
while the program cannot be read, the level's answer that it cannot judge, which
blocks nothing (the level contract's to settle). On _outside_ the session is
_warned_ by default, or _blocked_ where its configuration says so; a block lasts
until the code conforms, the level is changed or dropped, or the learner changes
the posture. What becomes of the chosen level when the active program's PL
changes is the orchestrator's to state. With no level held, nothing is judged. A
verdict lives exactly as long as both its level and its embodiment do: a raise
or a load replaces it, and a change of level discards it.

```mermaid
stateDiagram-v2
    [*] --> none
    none --> judged: a level is chosen
    judged --> judged: a new active embodiment — judged again
    judged --> judged: another level is chosen — the old verdict dropped
    judged --> none: the level is dropped
    state judged {
        [*] --> conforms
        [*] --> outside
        [*] --> cannot_judge
        outside --> warned: by default
        outside --> blocked: by configuration
        warned --> blocked: the posture is changed
        blocked --> warned: the posture is changed
    }
```

**The translations root** is _reachable_ or _unreachable_. While it is
reachable, indexes fill the selector row and a pack is fetched before each
build. When it cannot be reached the session falls back to English and says so
in the lifecycle display; it goes on studying.

**History** is an ordered list of snapshots — the snippet, the module id, the
lens, the UI HL, the chosen level — and a position in it. A load that replaces a
program appends the one it replaces; a step moves the position and loads the
snapshot there. Whether a step also appends the program it leaves, and what a
later load does to the snapshots past the position, are the orchestrator's to
state. A raise appends nothing by itself: what a learner raised last is stored
when a load is about to replace it.

## What the machine never does

- It never sends anything into a mounted lens. A lens is told things once, at
  mount.
- It never declines a raise, and never answers one: there is no echo.
- It never holds two lenses, or two active embodiments.
- It never rebuilds an embodiment because the UI HL, the level or the lens
  changed.
- It never keeps a verdict for a level the learner does not hold.
- It never stores an embodiment in history — a snapshot is inputs, and the
  embodiment is rebuilt from them exactly.
- It never reads a prop twice, and never throws at its host.
- It never enters an error state: a failed stage, an unsupported choice and an
  unreachable root are each reported in the lifecycle display, in _studying_.

## Predictions worth making

- **A learner types in the editor.** The editor raises; the lifecycle display
  and the level's verdict change under the new program, the lens list
  re-filters, and the editor itself is not remounted — the cursor stays where it
  was.
- **A learner switches the PL to one the source is not valid in.** The session
  loads the same source as a new snippet; the build stops at a stage; the
  session studies that embodiment, with the cause shown and the later phases
  barred. One step back in history returns the program as it stood.
- **A learner switches the code HL to one whose translation collides with a name
  they chose.** As for the PL: the new program is adopted with its stage cause,
  and history holds the one it replaced.
- **A learner switches the UI HL.** The selectors and the frame change language;
  the code, the phase labels and the level's report do not. The lens is
  remounted and must rebuild whatever view state it kept.
- **A learner chooses a level.** A verdict appears; no phase changes, no
  evaluator comes or goes, and the lens does not flicker. Choosing another level
  replaces the verdict; no memory of the first remains.
- **A lens raises a program in another PL.** The `pl` selector moves to it, the
  lens list re-filters, and the lens that raised stays mounted — even if it
  would no longer be offered.
- **A host changes a prop after mount.** Nothing happens. A host that wants a
  fresh start unmounts and mounts again.
- **A host opens the door on a lens that does not support the snippet's PL.**
  The session opens on that language's editor and says which choice it replaced.
- **The translations root goes away mid-session.** The session studies on in
  English and says so; nothing a learner has open is lost.

## Navigation

- [README.md](./README.md) — the model: what a snippet, an embodiment, a lens, a
  level and the orchestrator are.
- [DOCS.md](./DOCS.md) — the architectural sketch: the phases a load runs
  through and the data flow.
- [`orchestrate/README.md`](./orchestrate/README.md) — the module that carries
  this machine.
