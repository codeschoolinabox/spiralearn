# languages/scm/lenses

The Scheme language's machine lenses. Two are here so far:
[`slot-fill/`](./slot-fill/README.md) — the slot-fill exercise: its pure core,
and its lens with a text board, mounted by a demo page rather than an
orchestrator's roster — and [`see-the-tree/`](./see-the-tree/README.md), the
program as its tree beside its text, the first lens seated in the shared
drawings, built — its pure core, and its lens mounted by a demo page as
slot-fill's is. The rest of what this directory holds today is the shared
drawing library those lenses will seat their pictures in,
[`components/drawings/`](./components/drawings/README.md). The lenses are
written against the lens contract's generic form in
[`../../../contracts/lenses/`](../../../contracts/lenses/README.md), over the
Scheme embodiment module, [`../embodiments/scm/`](../embodiments/scm/README.md),
whose facts they open through its guard (the skim lens and the cons drawings are
two pictures of one reading; the line is written out in
[`../../../lenses/README.md`](../../../lenses/README.md)). Components this
language's lenses share belong in a `components/` directory beside
[`lib/`](./lib/README.md), each with its core logic in plain TypeScript, tested
apart from its React view (a `lib/` holds no React, and a shelf is
**up-or-across**); the drawings module holds its contract, and its shell and
`tree`, built. A bench beside the lenses, [`sandbox/`](./sandbox/README.md),
mounts slot-fill, see-the-tree, each part of the drawings, and the whole
exercise driven by a stand-in lens, over a typed or corpus program.

## Navigation

- Parent: [`../README.md`](../README.md) — the Scheme language directory.
- [`slot-fill/`](./slot-fill/README.md) — the slot-fill exercise: its core and
  its lens.
- [`see-the-tree/`](./see-the-tree/README.md) — the tree beside its text, each
  lighting the other.
- [`lib/`](./lib/README.md) — the shelf under this directory.
- [`sandbox/`](./sandbox/README.md) — the bench that mounts the lenses and the
  drawings for looking.
