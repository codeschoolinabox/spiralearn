<!-- cspell:ignore jej embodiments -->

# languages/js/levels

The JavaScript language's levels: passive, consultable slices of the language,
each a **projection** of the language's notional machine — "a filter on static
code for the orchestrator to gate" that defines a sub-language, not a different
language (human ruling 2026-09-21). Every level here satisfies the level
contract in [`../../../contracts/levels/`](../../../contracts/levels/README.md),
which owns the spine and the injection recipe.

- [`jej/`](./jej/README.md) — Just Enough JavaScript, the first level: a
  validator over the parse facts, the snippet types it admits, reference and
  notional-machine documentation (`notional-machine.md` and its `.svg`, moved as
  a strict copy), editor-support data, and semantic-model builders.
- [`scaffold/`](./scaffold/README.md) — the injected-only exemplar level: it
  exercises the injection path and is never on the built-in roster.

Both live under the language — "levels/ at all depths", the layout ruling of
2026-09-20/21 (their move here from the package's `language-levels/` is ledgered
under § The layout transport, commit 4, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`). jej's
notional machine is jej's ("the current js nm only applies to jej, so should be
under js/levels/jej/" — the human, 2026-09-21): a projection of the JavaScript
canon, which is itself unwritten until the unit the human numbers for it authors
it.

## Navigation

- Parent: [`../README.md`](../README.md) — the JavaScript language directory.
- Contract:
  [`../../../contracts/levels/README.md`](../../../contracts/levels/README.md).
- Siblings: [`../embodiments/js/`](../embodiments/js/README.md),
  [`../lenses/`](../lenses/README.md),
  [`../evaluators/`](../evaluators/README.md), [`../lib/`](../lib/README.md).
