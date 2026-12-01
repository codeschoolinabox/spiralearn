# The study-lenses rebuild — the modify-in-place ledger

`src/lib/study-lenses/` is rebuilt in place, one directory at a time, to the
model its package `README.md` states. This file says where each directory
stands. It is the rebuild's only record of what is dark.

**The rule** — the human's. Each row is **not started**, **underway** or
**refactored**; a row the rebuild does not refactor says so instead (**no
claim**, **parked**, **the human's**), and a merge reads it as not refactored.
What a row marks refactored is green — every check that covers it passes, its
browser tests among them — and is the only thing a merge reads; a directory in
any other state may be red, and its reds are ignored at a merge: every row not
marked refactored that holds code, but a row whose note ends `in the gate`, is
left out of type-checking, linting and the unit project, one block per row, in
the same lines and order in `tsconfig.json`, `eslint.config.mjs` and
`vitest.workspace.ts`. `tsc` still checks an excluded file that a checked file
imports. Formatting, markdown lint, the site's build and the browser project
read no such list. A session that marks a row refactored removes that row's
block from all three files in the same commit. Code that has not caught up stays
where it is, disconnected: it is never deleted to make a merge pass, and never
rebuilt by copying into a fresh folder.

**Editing it.** One row per directory; rows are never re-ordered. A session
edits its own rows only, and adds a row where it makes a directory. A session
that corrects something an open line names removes that line in the same commit.
Paths are under `src/lib/study-lenses/` unless they start elsewhere.

## The directories

| Directory                                                                          | State       | Note                                                                                                                                               |
| ---------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| the package root — `README.md`, `DOCS.md`, `PEDAGOGY.md`, `machine-twin.md`, `ux/` | underway    | the package model and its twins                                                                                                                    |
| `contracts/`                                                                       | underway    | holds the ten kinds, each a directory; in the gate                                                                                                 |
| `lib/`                                                                             | not started | holds `local-llm/`, `utils/`; `embodiment-brand/` has its own row; in the gate                                                                     |
| `components/`                                                                      | no claim    | the shelf as a whole carries no claim; each member has its own row                                                                                 |
| `components/`, the adapter from a React component to a mount function              | underway    | `components/create-react-mount/`; in the gate                                                                                                      |
| `hl/`                                                                              | not started | not made                                                                                                                                           |
| `pl/` — its own file (`README.md`)                                                 | underway    | each language adds its own rows when its directory is made                                                                                         |
| `lenses/` — its own files (`README.md`, `agent-lenses.concept.md`)                 | not started |                                                                                                                                                    |
| `lenses/lib/`                                                                      | not started |                                                                                                                                                    |
| `lenses/parsons/`                                                                  | not started |                                                                                                                                                    |
| `lenses/writeme/`                                                                  | not started |                                                                                                                                                    |
| `orchestrate/` — its own files                                                     | not started |                                                                                                                                                    |
| `orchestrate/editor/`                                                              | not started | becomes `lenses/editor/`                                                                                                                           |
| `orchestrate/event-bus/`                                                           | not started |                                                                                                                                                    |
| `orchestrate/generator/`                                                           | not started | open line 12                                                                                                                                       |
| `orchestrate/guide/`                                                               | not started |                                                                                                                                                    |
| `orchestrate/level-ui/`                                                            | not started |                                                                                                                                                    |
| `orchestrate/lib/`                                                                 | not started |                                                                                                                                                    |
| `orchestrate/phases-panel/`                                                        | not started |                                                                                                                                                    |
| `orchestrate/rail/`                                                                | not started |                                                                                                                                                    |
| `orchestrate/tests/`                                                               | not started |                                                                                                                                                    |
| `orchestrate/ux/`                                                                  | not started | the wireframes, moved here unchanged; open line 8                                                                                                  |
| `languages/js/`                                                                    | not started | moves to `pl/javascript/` and `notations/js/`, at its migration                                                                                    |
| `languages/scm/`                                                                   | not started | moves to `pl/scheme/` and `notations/scm/`, at its migration                                                                                       |
| `languages/py/`                                                                    | not started | a README only                                                                                                                                      |
| `languages/README.md`                                                              | the human's | left as it is until `languages/` is empty; `pl/README.md` is written new                                                                           |
| `evaluators-deprecated/`                                                           | parked      | out of scope; it imports JavaScript and is parked with it                                                                                          |
| `src/pages/engine-script-axis-gate.tsx`                                            | not started | imports JavaScript's engine                                                                                                                        |
| `src/pages/see-the-tree-preview.tsx`                                               | not started | imports Scheme's lens and embodiment module                                                                                                        |
| `src/pages/slot-fill-preview.tsx`                                                  | not started | imports Scheme's lens and embodiment module                                                                                                        |
| `src/theme/MDXComponents.js` and `spiralearn/sandbox/*/index.mdx`                  | not started | the site's wiring to the orchestrator; linted, though no type-check, unit test or lint rule follows its imports; the build reads them; in the gate |
| `lib/embodiment-brand/`                                                            | underway    | the function that freezes and brands an embodiment, and its guard; in the gate                                                                     |
| `pl/minimal/`                                                                      | underway    | the contracts' test-only language: its program type, its evaluator and the machine it emits; in the gate                                           |
| `lenses/minimal/`                                                                  | underway    | the contracts' test-only lens; in the gate                                                                                                         |
| `lib/showing/`                                                                     | underway    | resolving a message, projecting a span, reading the text map the other way, wrapping a run's events; in the gate                                   |
| `notations/` — its own file (`README.md`)                                          | underway    | each embodiment module adds its own row when its directory is made                                                                                 |
| `notations/minimal/`                                                               | underway    | the test-only language's default embodiment module, with its level; in the gate                                                                    |
| `notations/bare/`                                                                  | underway    | the test-only language's second embodiment module; in the gate                                                                                     |

## Open lines

What a later migration re-homes or corrects. Each names the session that closes
it by the directory it sits in: the session that refactors that directory.

1. **Mentions of a machine twin by its old file name.** Ten documents of a
   module's internals were renamed `machine-twin.md`; the mentions of them in
   files that still hold task references were left. The lister is
   `git grep -n 'notional-machine' -- src ':!src/lib/embody--deprecated' ':!src/lib/study-lenses--deprecated-architecture'`;
   a hit that names a kept file — an evaluator's `notional-machine.md`, or the
   one under `languages/js/levels/jej/` — is not one of them. Most need a link
   re-pointed, at their directory's migration. Three need a paragraph rewritten:
   `languages/js/README.md` (the paragraph that counts the documents by name),
   `languages/scm/README.md` (the paragraph on notional machines under that
   directory) and `languages/README.md` (the same, the human's). Never touched,
   being history: the mentions in `languages/js/lib/questioning/LOSS-LEDGER.md`
   and `languages/scm/lib/lib/lexing/LOSS-LEDGER.md`. The classification made at
   the rename is `~/.claude/plans/study-lenses-rename-backlog.md`.
2. **Handoffs that name the old paths.**
   `git grep -l 'notional-machine' -- .planning-handoffs ':!.planning-handoffs/study-lenses-refactor'`
   lists them. Prior record: corrected only where a thread is resumed.
3. **The ten renamed twins still call themselves notional machines** in their
   openings — `git grep -n -i 'notional machine' -- '*machine-twin.md'`. Each is
   reworded at its directory's migration.
4. **Scheme's two evaluators record `twin-doc: machine` and hold no
   `machine-twin.md`** — their documents are NM documents. Settled at Scheme's
   migration, at its twin ask.
5. **`languages/js/levels/jej/notional-machine.md`** is a level's model of how
   its language runs: neither a machine twin nor an NM's own document, and the
   package README places no document for a level. Left unedited until
   JavaScript's migration.
6. **Two READMEs cite a rule that is gone** — an "inheritance clause" in the
   `phase-0` skill's `twins.md`:
   `git grep -n 'inheritance clause' -- src/lib/study-lenses`. Each is corrected
   when its directory is migrated or emptied.
7. **JavaScript's five phases** — the section `### The five phases`, with its
   diagram and its table — left the package README, being one language's
   lifecycle. JavaScript's migration re-homes it under `notations/js/`, the
   module that declares those phases, from
   `git show 960eb7c5:src/lib/study-lenses/README.md`.
8. **Links the wireframes' move left dead.** Inside
   `orchestrate/ux/wireframes.md`: nine relative links — to `./personas.md`,
   `./user-journeys.md` and `../orchestrate/README.md`. Pointing at its old
   path: `orchestrate/README.md` (two links, and the sentence listing the three
   documents of `../ux/`), `orchestrate/rail/README.md` (one link), and
   `spiralearn/data-shapes-processes-relationships/computational-thinking--to-merge/from-a-job-application/study-lenses.md`
   (one address on the hosting site). All are corrected when the orchestrator's
   Phase 0 re-draws the wireframes.
9. **Links to two headings the package README no longer has** —
   `#the-five-phases` and `#the-lifecycle-is-the-interaction-model`, from
   `.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`. Prior
   record; left.
10. **Documents that speak the package glossary as it stood.** The package
    README no longer defines _study_, _fence_, _fit_ and _fit marks_, _study
    utility_, _text lens_, _machine lens_, _canon_, _projection_, _none-state_,
    _settle_, _excursion_, _edit intake_ or _enforcement mask_, and it defines
    _snippet_, _language_, _lifecycle_, _lens_, _evaluator_, _language level_
    and _notional machine_ anew. A directory not yet refactored still uses the
    old words, and a few quote the old entries (`orchestrate/README.md` quotes
    _snippet_). Each directory's migration brings its own documents to the new
    glossary, or defines locally what is its own.
11. **Documents of un-migrated directories** — `orchestrate/ux/wireframes.md`
    above all, and `orchestrate/README.md` — cite the package's journeys by
    number. Journeys 1 to 9 keep their numbers; what each says has changed, so a
    citation is re-read at its directory's migration.
12. **Asking a model for a program.** The package README has it as a lens that
    raises what the learner accepts; `orchestrate/generator/` is where it lives
    until the orchestrator or that lens is refactored.
13. **The orchestrator's machine twin is unwritten.** The package's
    `machine-twin.md` models only what a host and a lens can observe — the
    door's and a lens's mounting lifecycle. The session's own machine — the
    selector row's narrowing, fetching and the unreachable root, the chosen
    level's judgement and a block, history and its steps — is for
    `orchestrate/machine-twin.md`, where the orchestrator's Phase 0 owes one. A
    first account of it, with the questions it left to the orchestrator, is
    `git show af3b6d49:src/lib/study-lenses/machine-twin.md`: § States and
    transitions for the session's states and the selector row, § The machines
    nested in it for the chosen level, the translations root and history.
14. **A learner layer of lens configuration, which the package model does not
    have.** The package README's cascade is a lens's defaults, then the host's
    layers; a setting a learner changes inside a lens is that lens's own.
    `orchestrate/types.ts` still describes a learner's layer, last in the
    cascade —
    `git grep -l -i -E "learner.s own changes|final layer" -- src/lib/study-lenses ':!*deprecated*'`
    — and `orchestrate/lib/composing/` resolves one. Each is brought to the
    model when the orchestrator is refactored, and none is ported across.
15. **What the evaluator kind held of JavaScript.** The evaluation spec — its
    `facts`, `execution`, `seconds` and `iterations`, its placement rule and its
    function-body and module semantics — the execution axis, the error-phase
    vocabulary, the posed source and its positions, the machinery-defect kinds,
    enrichment's accessors and the engine's vocabulary correspondence left the
    contract, being one language's. JavaScript's migration re-homes each under
    `pl/javascript/`, from
    `git show 280e5653:src/lib/study-lenses/contracts/evaluators/` — its
    `README.md`, `DOCS.md`, `machine-twin.md` and `types.ts`.
16. **What the level kind held of JavaScript.** `validate` over the parse facts,
    with `ParseFacts`, `UnresolvedReference`, `Violation` and `SourceRange`; the
    snippet types a level admits; a level's reference and machine documentation,
    its editor-support data and its model builders left the contract, being one
    language's. JavaScript's migration re-homes each under `notations/js/` or
    `pl/javascript/`, as R137 and R138 place it — a level and the facts it reads
    with the notation, the snippet types with the language — from
    `git show 280e5653:src/lib/study-lenses/contracts/levels/` — its
    `README.md`, `DOCS.md` and `types.ts`.
17. **What the lens kind held of today's lenses.** The form over the JavaScript
    embodiment, with `recommend` and its `Recommendation`; the phase a lens
    declares, and panel exclusion; the prose on the particular lenses and their
    families; the whole-program exception to a gate's budget, which the quiz
    lens takes — left the contract. Each lens's migration brings its own
    documents to the contract, from
    `git show 280e5653:src/lib/study-lenses/contracts/lenses/` — its
    `README.md`, `DOCS.md` and `types.ts`.
18. **What the embodiment kind held of JavaScript, and of the orchestrator.**
    The goal axis — `Goal`, a module's `goals`, goal resolution and the resolved
    snippet — is JavaScript's, re-homed at its migration under `notations/js/`
    or `pl/javascript/`, as the two-axis layout places each. Which module builds
    where several could, what a fence may name, a session's choice among modules
    and the intake's development-mode reports were the orchestrator's, stated
    there for it, and so were the language table, the editor's grammar, the
    count lines and the `has-machine-vocabulary` test the conformance suite
    applied to a module's copy — the embodiment kind now names that check among
    what its suite cannot make; the orchestrator's Phase 0 states its own. Both
    from
    `git show 280e5653:src/lib/study-lenses/contracts/embodiments/README.md` and
    the `DOCS.md` beside it.
19. **`lenses/README.md` speaks the lens kind as it stood** — a text lens and a
    machine lens, a lens placed by what it reads — and does not list
    `lenses/minimal/`. It is brought to the lens contract when the row of
    `lenses/`'s own files is refactored.
20. **A host-injected level, and the none-state key, which the level kind no
    longer has.** The package README has a host add no level and no level held
    as an absence. `orchestrate/index.tsx` and its README still take a
    `languageLevels` prop, append-only with `''` reserved, and
    `spiralearn/sandbox/orchestrate/index.mdx` passes one —
    `git grep -l languageLevels -- src spiralearn`. Each is brought to the model
    when the orchestrator is refactored, and none is ported across.
