<!-- cspell:ignore scanme spellme socratize embodiments -->

# languages/js/lenses

The JavaScript language's **machine lenses**: each reads a structure the
language defines — the token stream, the syntax tree, the scopes — and takes the
JavaScript embodiment. A broken program closes every one of them with the
barring edge; the text lenses that survive it live in
[`../../../lenses/`](../../../lenses/README.md), and the line between the two
kinds is written out there (human ruling 2026-09-21). The contract every lens
here satisfies is
[`../../../contracts/lenses/`](../../../contracts/lenses/README.md).

- [`scanme/`](./scanme/README.md) — walks the learner through what the scanner
  did, input element by input element, in place, forward and back (the `tokens`
  phase).
- [`spellme/`](./spellme/README.md) — asks the learner to claim each input
  element before the machine confirms it; opens only after a learner mispredicts
  where scanme showed (the `tokens` phase; human ruling 2026-09-05 on the
  trigger).
- [`quiz/`](./quiz/README.md) — what kind of element is this, graded against a
  key (the `source` phase, the closed register).
- [`socratize/`](./socratize/README.md) — why is the code written the way it is,
  with no key at all: a human judges (the `source` phase, the open register).
- [`debug-props/`](./debug-props/README.md) — a debugging view over the
  embodiment's properties.

These five sat under the package's `lenses/` until the layout transport's fifth
commit (2026-09-22); the roster paragraph that introduces them still lives in
the lens contract's README, where U3's Phase 0 rewrites it.

## Navigation

- Parent: [`../README.md`](../README.md) — the JavaScript language directory.
- Contract:
  [`../../../contracts/lenses/README.md`](../../../contracts/lenses/README.md).
- Siblings: [`../embodiments/js/`](../embodiments/js/README.md),
  [`../evaluators/`](../evaluators/README.md),
  [`../levels/`](../levels/README.md), [`../lib/`](../lib/README.md).
