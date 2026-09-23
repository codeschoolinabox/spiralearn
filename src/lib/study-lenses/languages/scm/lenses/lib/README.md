# languages/scm/lenses/lib

The shelf under the Scheme lenses: helpers for the Scheme lenses. Its one member
is [`drawings/`](./drawings/README.md) — eight pictures of one tree and the
shell every Scheme lens seats them in — in its own README's words, the shared
React that "keeps nine lenses from each painting their own picture". The name
`drawings/` under `languages/scm/lenses/lib/` is the human's choice between the
pre-flight's two proposals (ruling 2026-09-21; the move here is ledgered under §
The layout transport, commit 7, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`), and the
directory's own documents are the Track B sessions' (ledger row 120). Shared
components may hold React and state so long as each keeps its core logic in
plain TypeScript, tested apart from its React view, and their home is a
`components/` directory beside this shelf, not the shelf itself — a `lib/` holds
no React (human ruling 2026-09-23, which confirms the text-lens shelf's
React-free rule for every `lib/`); the drawings module is in Phase 0 here — nine
READMEs and their ux menus, no code yet — and its React lands in
`../components/`, its owners' move before their own 0.3 (ledger row 121). A
helper used by one lens may live in that lens's own `lib/` or here — the lowest
shelf is not required (human ruling 2026-09-23).

## Navigation

- Parent: [`../README.md`](../README.md) — the Scheme lenses.
- Language: [`../../README.md`](../../README.md).
