# languages/scm/lenses

The Scheme language's machine lenses — none yet. What this directory holds today
is the shared drawing library those lenses will seat their pictures in,
[`lib/drawings/`](./lib/README.md); the lenses themselves are the Track B
campaign's, written against the lens contract in
[`../../../contracts/lenses/`](../../../contracts/lenses/README.md) once the
Scheme embodiment module publishes the phases they read (the skim lens and the
cons drawings are two pictures of one reading — human ruling 2026-09-21; the
line is written out in
[`../../../lenses/README.md`](../../../lenses/README.md)). Components this
language's lenses share belong in a `components/` directory beside
[`lib/`](./lib/README.md), each with its core logic in plain TypeScript, tested
apart from its React view (human rulings 2026-09-23: a `lib/` holds no React,
and a shelf is **up-or-across**); the drawings module is in Phase 0 — READMEs
and their ux menus, no code yet — and where its React and its core sit is its
owners' to settle (ledger row 121).

## Navigation

- Parent: [`../README.md`](../README.md) — the Scheme language directory.
- [`lib/`](./lib/README.md) — the shelf under this directory.
- Track B's brief:
  `.planning-handoffs/language-agnostic-study-lenses/TRACK-B-LAUNCH.md`.
