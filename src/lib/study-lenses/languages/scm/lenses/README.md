# languages/scm/lenses

The Scheme language's machine lenses. One lens core is here so far,
[`slot-fill/`](./slot-fill/README.md) — the slot-fill exercise's pure core, with
no component and no registration yet. The rest of what this directory holds
today is the shared drawing library those lenses will seat their pictures in,
[`lib/drawings/`](./lib/README.md). The lenses themselves are written against
the lens contract in
[`../../../contracts/lenses/`](../../../contracts/lenses/README.md) once the
Scheme embodiment module publishes the phases they read (the skim lens and the
cons drawings are two pictures of one reading; the line is written out in
[`../../../lenses/README.md`](../../../lenses/README.md)). Components this
language's lenses share belong in a `components/` directory beside
[`lib/`](./lib/README.md), each with its core logic in plain TypeScript, tested
apart from its React view (a `lib/` holds no React, and a shelf is
**up-or-across**); the drawings module is in Phase 0 — READMEs and their ux
menus, no code yet — and where its React and its core sit is its owners' to
settle.

## Navigation

- Parent: [`../README.md`](../README.md) — the Scheme language directory.
- [`slot-fill/`](./slot-fill/README.md) — the slot-fill exercise's core.
- [`lib/`](./lib/README.md) — the shelf under this directory.
