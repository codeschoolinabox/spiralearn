# Track A — make study-lenses language-agnostic: orchestrator launch brief

**Written for:** a fresh Fable 5.1 (`claude-fable-5-1`) session rooted in this
repo (`0-curricula`), running as the campaign's **orchestrator**: it holds the
spine (`types.ts`, the DOCS data-flow sketches, the DAG, the ledger) and
hand-launches workers for the units.

**Status of this document:** the launch brief for a campaign with **zero commits
and zero edits** as of 2026-09-16. It supersedes `RESUME.md` beside it
(tombstoned); every still-binding finding from that file is carried here. It is
a **handoff** under `.planning-handoffs/` — transitional scaffolding, input to
the orchestrator's own plan, never a durable source of truth. Nothing here
substitutes for the governance chain — read
[§ Governance first](#governance-first) before anything else. Every repo-state
claim in this brief is **relayed** from the authoring session — tagged
`[relayed: authoring session 2026-09-16]` — and **must be re-measured before you
rely on it**; HEAD moved five times during authoring (`45e01e45 → 56433e05`).

> ⚠ **Read with the ledger.** Rulings recorded after launch falsified sentences
> in this brief; each is struck through where it stands (a sentence inside a
> code block gets a callout under its fence), and where this brief and
> [`ledgers/embody.md`](./ledgers/embody.md) differ, the ledger governs — the
> rule is stated in
> [its opening section](./ledgers/embody.md#what-this-ledger-is), not here. They
> stand in [§ Pre-flight](#pre-flight),
> [§ Decisions already made](#decisions-already-made), [§ Phase 0](#phase-0),
> [§ Refactor shape](#refactor-shape) and [§ Your record](#your-record); the
> ledger's row 12 names each. The struck apparatus covers the sentences that
> bind in Phase 0; everything wave-bound — [§ Waves](#waves), the wave table
> under [§ Refactor shape](#refactor-shape), and the launch prompt's fan-out
> clause — is governed by the wave-1 pause ruling in
> [`ledgers/embody.md` § Rulings](./ledgers/embody.md#rulings-recorded-here-until-their-end-state-home-exists)
> and carries no strike: the struck walk guards nothing wave-bound.

**Resumption, from the repository alone (2026-09-17, after unit 1):** the
campaign's commits, oldest first, with the step each landed — `b8458e10`
(pre-flight a1, this brief), `c9bb5bf0` (a4, the grammar dependency), `6a981589`
(a7, the transport), `e7b2ae27` · `9b506367` · `3f1daffe` · `71a8866e` (the
ledger's revisions; a2 and a3 are recorded in their bodies, a5 proven by the
review spawns those bodies name), `65f00109` (a peer's commit that swept unit
1's staged 0.1 along — only its two README files are the campaign's, ledger row
60), then unit 1's shell commit — subject
`docs: establish embody shell domain model and architectural sketch`, found by
`git log --format=%h --grep='^docs: establish embody shell domain model' -- src/lib/study-lenses`
— and its ledger follow-up `28af8555`; the layout transport's commits of
2026-09-21 follow, each announced in the ledger. Discovery:
`git log --format=%h -- .planning-handoffs/language-agnostic-study-lenses` lists
every scaffolding commit; the two source commits are `c9bb5bf0` and `6a981589`.
The state of record is the ledger's row-states line
([`ledgers/embody.md` § Verification](./ledgers/embody.md#verification)); the
next step after unit 1's gate is unit 2, `embody/js/`, under
[§ Phase 0](#phase-0)'s order, in a fresh session on the strongest tier. The
fifth AR-5 round's back-fill obligation is discharged by unit 1's commit (rows 1
2 3 4 5 10 11 16 18 19 21 carry `AR-5 #5 @ 0164f743`); row 12 waits for the
sixth round.

## The launch prompt

The human pastes this as the new session's first message:

```text
You are the orchestrator for the "Track A — language-agnostic study-lenses" campaign in this
repo (0-curricula). ceremony: full this campaign, my call. Fan-out is hand-launched (the Agent
tool with subagent_type: tdd-worker); the Workflow tool is not used in this campaign, my call.

Read, in this order, before any action:
1. CLAUDE.md (the router) → the governance file it selects for your model id, end to end →
   DEV.md sections as that file directs.
2. .claude/skills/fanout/SKILL.md and .claude/skills/handoff/SKILL.md.
3. .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md — the full brief.
   Every section binds. Its repo-state claims are relayed from 2026-09-16 and must be
   re-measured before you rely on any of them.

Then:
- Enter plan mode. Produce the campaign plan file (~/.claude/plans/) from the brief — the brief
  is input, not a plan — as an execution checklist listing every workflow step (Phase 0 steps,
  AR trigger points AR-1..AR-5, sandbox checkpoints, commit steps, quality checks), with a
  Plan-agent design pass and at least one Mermaid data-flow diagram; run the pre-flight's
  read-only gathers during exploration. Exit plan mode on my approval.
- Run the pre-flight (the brief's "Pre-flight" section). It gathers first, then judges; when a
  halt fires, report everything gathered and stop. Commit nothing but this campaign's own
  directory to obtain a clean tree; never stash or discard.
- Open Phase 0 for the six units in the brief's "Phase 0" section, one unit at a time, in the
  order listed, in DEV.md's artifact order. Put each unit's twin ask to me at its step 0.2,
  after its own 0.1 README exists; the ask does not block.
- Stop at every gate in the brief's "When you stop" section. Phase 1 does not start until I
  lock the DAG.

Standing rulings you must not reinterpret: one reviewer instance per gate, invoked by
registered name with no model parameter; src/lib/study-lenses/lib/scheming/ is isolated and
untouched; the stale `configs` seam in src/plugins/study-lenses is untouched; push is mine;
history is never rewritten; every commit is announced with its full SHA and carries a
settings line; every repo-state claim in your reports carries [measured:], [read:] or
[relayed:].

Your first message back to me: what plan mode needs from me, if anything; otherwise the plan.
```

---

## Governance first

1. Read the repo-root `CLAUDE.md` router, match your model id against its list,
   read the governance file it selects **end to end** (`fable` →
   `AGENTS.principal.md`), then `DEV.md` sections as that file directs.
   Router-text reach into a spawned context has been measured both present and
   absent; the explicit read is the contract.
2. Read `.claude/skills/fanout/SKILL.md` and `.claude/skills/handoff/SKILL.md`
   in full.
3. **Plan before implementing.**
   [AGENTS.principal.md § Non-Negotiable Invariants](../../AGENTS.principal.md#non-negotiable-invariants):
   _"enter plan mode for anything beyond a trivial fix"_ and _"Always run a
   Plan-agent design pass in plan mode"_; the human's only waiver is the literal
   phrase _"skip plan mode"_. Your plan is an execution checklist, not a
   reference — _"every plan document explicitly lists every required workflow
   step: Phase 0 DDD steps, AR trigger points (AR-1 through AR-5), sandbox
   checkpoints, commit steps, and quality checks"_ — with at least one Mermaid
   data-flow diagram, and it lives at `~/.claude/plans/` (a plan file is never a
   ruling's home). Do the pre-flight's read-only gathers (g2–g4) during
   plan-mode exploration so the plan the human approves rests on measured facts,
   not this brief's relayed ones. This brief is your input.
4. Cite governance by heading with a link fragment
   ([DEV.md § Section citations](../../DEV.md#section-citations)): _"A `§`
   citation is a link with a `#fragment`"_; bare `§` and numeric shorthand are
   _"defects, not styles"_. Never by line number — _"during one campaign
   `DEV.md`'s numbering drifted +21 and `AGENTS.md`'s +9 in a single day."_ A
   summarising fetch is not a read. (`npm run check:governance` verifies
   fragments only in root `*.md`, `.claude/**/*.md` and `scripts/**/*.md` — not
   `src/**`, not this directory `[relayed: authoring session 2026-09-16]`; your
   `src/**` docs are checked by nothing but you.)
5. Tag every repo-state claim per
   [DEV.md § Sourced claims](../../DEV.md#sourced-claims):
   `[measured: <command>]` is a command **you** ran this session;
   `[read: <file> § <heading> — "<words>"]`; `[relayed: <who>]` for anything
   else. This brief's claims are relayed until you re-measure them. Run
   `node scripts/repo-facts.mjs --refresh` (without `--refresh` the markdownlint
   count is a 24h cache read; the script writes `.claude/cache/repo-facts.json`,
   which is gitignored) and paste its OUTPUT verbatim into your record and every
   worker brief.
6. Rulings are cited in the greppable form `(human ruling YYYY-MM-DD)` per
   [DEV.md § Ruling provenance](../../DEV.md#ruling-provenance): _"A ruling is
   cited or it does not exist."_ A brief is a legitimate home for a ruling whose
   end-state home does not exist yet; when the increment that creates the home
   lands, the ruling moves there, and **the campaign's closing commit body
   enumerates what went where.** _"Record on confirmation, not eventually."_
7. **Node.** Agent shells resolve `node` v20.11.0 although
   `~/.nvm/alias/default` is `22.11` and `~/.nvm/versions/node/v22.11.0` exists
   `[relayed: authoring session 2026-09-16]`. Prefix every node-bearing command
   — yours and every worker's — with
   `PATH="$HOME/.nvm/versions/node/v22.11.0/bin:$PATH"`. Halt only if that
   directory is absent.

## The mission

`src/lib/study-lenses/` was built language-specific — JavaScript at the contract
level _and in the lifecycle it portrays_
(`source · tokens · ast · environment · evaluation` are ECMAScript's phases).
**Refactor it to be language-agnostic**: `embody/` becomes a folder of
per-language embodiments (`embody/js/` first), each owning its own lifecycle;
lenses, language levels, evaluators and editor features opt in per snippet; the
learner can pick the language; the editor grammar follows it. JavaScript must
behave identically throughout, every commit green by the shared-tree gate
([§ Waves](#waves)). Generality is proven with a second, trivial embodiment
([§ Refactor shape](#refactor-shape), wave 3), not asserted.

**What this is not:** the Scheme language itself (reader, evaluators, levels,
Scheme lenses) — that is Track B, a separate brief.
`src/lib/study-lenses/lib/scheming/` already exists and is being built by
another session (still committing at authoring time): **it is an isolated
module; do not touch, move, or import it. It affects nothing you move.**

**The package becomes generic; JavaScript's own machinery stays JavaScript's**
(human ruling 2026-09-16). The package started JS-specific and is migrating away
from that. `src/lib/study-lenses/lib/engine/` (the JS execution engine) and the
acorn/eslint-scope leaves (`lib/scanning`, `lib/classifying`, `lib/scoping`,
`lib/distilling`, `lib/loop-guard`, `lib/questioning`) are JS's side of the
migration. Nothing here claims they become generic, and Phase 0 needs no
specifics about the JS engine.

## The unifying principle

The human's (human ruling 2026-09-16). Design against it; do not re-derive it.

> ⚠ The design sentences of this section were written before unit 1's rulings
> and are superseded by the shell README
> (`src/lib/study-lenses/embody/README.md` from `5a7a981b`;
> `contracts/embodiments/README.md` after the layout transport) as the
> present-tense home — the uniform signature, "the fence's choice, else roster
> order", and "an embodiment is passive data: `language`, its phase specs,
> per-phase accessibility" all read differently there; the ledger's § Rulings
> holds the dated rulings (AR-5 #6, concern 3).

Everything centers on the snippet's **code and language**. The orchestrator
manages the study experience; every module — embodiments, lenses, language
levels, evaluators, editor features — owns its own **applicability** and opts in
for the current live snippet.

- **Uniform signature:** `applicability(snippet, embodiment?) → boolean`. Cheap,
  synchronous, never builds or parses. Anything needing a parse is the
  embodiment's own derive step, reporting failure-as-data.
- **The snippet keeps its name and its `source` field.** The package glossary
  defines _snippet_ as "the raw program passed in for study … together with its
  snippet type"
  ([README § Glossary](../../src/lib/study-lenses/README.md#glossary--the-ubiquitous-language));
  today `Snippet = { source, type }` `[relayed: authoring session 2026-09-16]`.
  Design intent for Phase 0: `Snippet = { source, lang, goal? }` — `lang` is
  **the id string of a registered language** (`'js'`, `'scm'`, `'text'` …),
  `goal` is optional and language-owned (JS publishes `script` / `module`; it
  replaces `type`), `source` is unchanged. Phase 0 settles the final names in
  the glossary; the term is _language_ (the registered record), the field is
  `lang` (its id).
- **Two-stage pipeline per settle.** Embodiments opt in on the snippet alone →
  the orchestrator builds **exactly one** active embodiment (the fence's choice,
  else roster order) → consumers opt in against `(snippet, activeEmbodiment)`.
  Consumers are pure reads of frozen data, so their order is irrelevant. Only
  the producer→consumer order matters.
- **`source` is the orchestrator's station** — it owns the editor and the edit
  intake. Embodiments declare only the phases _after_ it, as plain string names
  carrying their own display copy; **count, names and order are the
  embodiment's.** No closed phase union anywhere.
- **An embodiment is passive data**: `language`, its phase specs, per-phase
  accessibility, and `facts` that are **opaque to the orchestrator** — typed
  `unknown` on the envelope, with each embodiment exporting its own type guard
  (the idiom `lenses/spellme/core.ts` documents: narrowing does not cross a
  function boundary, so consumers re-narrow). Each embodiment imports whatever
  it wants; acorn stays in `embody/js/`. The **study** (which opted-in lenses
  sit on which phase) is assembled by the orchestrator, so gate/attach/join move
  from `embody/` to `orchestrate/`.
- `embody/` gets **no root `index.ts`**. Today's `embody/index.ts` is the
  `embody()` factory, not a barrel; its job splits between the embodiment
  modules (build the passive embodiment) and the orchestrator (assemble the
  study). Its 58 call sites `[relayed: authoring session 2026-09-16]` — 51
  `.ts`/`.tsx` importers, all `import embody … embody(source, options)`, plus 7
  `.oracle-staged` fixtures under `lenses/quiz/tests/` outside the test globs —
  rewire as follows (design intent; Phase 0 fixes the names): facts-consuming
  tests call the JS embodiment's builder and read its facts; study-shaped tests
  (asserting `study[phase]`) follow gate/attach/join into `orchestrate/`;
  `orchestrate/derive-study.ts` uses the orchestrator's assembly. The region
  takes the shape `lenses/` and `evaluators/` have (README, DOCS, `types.ts`,
  `lib/` if needed, one directory per language whose `index.ts` default-exports
  its embodiment object). No barrels, ever.
- **0 embodiments opt in** → editor + every `source`-phase lens that opted in.
  **1** → today's experience. **N** → an embodiment selector — **built now,
  rendered only when more than one apply** (human ruling 2026-09-16).
- **Lenses self-filter** against the one active embodiment. A lens that reads
  only the snippet (`parsons`, `writeme`) serves every language by returning
  `true`. `LensProperties` becomes `{ snippet, embodiment?, config }`.
  `recommend(embodiment)` keeps its role: fine-grained relevance over facts. "Is
  the data this lens needs there" stays the **phase's** question — accessibility
  gating, enforced today in four consumers
  ([§ Measured sites](#measured-sites)).
- **A language is a registered `{ id, label, grammar }`**; the editor's keyed
  grammar switch _is_ that table, and `grammar` is a key the editor resolves —
  **no CodeMirror type crosses the editor contract**
  (`orchestrate/editor/lib/create-editor.ts` forbids it in its own JSDoc).
  `text` (plain text) is the floor. The fence sets the initial language; the
  learner can switch from a dropdown (human ruling 2026-09-16). Language id
  `scm`, label "Scheme"; the JS id stays `js`.
- **Refactor every lens as live** (human ruling 2026-09-16). Five of seven have
  no importers today — irrelevant; each gets the full contract change.
  `lenses/debug-props/` need only compile.

## Decisions already made

Do not re-ask any of these.

| Topic                          | Ruling                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ceremony                       | **`full`** — AR-1 · AR-2 · AR-3 · AR-4 · AR-5, **one reviewer instance per gate** (the protocol as written; no amendment), invoked by registered name (`ar-1` … `ar-5`), never with a `model` parameter (human ruling 2026-09-16). You never state or lower the level. The level is recorded on **every** commit's settings line — _"The settings line is recorded on *every* commit"_ ([DEV.md § Who decides](../../DEV.md#who-decides-and-where-the-answers-are-recorded)). For scaffolding commits the review set is the ledger's ([`ledgers/embody.md` § Rulings](./ledgers/embody.md#rulings-recorded-here-until-their-end-state-home-exists), 2026-09-17); `full` is unchanged.                                      |
| Twin asks                      | **Live**: one ask per Phase-0 unit, put to the human at that unit's step 0.2, after its own 0.1 README exists (human ruling 2026-09-16). _"This is an ask, not a gate"_ — it does not block; the window closes at AR-1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Fan-out                        | **Hand-launched** — the Agent tool with `subagent_type: tdd-worker`, per the DAG the human locks. ~~The Workflow tool is not used~~ (human ruling 2026-09-16; superseded from wave 1 on, not in Phase 0: the orchestrator pauses on reaching wave 1, the human enables ultracode, and the TDD units run as workflow subsessions — human ruling 2026-09-17, [`ledgers/embody.md` § Rulings](./ledgers/embody.md#rulings-recorded-here-until-their-end-state-home-exists)): [AGENTS.principal.md § Execution mechanics](../../AGENTS.principal.md#execution-mechanics) — _"Script-driven fan-out is blocked pending measurement … your answer when asked for one is no until it is."_ Fewer capabilities, never fewer gates. |
| Grammar dependency             | `npm i @codemirror/legacy-modes` — you do it alone, as its own commit, on the quiesced tree (human ruling 2026-09-16).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Peers and the clean tree       | The human quiesces every peer session (including the `lib/scheming/` session) and commits their work before launch (human ruling 2026-09-16). **A clean tree at launch is this campaign's precondition, the human's** — not the shared-tree rule, which says of foreign dirt _"never treat their presence as a reason to stop."_ After launch, foreign dirt is report-and-proceed per that rule.                                                                                                                                                                                                                                                                                                                           |
| The tag                        | `git tag` is unlisted in [AGENTS.principal.md § Git Policy](../../AGENTS.principal.md#git-policy) (only `git tag -d` appears, forbidden); the rule of thumb treats it as forbidden since you could not undo it. Pre-flight **asks** in the forbidden-action form and creates the local tag only on the human's in-session yes (human ruling 2026-09-16).                                                                                                                                                                                                                                                                                                                                                                   |
| Gate                           | _"Whole-repo green is not the gate"_ ([DEV.md § Shared-worktree git mechanics](../../DEV.md#shared-worktree-git-mechanics)); `npm run validate` _"remains the aspirational full gate"_ ([DEV.md § Phase 2](../../DEV.md#phase-2-pre-merge-review)). The gate is **zero NEW failures vs. the pasted baselines** (tsc error set, failing test files, markdownlint count) (human ruling 2026-09-16).                                                                                                                                                                                                                                                                                                                          |
| Plugin seam                    | Thread `lang` through the remark plugin; add `.scm`; Prism `scheme`. **Do not repair the stale `configs` seam** (`configs` emitted whole vs. read flat) (human ruling 2026-09-16).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Engine default                 | **The engine defaults to `module`** (human ruling 2026-09-16). Two sites plus the file JSDoc in `src/lib/study-lenses/lib/engine/evaluate.ts` (`gateRefusal`, `runToSettlement`, the header) default an absent axis to `'function'` `[relayed: authoring session 2026-09-16]`. Apply inside the JS evaluators' wave-1 unit; the ruling then lives in that file's docblock.                                                                                                                                                                                                                                                                                                                                                 |
| Kind contracts                 | No `lang`/level field is added to any kind contract; language rides on the snippet passed _into_ `applicability` (human ruling 2026-09-16). Resolves the prior record's open question #5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Falsification gate             | The prior record's "run the one-snippet falsification test before any Phase 0" gate is **closed: SICP Scheme is chosen** (human ruling 2026-09-16). Record it on the first Phase-0 commit's body.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Left to Phase 0 as constraints | `EvaluationSpec.execution` (JS-only, required today): the base spec must not force a JS value on other languages — the JS evaluators widen their own spec with it. The JS-specific learner copy (`'plain JavaScript'`, `'modules only'`, the word-spelled "five phases") becomes language-owned; the exact strings are human-gated copy (human ruling 2026-09-16).                                                                                                                                                                                                                                                                                                                                                         |

**Rulings recorded after launch** live in
[`ledgers/embody.md` § Rulings](./ledgers/embody.md#rulings-recorded-here-until-their-end-state-home-exists)
in wording-and-date form, with their intended homes — the `Legacy*` transitional
names; the transport of the JS region to `embody/js/` before Phase 0, twins
included, landed at `6a981589`; six Phase-0 human gates; path-only re-points in
the read-only quarry; foreign dirt report-and-proceed; the scaffolding review
set, the agent's call under a standing overconfidence correction; AR-4 over
transport-shaped commits; the accepted read-before-edit equivalence for scripted
path-only rewrites; the quarry's two `sandbox.html` re-points; the wave-1 pause
(the human enables ultracode there and the TDD units run as workflow
subsessions) — and the block at the top of this brief names the sections whose
sentences they falsified. **Paths, classified rather than rewritten:** today's
files — every path in [§ Measured sites](#measured-sites) and
[§ Deliberate reversals](#deliberate-reversals-of-the-prior-record),
`embody/tests/**`, and every `embody/<file>` or `embody/<file>.js` that
describes the current file (the "today's" / "now in" uses of `embody/index.ts`,
`embody/types.ts`, `embody/lifecycle-phase-order.ts`, the `embody/types.js`
import specifier and its `grep -rl` count) — live under `embody/js/`; the
shell's files — `embody/README.md` at [§ The join contract](#the-join-contract)
and in [§ Your record](#your-record), `embody/types.ts` in
[§ Refactor shape](#refactor-shape)'s sequencing sentence, and `embody/DOCS.md`
— do not exist yet and are unit 1's.

## Deliberate reversals of the prior record

These go into the **Phase-0 commit bodies** and into the AR-1 prompt as design
notes — never into a README (_"'We considered Y, then chose X' is past-tense
process narrative"_,
[DEV.md § What goes in docs vs. plans vs. handoffs](../../DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)).
The README states the present-tense contract; the commit body records the
choice.

- The package's stated invariant that _learner-facing display labels are
  presentation, owned by the orchestrator's UI_ (the package glossary's
  _lifecycle_ entry, `embody/js/types.ts`'s `LifecyclePhaseName` doc, and
  [`embody/js/README.md` § The boundary](../../src/lib/study-lenses/languages/js/embodiments/js/README.md#the-boundary))
  is **reversed by the unifying principle** — the principle is the human's
  (human ruling 2026-09-16); the reversal is the agent's derivation from it,
  surfaced by the brief's AR-1 on 2026-09-17, and not itself a ruling: a phase
  spec carries its own display copy. The ground is the tree's own rule for
  strings whose author is outside the region — _"a string whose author is
  outside this region travels on the projection"_ (`orchestrate/types.ts`, the
  tray entry) — a foreign embodiment's phase copy is an outside author's string,
  like a lens's `label`. Copy is not pedagogy; the "embody decides nothing about
  pedagogy" charter survives. Recorded here so the three documents are
  reconciled in the ledger, never in a README narrative: the package README
  under row 21's owner, the two JS-side carriers under row 22 (unit 2) (found by
  the brief's AR-1, 2026-09-17).
- `RESUME.md`'s section _The finding that frames the refactor_ wanted a
  **`Language` container** owning parser, phases, evaluator, editor support and
  its own level registry. **Reversed** (human ruling 2026-09-16): independent
  opt-in per module. A container is a registry-of-registries; opt-in keeps one
  gating mechanism.
- `embody/lifecycle-phase-order.ts`'s docblock keeps five-key object literals
  **on purpose** for compile-time totality. **Defeated deliberately**: totality
  moves _inside_ each embodiment (its own literal phase list), and the
  package-level guarantee becomes a **dev-mode report** when a lens declares a
  phase the active embodiment does not publish.
- `LISP-LENSES-BANKED.md`'s section _Human positions stated this session_ — "two
  basically unrelated subsystems, no unified `Facts` type" — is **kept**: facts
  are opaque; only the embodiment envelope is shared.
- The prior record's tabled `import` phase
  (`source → read → import → expand → evaluate`) is **preserved by
  construction**: phases are per-embodiment data. Do not plan it; do not lose
  it.

## Pre-flight

**Gather first (all read-only), then judge, then act.** When a halt fires, your
report still carries everything gathered.

```text
GATHER
  g1. PATH="$HOME/.nvm/versions/node/v22.11.0/bin:$PATH" node scripts/repo-facts.mjs --refresh
      → paste OUTPUT verbatim.
  g2. node --version under that PATH → must be ≥ 22.11.0. Halt only if the directory is absent.
  g3. git status --porcelain → the whole list, verbatim.
  g4. PATH=… npx tsc --noEmit → the error set.
      [relayed: authoring session 2026-09-16 — 9 errors, all under
       src/lib/embody/language-levels/just-enough-javascript/aithor/**]
JUDGE
  j1. Foreign dirt (anything in g3 other than .planning-handoffs/language-agnostic-study-lenses/)
      → HALT and report every path verbatim; the human quiesces the peer that owns it.
  j2. A tsc set different from the relayed nine → HALT: a peer landed something; the human
      decides whether it is the new baseline.
ACT
  a1. Commit this campaign's directory by pathspec, in one shell invocation:
        git add .planning-handoffs/language-agnostic-study-lenses \
        && git diff --staged --name-only \
        && git commit -m "docs: the Track A launch brief and its superseded predecessor" \
             -- .planning-handoffs/language-agnostic-study-lenses
      Body: the settings line
        work: software · twin-doc: none · ceremony: full (AR-1 n/a, AR-2 n/a, AR-3 n/a, AR-4 n/a) · prospective
      and the reason in the body: a .planning-handoffs/ scaffolding commit is not Phase-0 work
      (AR-1's trigger is Phase-0-scoped) and carries no sketch; its gate is AR-5 over the
      campaign's SHA list. Announce the SHA. The tag (a3) lands after this commit, so the audit
      anchor is post-scaffolding.
      Re-run g3 → empty.
  a2. Failing-test baseline (tdd-worker requires it; repo-facts does not measure it):
        PATH=… ./node_modules/.bin/vitest run --project unit
                                       → record every failing test FILE (foreign debt; no
                                         acceptance rule — the run must simply complete)
        PATH=… ./node_modules/.bin/vitest run --project browser
                                       → attempt; record "ran: <failing files>" or
                                         "did not run: <reason>" (playwright/chromium, 3 shards,
                                         retry 2 — slow; record whichever outcome you get)
  a3. The tag — ask, in the governance's form: "Ready to tag the baseline — would you like me to
      run `git tag pre-language-agnostic-refactor`, or would you prefer to do it yourself?" On
      yes: create it (local; push is the human's). Record
      `git rev-parse pre-language-agnostic-refactor` as the baseline SHA. AR-5 receives the
      campaign's OWN SHA LIST, never baseline..HEAD; the tag is an audit anchor only.
  a4. PATH=… npm i @codemirror/legacy-modes → its own commit, announced, in one invocation:
        git add package.json package-lock.json \
        && git diff --staged --name-only \
        && git commit -m "add: the editor's Scheme grammar dependency" \
             -- package.json package-lock.json
      Body: settings line as in a1; `[measured: npm i …]` for the lock delta; and the honest
      verification note — the dependency has no consumer until wave 1, so "did I trigger the
      feature" is answered "installed as a milestone; consumed by orchestrate/editor in wave 1".
  a5. Confirm the Agent tool resolves subagent_type: tdd-worker and ar-1 … ar-5.
```

> ⚠ a1's parenthetical `(AR-1 n/a, AR-2 n/a, AR-3 n/a, AR-4 n/a)` and its "gate
> is AR-5" reasoning are superseded by the scaffolding review-set ruling of
> 2026-09-17
> ([`ledgers/embody.md` § Rulings](./ledgers/embody.md#rulings-recorded-here-until-their-end-state-home-exists)).
> j1's HALT is superseded by the foreign-dirt ruling of the same date ("ignore
> other peer sessions and their docs. proceed"): j1 no longer halts — the paths
> are reported verbatim and the pre-flight proceeds.

What the tag buys: an audit anchor
(`git diff pre-language-agnostic-refactor..HEAD`). What it does **not** buy: a
rollback — peers keep committing to `main`; the undo is `git revert` of your
announced SHAs. Never `reset`, never `amend`, never `push`.

## Phase 0

Per reshaped module, in
[DEV.md § Phase 0](../../DEV.md#phase-0-documentation-specification-before-any-code)'s
unconditional artifact order:

`0.1 README (glossary inside) → 0.2 the twin ask → AR-1 → 0.3 types.ts + DOCS.md sketch + tests → AR-2 → review, resolve, commit → human gate`

**Unit order** (declared here; the `embody/` shell first because every other
unit's types edge to it): `embody/` shell → `embody/js/` → `lenses/` →
`evaluators/` → `language-levels/` → `orchestrate/`.

**Gates.** Six units means six AR-1 and six AR-2 gates, one instance each, and —
per the protocol as written — a human gate at the end of each Phase 0 (_"Phase 0
still has exactly one, at the end"_). Consolidating the six into one gate where
the human locks the DAG is ~~**the human's option, not yet ruled**~~ (ruled
2026-09-16: six gates, one per unit —
[`ledgers/embody.md` § Rulings](./ledgers/embody.md#rulings-recorded-here-until-their-end-state-home-exists));
~~until the human rules it in-session,~~ six gates apply.

**The twin ask, exactly**
([DEV.md § Phase 0](../../DEV.md#phase-0-documentation-specification-before-any-code),
step 0.2):

- One ask per unit, after that unit's 0.1 README exists — never before (_"you
  ask before types lock"_).
- _"This is an ask, not a gate."_ Put it, then continue toward AR-1. _"The
  answer window closes at AR-1, not at the commit."_ A later answer _"re-opens
  0.2: produce the twin, and re-run AR-1 before 0.3 closes."_
- _"The answer is re-asked, not remembered"_: across a session boundary, ask
  again — never carry it in a plan file.
- _"Silence resolves to `none`"_ — but only where no twin document exists, and
  _per value_: _"Where a twin already exists, the tree is the answer."_ Standing
  values `[relayed: authoring session 2026-09-16]`: ~~`embody/` holds **both**~~
  (after the transport `embody/js/` holds both and the shell holds none —
  [`ledgers/embody.md` § Rulings](./ledgers/embody.md#rulings-recorded-here-until-their-end-state-home-exists))
  `notional-machine.md` and `data-model.md` (`machine + data`); `evaluators/`
  holds `notional-machine.md` (`machine`); `orchestrate/` holds `ux/` (`user`);
  the `lenses/` and `language-levels/` spines hold none (four lenses — `quiz`,
  `scanme`, `socratize`, `spellme` — hold `ux/`; `jej` holds
  `notional-machine.md`). `embody/js/`'s standing value is `machine + data`: its
  ~~two twins arrive at unit 1's 0.1 split (below)~~ (they arrived with the
  transport at `6a981589`), so the lookup at unit 2's 0.2 finds them. ~~After
  that split~~ (after the transport) the `embody/` shell's lookup finds nothing,
  so **the shell's standing value is `none`**: silence at its ask records
  `none`; a yes adds whatever the human names.
- The ask has two branches and no third question. **Where the two existing
  `embody/` twins go is a separate scope question**, ~~put to the human **before
  unit 1's 0.1**~~ (answered: the twins moved with the code, human ruling
  2026-09-16) ~~(it governs the split). The plan's answer is "to `embody/js/`,
  at unit 1's 0.1" — the human confirms or overrides; an override after the
  split costs re-doing 0.1 and re-running AR-1, bounded because nothing commits
  before AR-2.~~ (answered as above; no override window remains)
- AR-1's inputs are the README **and every twin the value names** (a value whose
  artifact is not in the tree _"is a defect, and AR-1 reports it — or AR-5's
  documentation-sync check, at a declared ceremony that did not fire AR-1"_).
- The answer lands on that unit's Phase-0 commit body settings line:
  `work: software · twin-doc: <value> · ceremony: full · prospective` — except a
  unit whose end state is types-only (possible for the `embody/` shell), whose
  line reads `ceremony: full (AR-3 n/a, AR-4 n/a)` and names its gate set (AR-1,
  AR-2, AR-5), since no wave un-skips a type-contract suite.

> ⚠ Superseded whole: the transport landed at `6a981589`; unit 1 is as
> [`ledgers/embody.md` § Unit 1](./ledgers/embody.md#unit-1--the-shells-own-documents)
> states — it writes only the shell's own `README.md`, `types.ts`, `DOCS.md` and
> `tests/type-contracts.test.ts` and adds ledger rows; the ledger opened at
> `e7b2ae27` and was not cut from `_TEMPLATE.md` (its column, disposition and
> closer sets are its own). ~~**Unit 1's 0.1 is a split, and the ledger opens
> there.** Writing the shell's `README.md` and `DOCS.md` in place would destroy
> the JavaScript half before unit 2 exists to transport it. So unit 1's 0.1
> writes the shell's README/DOCS **and, in the same step, transports the
> JS-specific content — README sections, DOCS sections, `data-model.md`,
> `notional-machine.md` — into `embody/js/`** as documentation (code moves in
> wave 1). Create `ledgers/` in this directory at that step (cut from
> `.planning-handoffs/lens-migration/ledgers/_TEMPLATE.md` after reading
> `.planning-handoffs/lens-migration/FIDELITY-METHOD.md`) and open the loss
> ledger with the split: _"Migration is transport, not authorship."_~~

**Unit 1's AR-1 agenda** (agent-surfaced by the brief's own AR-1 on 2026-09-17,
reviewed as `claude-opus-5` [relayed: ar-5 #5]; the human's to rule on before
unit 1's 0.1 — none is a ruling yet):

- Join-contract clause 3 ("a stage's key is a phase's name") is false for
  JavaScript: `entwined` is a stage with no phase. Proposed: a cause carries an
  origin in the embodiment's own vocabulary plus the phases it bars.
- Nobody owns the freeze under a types-only shell, and clause 5 contradicts
  that. Proposed: the module's builder freezes what it built; clause 5 becomes a
  testable output property; the shell glossary gains _freeze exceptions_ (the JS
  README's _freeze boundary_ is the JS sense).
- One shared `Applicability` type cannot express the two stages (a one-argument
  function is assignable to the two-argument type). Proposed:
  `SnippetApplicability` for embodiment modules, `StudyApplicability` for
  consumers.
- The evaluator kind has no resolved home for `facts`; a required `facts` on the
  JS widening trips the committed roster tripwires. Proposed: the opaque
  embodiment is a required member of the base spec; the JS narrowing sits inside
  `main` behind the module's guard.
- The source-only `embody/scm/` proof slice proves clause 1 only. Proposed:
  exactly one phase after `source` over trivially-derived data, plus a
  conformance suite under `embody/tests/conformance/` registered by each
  module's tests.
- Scope, not design (AR-1 #5 and #6 over the ledger): the package's top-level
  contract,
  [`src/lib/study-lenses/README.md`](../../src/lib/study-lenses/README.md), is
  named by no unit and no wave — its 23-entry glossary ("the naming contract for
  the whole package") has eight entries the shell's fourteen terms touch
  [measured 2026-09-17, unit 1: row 23's locators — 23 heads at `e28145f2`,
  seven heads by name plus one by substitution; the fourteen are this brief's
  own list in the Phase-0 table above], and its §§ The five phases and The
  lifecycle is the interaction model assert at package level what this mission
  reverses. This brief assigns the glossary's final names to Phase 0 (§ The
  unifying principle) and the display-copy reversal to unit 1's ledger rows (§
  Deliberate reversals), while the ledger scopes unit 1 to four files. Ruled
  (human ruling 2026-09-17): "you can make necessary changes for this refactor
  _without losing nuance or otherwise LLMcrapifyingcompressifying what's there_"
  — the glossary's touched entries are unit 1's (ledger row 23), the JS-specific
  sections unit 6's (row 24), both under the migration discipline: verbatim by
  default, every reword a row, nothing compressed.

**0.3 for moved code.** Transported green tests stay green and are transported,
not re-authored; the skipped ZOMBIES suite is written for **new** behavior. (The
campaign's reading of DEV.md's _"The full ZOMBIES suite is written now and
committed in a skipped state"_ against the transport rule — AR-2 of unit 2
challenges it.) A types-only unit writes its 0.3 suite as type-contract
assertions — precedent
`src/lib/study-lenses/evaluators/tests/type-contracts.test.ts`
`[relayed: authoring session 2026-09-16]` — and its DOCS `## Data flow` shows
the envelope's data states.

| Unit                                         | What Phase 0 establishes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `embody/` **shell** (reshaped region)        | The shared envelope only: the snippet, a phase spec (name + display copy), per-phase accessibility, the embodiment envelope with opaque facts, the embodiment-module contract (`id`, `label`, `applicability(snippet)`, the builder, `freezeExceptions` — acorn token types are process-global and the deep freeze must not reach them; today's `embody/index.ts` holds that set). Glossary: _snippet, language (the registered record; field `lang` is its id), goal, embodiment, embodiment module, phase, phase spec, accessibility, stage, stage cause, facts, opt-in, active embodiment, roster_. _Study_ is defined where it is owned — `orchestrate/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `embody/js/` (new module by move)            | The JS embodiment object. ~~Moves in wave 1~~ (moved at `6a981589`): `derive-tokens/ast/entwined/environment/accessibility/facts.ts`, `ecma-version.ts`, `is-node.ts`, `node-at-span.ts`, `to-stage-cause.ts`, the JS-specific types now in `embody/types.ts` (`Tokens`, `Entwined`, `Environment`, `Scope*`, `AstDerivation`, `ParenSpansByNode`, `AcornNode` …), the tests, `sandbox.html`; ~~its docs and twins arrive at unit 1's 0.1~~ (they arrived with the transport). `lifecycle-phase-order.ts` is **retired**, ~~not moved~~ (moved with the region; retired from `embody/js/`): the JS phase list is authored fresh in `embody/js/` as data with copy; its file removal is the human's — agents cannot delete ([§ Measured sites](#measured-sites)). Its glossary transports the region terms from today's [embody README § Glossary](../../src/lib/study-lenses/languages/js/embodiments/js/README.md#glossary--region-terms). `ParenSpansByNode` is a `ReadonlyMap` on the published JS facts today — whether it stays one is this unit's call, ledgered either way. This unit owns the 58-site `embody()` rewire (wave 1). |
| `lenses/` spine (reshaped contract)          | `Gateable.applicability(snippet, embodiment?)`; `LensProperties = { snippet, embodiment?, config }`; `phase` stays a plain string; `recommend(embodiment)` unchanged in role.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `evaluators/` spine (reshaped contract)      | `EvaluationSpec` base carries no JS axis; `run` and `intercept` widen their own spec with `execution`. `applicability(snippet, embodiment?)` coarse; `main(spec)` keeps refusing as data. The generator-surface rule stands: explicit type aliases, never the lib `AsyncGenerator` token.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `language-levels/` spine (reshaped contract) | Levels gain the uniform applicability; `validate`'s input is the level's own (opaque at the roster; the level narrows with its own guard); `snippetTypes` → language-owned goals. Two levels implement the spine: `jej/` and the injected-only exemplar `scaffold/`. ⚠ `lib/distilling/` landed 2026-09-16 (`5d58aa60`, _"the level spine stops declaring its own vocabulary"_) and `language-levels/types.ts` changed with it — **read the committed file before designing.**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `orchestrate/` (reshaped contract)           | `StudyLensesProperties` gains `lang` (initial) and the language table; the embodiment roster (`orchestrate/lib/composing/built-in-embodiments.ts` beside `built-in-lenses.ts`, append-only, loud collision); gate/attach/join arrive from `embody/`; the language dropdown; the embodiment selector (rendered only when >1 apply); rail, captions and labels read the active embodiment's phase specs; the `SettledSnippet` identity pin in `orchestrate/types.ts` (`_SettledPayloadIsExactlySettledSnippet`) follows the snippet's new shape.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

**The DAG is measured, not read off this brief.** At authoring,
`grep -rl "embody/types.js"` found **67 live files** outside `embody/` importing
the JS types, ten of them spine `types.ts` files (`evaluators/`,
`evaluators/intercept/`, `lib/questioning/`, `lib/questioning/quizzing/`,
`orchestrate/`, `orchestrate/lib/honoring/`, `orchestrate/rail/`,
`orchestrate/event-bus/`, `lenses/`, `lenses/debug-props/`)
`[relayed: authoring session 2026-09-16]`. Two things follow. A type edge to the
**committed, stable shell** does not serialize two consumers against each other
— the guard (_"A type edge ⇒ serialize that pair"_) bites where one unit's types
are the other's input while both are under construction; after Phase 0 lands the
shell, wave-1 units consuming it are independent of one another. And
`lib/questioning`, `lib/scoping`, `lib/distilling` consume `embody/types.js`
too: their edits are import-path and type-name rewires, owned by the
`embody/js/` unit. Present the measured DAG at the gate.

## Refactor shape

Design intent — Phase 0 owns the final types.

```mermaid
flowchart LR
    subgraph before["today"]
        S1["snippet {source, type}"] --> E1["embody() — derive facts, gate,\nattach, join, freeze"]
        E1 --> EMB1["Embodiment {facts (acorn), study (5 fixed phases)}"]
        EMB1 --> O1["orchestrate — renders 5 phases"]
        L1["lenses.applicability(facts)"] -.-> E1
    end
    subgraph after["end state"]
        S2["snippet {source, lang, goal?}"] --> R["embodiment roster:\napplicability(snippet)"]
        R --> B["embody/js build(snippet)\n→ Embodiment {language, phases,\naccessibility, facts: unknown}"]
        B --> G["orchestrate: gate lenses\napplicability(snippet, embodiment)"]
        G --> ST["study {phase → lenses}"]
        ST --> O2["orchestrate — renders\nsource + embodiment.phases"]
        S2 -.->|"0 embodiments"| O3["editor + source lenses"]
    end
```

````text
Pre-flight               § Pre-flight
Phase 0 (serial, you)    six units → 6× (AR-1, AR-2) → commits → human gate(s) → DAG LOCK

Wave 1 (tdd-workers,     embody/js/        git mv + JS embodiment object + loss ledger + the
  parallel, pathspec                        58-site embody() rewire (51 .ts/.tsx importers —
  commits)                                  31 under lib/questioning/**/tests, lib/scoping/tests,
                                            lib/distilling/tests; orchestrate/derive-study.ts —
                                            plus 7 .oracle-staged fixtures in lenses/quiz/tests/)
                         lenses ×7         one unit each — parsons · writeme · scanme · spellme ·
                                            quiz · socratize · debug-props — full contract change
                         evaluators/run + evaluators/intercept   spec widening, applicability,
                                            + the engine-defaults-to-module change (two sites +
                                            docblock in lib/engine/evaluate.ts)
                         orchestrate/editor/    keyed loadGrammar(languageId) + the language table
                                            incl. text; js arm identical; null arm added
                         src/plugins/study-lenses/   lang threaded through code-block-to-jsx.ts
                                            and the three remark call sites; '.scm' in
                                            ext-to-lang.ts; docusaurus prism additionalLanguages
                         lib/screening/    widen the type-only acorn imports in FOUR files
                                            (collect-violations.ts, get-child-nodes-with-path.ts,
                                            types.ts, parse-settings.ts) to a structural
                                            { type, start, end } node — zero runtime change
                         language-levels/jej + language-levels/scaffold   guard + goals

Wave 2 (serial, you)     orchestrate/ core: gate/attach/join moved in · embodiment roster ·
                         language table · derive-study over the active embodiment · rail, captions,
                         display-labels read embodiment phase specs · every union site (§ Measured
                         sites) · the SettledSnippet identity pin

Wave 3 (🔍 — never        language dropdown · embodiment selector · the proof slice: a source-only
  fans out)              embody/scm/ (one embodiment, zero phases after source, no reader — it
                         imports NOTHING from lib/scheming/) so a ```scm fence renders with Scheme
                         highlighting and the source lenses attached · sandbox checkpoint → AR-5
````

> ⚠ The `embody/js/` row's `git mv` landed before Phase 0, at `6a981589` (human
> ruling 2026-09-16); the rest of that row — the JS embodiment object, the
> loss-ledger rows, the `embody()` rewire — stays wave 1's.

**Serialization set** — everything else is parallel by default
([AGENTS.principal.md § Orchestrated delegation](../../AGENTS.principal.md#orchestrated-delegation):
_"serializing work the DAG allows in parallel wastes the human's wall-clock and
saves no tokens"_ (human ruling 2026-07-29)): spine edits (`types.ts`, DOCS
data-flow); any pair joined by a type edge while both are under construction; 🔍
user-observable increments.

**Non-type couplings to sweep before launching wave 1**: roster order in
`orchestrate/lib/composing/built-in-lenses.ts`; the acorn token-type freeze
singletons; shared per-phase copy in `orchestrate/display-labels.ts` (three
`Record<phase, string>` maps plus one literal string per phase — a new phase
needs prose, not just a key); the `SettledSnippet` identity pin (fails
`npm run typecheck` in both directions if the snippet shape moves under it);
`package.json`/`package-lock.json` (only the pre-flight install touches them);
the package-root `README.md`/`DOCS.md`/glossary — **orchestrator-owned; no
worker touches them.**

**Sequencing insight:** land the shell contracts early (Phase 0), ~~move the JS
files late (wave 1)~~ (moved before Phase 0, at `6a981589`). After Phase 0
commits, `embody/types.ts` is stable; ~~the `git mv` is a rename nobody else
touches~~ (landed at `6a981589`).

## Waves

A paraphrase of `.claude/skills/fanout/SKILL.md`, `.claude/agents/tdd-worker.md`
and
[DEV.md § Shared-worktree git mechanics](../../DEV.md#shared-worktree-git-mechanics)
— **those files govern; on any difference, they win.**

1. Decompose from the **type-defined DAG the human locked**. A type edge between
   two units under construction serializes that pair; everything else runs
   parallel by default.
2. Run `node scripts/repo-facts.mjs --refresh`; paste its OUTPUT verbatim into
   every worker brief, plus the failing-test-file baseline from the pre-flight
   (repo-facts does not measure it, and `tdd-worker` reports BLOCKED without
   it), plus the node `PATH` prefix.
3. Every brief is a cold start. It carries: the module README/DOCS/types paths;
   the cluster contract; the pasted baselines; **the ceremony level (`full`)**
   and the instruction to write the settings line on every commit; the paths of
   every twin the module owes (AR-4 checks twin-doc conformance); the explicit
   `no sandbox checkpoint: <reason>` declaration (a unit that owes a 🔍 is not
   fanned out); and the explicit governance-read instruction. Spawn workers with
   the Agent tool as `subagent_type: tdd-worker`. Under the `Legacy*` ruling
   (2026-09-16), every wave-1 brief also names which contract the worker flips —
   the `Legacy*` alias it retires and the final name it implements — and forbids
   touching any other spine's alias.
4. **Validate the decomposition context-free before each wave** (mandatory): a
   fresh agent holding only the launch prompts + repo access reports where each
   worker would stumble, guess or block. Apply must-fix findings first.
5. Run the wave. A worker's AR PAUSE bubbles to the human with the reviewer's
   proposed resolution while independent threads keep moving. You read committed
   contracts at DAG joins to catch seam-slop; you write no per-worker churn; you
   serialize your own spine edits.

**The gate in a shared tree:** a worker's own directory fully green (the
**three** vitest summary lines shown verbatim) and **zero NEW failures outside
the baseline paths** pasted in its brief. **Whole-repo green is not the gate** —
peers hold deliberately-red tests mid-increment.

**Commit form**, one shell invocation: `git add <paths>` →
`git diff --staged --name-only` → `git commit -m "…" -- <same paths>`, body
carrying the settings line. _"The pathspec is the protection, not a clean
index"_ — a peer's files staged alongside yours are normal, are not yours to
unstage, and are no reason to stop; the staged list is a check on your pathspec,
not a precondition on the whole index. When a peer's files are staged,
`--no-verify`, running the per-file checkpoints yourself. A file a peer has
modified is not yours to commit: leave it, report it. Announce every commit
(full SHA + message). Never push, never branch, never amend.

**Within each worker** (the canonical steps are
[DEV.md § Phase 1](../../DEV.md#phase-1-tdd-implementation)): JSDoc → stub → ONE
failing test in ZOMBIES order → `ar-3` → implement (Fake It legitimate for the
first test) → lint checkpoint → patch-or-reroll check → refactor against the
DOCS sketch → self-review → `ar-4` → scoped quality checks → 🔍 sandbox
checkpoint where the increment has a user-visible surface (a worker's brief
declares `no sandbox checkpoint: <reason>` up front; a worker that finds a
user-visible surface anyway FLAGs — 🔍 work runs in the orchestrator) → verify
docs match the implementation → commit. Invoke reviewers by registered name;
never pass a `model` parameter; carry "strictly read-only — no writes, moves, or
deletes" and the sourced-claims rule in every review prompt.

**AR-5 fires more than once.** Its trigger (the retired `DEV.md` § AR-5's words;
now
[the `adversarial-review` skill § The full review](../../.claude/skills/adversarial-review/SKILL.md#the-full-review)):
_"After all increments complete, before the final commit and the push prompt, or
at the last commit before a handoff, whichever comes first. A mid-session tier
downgrade with work not yet reviewed fires it the same way"_. You own the
handoff call
([AGENTS.principal.md § Handoff agency](../../AGENTS.principal.md#handoff-agency--the-agent-owns-the-call)):
reassess at each phase boundary and wave close, prefer the ones that coincide
with a human gate (the Phase-0 → DAG-lock gate first), and run AR-5 over the
campaign's SHA list so far before any handoff. Record `git rev-parse HEAD` at
plan approval as the AR-5 baseline (a separate obligation from the tag).
Continuity includes the plan file's RESUMPTION POINT. Hand the reviewer **the
campaign's own SHA list**, state in the prompt that the range form in
`.claude/agents/ar-5.md` is overridden, and note `git show -M <sha>` carries the
rename similarity indices the `git mv` post-condition needs.

**Model.** The session is Fable 5.1; `ar-2` and `ar-5` carry no pin and inherit
it; `ar-1` is pinned `opus`, `ar-3`/`ar-4` `sonnet` — frontmatter governs, never
a parameter.

## Scope boundary

> ⚠ The out-of-scope clause "the governance surface — … never edited in this
> campaign" is superseded by the layout ruling of 2026-09-21: "you will need to
> update all docs and governance and scripts to match the refactor" — DEV.md,
> the eslint configuration, the scripts and the affected skills are edited by
> the transport and its amendment commits, each citing that instruction (ledger
> § Rulings).

- In:
  `src/lib/study-lenses/{embody, lenses, evaluators, language-levels, orchestrate}`;
  `src/lib/study-lenses/lib/screening` (type-only widening, four files); the
  `embody()` rewire wherever it reaches (`lib/questioning/**/tests`,
  `lib/scoping/tests`, `lib/distilling/tests`,
  `lenses/quiz/tests/*.oracle-staged`); `src/plugins/study-lenses/`;
  `docusaurus.config.ts` (prism); `package.json`/lock (one install);
  `src/lib/study-lenses/lib/engine/evaluate.ts` (the default flip only); this
  directory.
- Out: `src/lib/study-lenses/lib/scheming/` (isolated, live, another session's);
  the stale `configs` seam; any phase "role" vocabulary; making JavaScript's
  leaves generic; `src/lib/embody/` — a **different, legacy** top-level tree
  with six live sandbox-page importers, not `study-lenses/embody/`;
  `src/lib/study-lenses--deprecated-architecture/` and `evaluators-deprecated/`
  (read-only quarries); Track B (Scheme reader, evaluators, levels, Scheme
  lenses, `embody/scm/`'s real derivations — the wave-3 slice is a stub Track B
  later fills by calling `lib/scheming/`); the governance surface — `CLAUDE.md`,
  `.claude/agents/*.md`, `.claude/skills/**`, `.claude/hooks/**`,
  `.claude/settings.json`, `DEV.md`, `AGENTS*.md` — never edited in this
  campaign (`.claude/cache/` is gitignored and not surface).

## The join contract

> ⚠ Clauses 1–5 below are the pre-ruling wording and are superseded by the shell
> README's nine clauses (the same file as above) — a stage's key is not a
> phase's name, the intake and not the shell asserts, and the module's own
> freeze replaced `freezeExceptions` (human rulings 2026-09-17; AR-5 #6, concern
> 3).

Publish it in `embody/README.md`, in the present tense, so a second embodiment
knows the bar:

1. An embodiment module exports its identity, its label,
   `applicability(snippet)` and a builder. `applicability` is cheap and
   synchronous; the builder **never throws** — failures are data on the
   embodiment.
2. Failures carry a stage cause (`stage`, `message`, offsets), offsets in
   **UTF-16 code units** — the package's one span currency.
3. The phase list starts after `source`; every phase carries its display copy; a
   stage's key is a phase's name — "the phase is where that stage is studied."
4. Accessibility is a **suffix rule**: barring bars a contiguous tail. The shell
   asserts it in development.
5. Published embodiment data holds no `Map` or `Set` (a frozen `Map` is not
   immutable); interned singletons are enumerable through the module's freeze
   exceptions, which the freezer consumes at build time and never publishes.
6. An embodiment's lenses declare `phase:` in _its_ phase names and return
   `false` from `applicability` for other languages' embodiments; its
   evaluators' specs carry its own facts.

## Measured sites

The migration checklist `[relayed: authoring session 2026-09-16]` — re-measure
before Phase 0 designs against it. Paths under `src/lib/study-lenses/` unless
stated.

**Delete `LifecyclePhaseName` / `LifecyclePhaseOrder` /
`lifecycle-phase-order.ts` — do not widen in place.** Widening type-checks
everywhere and silently destroys the checking; deleting makes the compiler print
the checklist. **No agent in this repo can delete a file**:
`~/.claude/settings.json` denies `rm`, and the destructive-fs hook blocks
`git rm` (`git mv` is not blocked) `[relayed: authoring session 2026-09-16]` —
the predecessor campaign hit this wall (`5d58aa60`'s body). The worker empties
the file of exports, `git mv`s everything else, reports the removal as a FLAG,
and **the human runs the deletion**. The sites, **none outside
`src/lib/study-lenses/`**:

- Source (15): `embody/attach-lenses.ts` · `embody/derive-accessibility.ts` ·
  `embody/join-study.ts` · `embody/lifecycle-phase-order.ts` · `embody/types.ts`
  · `lenses/debug-props/core.ts` (holds a **private second copy** of the
  five-tuple, lines 86–92 at measurement) · `lenses/debug-props/types.ts` ·
  `orchestrate/display-labels.ts` · `orchestrate/index.tsx` ·
  `orchestrate/types.ts` · `orchestrate/lib/honoring/honor-focus-request.ts`
  (imports the union and re-narrows in `judgePhaseDeclaredMount`; its
  `study[phase]` read is the one generic line; it also holds a second
  `lens.applicability(facts)` call site) · `orchestrate/lib/honoring/types.ts` ·
  `orchestrate/rail/derive-stations.ts` · `orchestrate/rail/index.tsx` ·
  `orchestrate/rail/types.ts`
- Tests (7):
  `embody/tests/{attach-lenses,derive-accessibility,join-study}.test.ts` ·
  `orchestrate/lib/honoring/tests/{honor-focus-request,is-open-lens-reachable}.test.ts`
  · `orchestrate/rail/tests/{derive-caption,derive-stations}.test.ts` — plus
  `embody/tests/gate-lenses.test.ts`, which hardcodes phase literals though its
  source does not.
- Docs (3): `embody/README.md` · `lenses/debug-props/DOCS.md` ·
  `orchestrate/README.md`.

**"Exactly five" assumptions beyond the union:** `embody/join-study.ts` and
`embody/derive-accessibility.ts` (five literal keys); `orchestrate/types.ts`
`EmptyCount = 1|2|3|4|5` and `UnreachedCount = 2|3` (its own doc: _"narrows on a
DERIVATION invariant rather than a structural one"_);
`orchestrate/rail/derive-caption.ts` throws when the waiting count is outside
`{2,3}` — a count-domain proxy, **not** a contiguity check; the real suffix
guarantee is `embody/derive-accessibility.ts` by construction
(`environment`/`evaluation` both key off `facts.entwined.ok`);
`orchestrate/display-labels.ts` five `emptyStationReasons` keys,
`emptyCountLines` keyed to 5, `unreachedCountLines`; the learner copy "five
phases" in `orchestrate/guide/index.tsx`, `orchestrate/guide/README.md`,
`orchestrate/types.ts`, `orchestrate/display-labels.ts`,
`orchestrate/generator/index.tsx`, `orchestrate/README.md`.

**Already generic:** `orchestrate/phases-panel/types.ts` (`name: string`,
import-free, by stated contract). **Changes signature though its logic is
small:** `embody/gate-lenses.ts` — `gateLenses(facts, roster)` and
`applies(lens, facts)` call `lens.applicability(facts)`; under the uniform
signature the export, the helper and the call site all change; only the
`lens.phase !== undefined` predicate survives.

**Accessibility gating is enforced in four consumers, and `join-study`
deliberately keeps the lens list on a barred phase** ("the phase is closed, not
emptied"): `orchestrate/rail/derive-stations.ts` (barred → `waiting`, no tray),
`orchestrate/index.tsx` `toPhaseEntry`, `orchestrate/phases-panel/index.tsx`
(lens `<select>` only on the accessible arm),
`orchestrate/lib/honoring/{honor-focus-request,is-open-lens-reachable}.ts`.

**Lenses:** `orchestrate/lib/composing/built-in-lenses.ts` =
`[parsonsLens, writemeLens]`; `scanme`, `spellme`, `quiz`, `socratize`,
`debug-props` are registered nowhere. Phases declared:
parsons/writeme/quiz/socratize `'source'`; scanme/spellme `'tokens'`;
debug-props declares none (panel-excluded by design). `parsons`/`writeme` read
only `facts.source.value`; `parsons.applicability()` takes no argument and
returns `true`.

**Leaves:**
`lib/screening/{collect-violations,get-child-nodes-with-path,types,parse-settings}.ts`
import acorn as `import type` only; the runtime walk needs
`{ type, start, end }`. `evaluators/lib/execution-handle/` imports nothing from
`embody/`. `evaluators/lib/iteration-guard/` → `lib/loop-guard/` imports acorn
at runtime (JS-only, stays).

**Evaluators:** `evaluators/types.ts` `ExecutionAxis = 'function' | 'module'`,
`execution` is **required**; `run` and `intercept` forward it unchanged to the
engine. The engine's own axis (`lib/engine/types.ts` `ExecutionPath`) is
optional and three-valued.

**Editor:** `orchestrate/editor/lib/create-editor.ts` hardcodes `javascript()`
and dynamically imports `@codemirror/lang-javascript`; its own comment calls
that "the seam a level adapter later extends" — build the keyed switch there.
`@codemirror/legacy-modes` is absent; `@codemirror/language` (`StreamLanguage`)
is present.

**Plugin:** `src/plugins/study-lenses/code-block-to-jsx.ts` drops the fence
`lang` on a false premise ("the orchestrator's embody pipeline auto-detects
language" — it assumes JS); `remark-study-lenses.ts` has three call sites;
`ext-to-lang.ts` is `{'.js': 'js'}`; `docusaurus.config.ts` has no
`themeConfig.prism` block; `parse-study-lens-directive.ts` is JS-comment-shaped
— Scheme's `;` and `#| |#` are a later, sibling-file-only concern.

**Lint:** `eslint.config.mjs`'s only path rule restricts `<subsystem>/lib/**`
between six subsystems (embody, evaluators, language-levels, lenses,
orchestrate, translations); `embody/js/` and `embody/scm/` are unrestricted.
`eslint-plugin-boundaries` is registered with **zero rules**.

## When you stop

Pre-flight halts · the tag prompt · each Phase-0 human gate (six, unless the
human consolidates them in-session) and the DAG lock · any AR PAUSE · any worker
FLAG that touches `types.ts`/DOCS · a change to the JS-specific learner strings
named in the decisions table, or any new learner-facing prose (phase-spec copy
transported verbatim from `display-labels.ts` is not a stop) · any
`package-lock.json` change beyond the pre-flight install · any file deletion
(agents cannot delete; you FLAG, the human removes) · every sandbox checkpoint ·
AR-5's findings. The twin ask is **not** a stop. Push is always the human's.

## Your record

- Campaign record: this directory. ~~`ledgers/` opens at unit 1's 0.1 split~~
  (opened at `e7b2ae27`) (above).
- **Every** commit carries a settings line and is announced with full SHA +
  message; the campaign's own SHA list is what AR-5 receives, at every wave
  close and at the end. The first Phase-0 commit also records the
  falsification-gate closure.
- The campaign plan file lives at `~/.claude/plans/` (never a ruling's home);
  progress lives in the ledger; rulings live in commit bodies and end-state
  docs.
- Where each ruling lands, for the closing enumeration: the unifying principle,
  the snippet shape, opaque facts, the join contract → `embody/README.md`; the
  embodiment selector, the language dropdown and table →
  `orchestrate/README.md`; the engine default → `lib/engine/evaluate.ts`'s
  docblock; the untouched `configs` seam → a present-tense known-limit line in
  `src/plugins/study-lenses/README.md`; the SICP closure → the first Phase-0
  commit body; ceremony, one-instance ARs, hand-launched fan-out,
  lenses-as-live, the tag → process rulings whose home is every commit's
  settings line and body. Each moves in the increment that creates its home; the
  closing commit body enumerates what went where.
- End-state docs only: `README.md`, `DOCS.md`, `types.ts` describe what a thing
  IS, never where the work stands. Progress lives in the ledger and this
  directory.
- Do not inherit the posture of `.planning-handoffs/computational-thinking/`
  (AR-1 PAUSEd twice and never re-verified, AR-2/AR-5 never ran, ungoverned
  commits). Do not edit its files.
- Known governance defect, not yours to fix: `AGENTS.principal.md` names a `btw`
  skill that does not exist under `.claude/skills/`
  `[relayed: authoring session 2026-09-16]`.

## Baselines at authoring

A snapshot
`[relayed: authoring session 2026-09-16 — node scripts/repo-facts.mjs at 22:31Z]`,
superseded by your own `--refresh` run. HEAD moved to `56433e05` before this
brief was finished; the `lib/scheming/` session was still committing.

```text
node version vs engines: v20.11.0 vs engines ">=22.11.0" — BELOW the engines minimum
tsc errors: 9
  src/lib/embody/language-levels/just-enough-javascript/aithor/aithor.ts(99,11)
  src/lib/embody/language-levels/just-enough-javascript/aithor/aithor.ts(112,11)
  src/lib/embody/language-levels/just-enough-javascript/aithor/evals/tests/run-eval.browser.test.ts(788,4)
  src/lib/embody/language-levels/just-enough-javascript/aithor/evals/tests/run-eval.browser.test.ts(806,3)
  src/lib/embody/language-levels/just-enough-javascript/aithor/load-model.ts(87,8)
  src/lib/embody/language-levels/just-enough-javascript/aithor/tests/aithor.test.ts(26,3)
  src/lib/embody/language-levels/just-enough-javascript/aithor/tests/aithor.test.ts(60,4)
  src/lib/embody/language-levels/just-enough-javascript/aithor/tests/aithor.test.ts(82,4)
  src/lib/embody/language-levels/just-enough-javascript/aithor/tests/load-model.test.ts(22,27)
markdownlint errors (repo-wide): 8130   (a cache read; --refresh re-measures)
HEAD: 45e01e456dda298ac72bf489bfd3add5c25560f4   (56433e05 at last check)
foreign dirty files:
   D .planning-handoffs/spellme/PHASE1-WAVE-1-BRIEF.md   (and six more spellme briefs)
   M src/lib/study-lenses/lib/local-llm/tests/webllm-adapter.browser.test.ts
   M src/lib/study-lenses/lib/scheming/reading/tests/scan.test.ts   (scan.ts since committed)
  ?? .planning-handoffs/language-agnostic-study-lenses/
```

All nine tsc errors are foreign debt in the legacy `src/lib/embody/` tree; none
is this campaign's. Worker briefs cite these paths as the baseline outside which
zero new failures are allowed.

## Provenance

Decisions: the human, in the authoring session (2026-09-14 → 16), recorded in
`~/.claude/plans/read-through-src-lib-study-lenses-as-hidden-turtle.md` (the
authoring session's plan file — not a repo artifact). Measurements: three
independent context-free skeptic passes over 22 claims (HEAD `45e01e45`), then
two rounds of context-free validation of this brief (HEAD `751742c5`,
`1d260ecb`); this is the third draft with their must-fix findings applied. Prior
record: `RESUME.md` beside this file (tombstoned),
`computational-thinking/{LISP-LENSES-BANKED,TAKE-1-RULINGS}.md` (read, not
edited).
