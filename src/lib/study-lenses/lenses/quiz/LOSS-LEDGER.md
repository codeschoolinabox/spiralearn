# quiz — transport ledger

What this module's documents and oracle carry forward from the prior
architecture, and what did not survive. Every omission, reword and re-home is a
row with its reason: silent loss is a defect of the same severity as a failing
test, and "cleaner" is not a reason.

**Sources.** Three byte-frozen copies of the prior architecture's Phase-0 spec
at `.planning-handoffs/socratize-quiz-reenrichment/lens-ddd/quiz/` — `README.md`
(538 lines), `DOCS.md` (622), `types.COPY.ts` (231)
`[measured: wc -l, 2026-09-10]` — whose bodies are byte-identical to quarry
blobs `883e630b`, `fed50ec1` and `9075bc32`. The source tree and oracle are the
quarry itself at `src/lib/study-lenses--deprecated-architecture/lenses/quiz/`,
which is READ-ONLY.

**Citations are by heading and by test title, never by line number.** The quarry
was reflowed once under a sanctioned formatting sweep, so its line numbers have
already moved.

**Scope.** This ledger retires when the module's own documents are the only
account anyone needs — which is not while the port is in flight.

## Dispositions

Four, and every row that is not the first carries a reason.

- **TRANSPORT** — carried forward, wording intact or near enough that no claim
  changed.
- **RE-AUTHOR** — the claim survives, the wording does not, and the reason the
  wording changed is stated.
- **RE-HOME** — the content survives somewhere other than where it was.
- **DIE** — nothing survives, and the reason nothing survives is stated.

## The rationale essays

The prior `DOCS.md` carried **ten** essay-class sections
`[measured over the frozen copy, 2026-09-10: grep -cE '^## ' → 14; grep -cE '^## (Why|The per-arm)' → 10]`.
They are the part of the transport that cannot be re-derived, so each is
dispositioned individually.

| essay                                                                      | disposition                                           | reason                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Why this module exists                                                     | **RE-AUTHOR**                                         | The pedagogy transports. The slice narration dies to git history, and the open register's lens is now named `socratize` rather than the planned `ask`.                                                                                                                     |
| Why re-parse internally                                                    | **DIE, replaced**                                     | Its whole argument was that consuming the upstream parse needed a narrowing cast. The premise is gone: the classifier's own contract now names the projection as the caller's one-line boundary. Replaced by § What it reads.                                              |
| Why read-only un-colorized CodeMirror                                      | **SPLIT**                                             | The un-colorized half transports and is **promoted** from a design preference to a ruling (R-4a). The risk-retirement narration dies. The span-render fallback survives twice — as a future direction, and as the reason both anchor resolutions are editor-independent.   |
| Why the staged item.mode filter — decision 1, admit by gesture not by form | **RE-AUTHOR**                                         | Transports to README § What the panel admits. The per-increment widening narration dies to git history.                                                                                                                                                                    |
| Why the staged item.mode filter — decision 2, test rather than narrow      | **RE-AUTHOR**                                         | Transports to README § What the panel admits, in domain terms: admission keeps the whole heterogeneous kind, because narrowing to one gesture's shape at admission only forces a re-widening at the panel that must render all of them.                                    |
| Why dispatch on active-tab mode                                            | **TRANSPORT**                                         | The derivation argument and the heterogeneous-bundle argument are contract-independent. Its opening survey of three rejected models is process, and moves to the commit body.                                                                                              |
| Why unify the code-surface substrate                                       | **TRANSPORT** → README § Interaction contract, step 3 | The safety argument — a stray click must not become a graded, mark-setting answer on a surface where a click just picked — is the irreplaceable part, and it is carried in the contract rather than only in the twin. The account of what the first design did is process. |
| The per-arm construction note                                              | **TRANSPORT, WHOLE**                                  | Zero contract residue, and it is the only thing standing between this lens and a malformed verdict in normal play. It is the row this ledger exists to protect.                                                                                                            |
| Why define mastery types in Phase 0                                        | **DIE, one clause RE-HOMED**                          | Phase narration. Its one durable claim — the 0-to-1 accrual curve was ruled at a human gate over two named alternatives — becomes a dated parenthetical where the shape is declared.                                                                                       |
| Why bucketed progress density                                              | **TRANSPORT**                                         | The lossless-encoding argument and the colour-vision argument both stand unchanged.                                                                                                                                                                                        |
| Why the BlockCell/BlockModelCell homonym maps only at recommend()          | **DIE, RE-HOMED**                                     | The recommender's cell type does not exist in this tree. The forward guard survives as a glossary homonym entry pointing at the question family's own glossary, which is where the sibling port put the same guard.                                                        |

⚠ **The essay table is not the whole audit, and finding out why is the most
useful thing this ledger did.** The count above was produced by a heading-shaped
search, and that instrument is blind to rationale living anywhere but under a
`Why` heading — including the frozen `DOCS.md` § Structural constraints, **146
lines under a sub-heading** and the densest concentration of binding rules in
the pair. Every unenumerated loss the design review found came out of that one
blind spot. The section below is the second pass that blind spot made necessary.

## The structural constraints — the second pass

Enumerated per item over the frozen `DOCS.md` §§ Execution phases, Phase state
machine, Structural constraints and Out of scope, which the essay census could
not see. Most are architecture rather than domain model, so their home is
`DOCS.md`; naming the home here is what makes the transport checkable.

| constraint                                                                                                                                                                                   | disposition                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Display content renders safely** — framework-escaped text, never raw markup; the editor's own document model draws the program                                                             | **TRANSPORT** → README § UI structure, with the span-render caveat the prior architecture had no reason to add. Load-bearing rather than boilerplate: prompts are built from the learner's own source                         |
| **Position semantics** — half-open spans, a click on an end offset belongs to the next element, and the elements are non-overlapping                                                         | **TRANSPORT** → README § Interaction contract step 1. The non-overlap half is a precondition with no test pin upstream, which is why it is stated rather than assumed                                                         |
| **Per-gesture dispatch is a chain of narrowing guards, never a lookup table** — a table cannot narrow, so every handler would receive the whole kind                                         | **RE-AUTHOR** → DOCS § Structural constraints. Architecture, not domain model                                                                                                                                                 |
| **Memo outputs are read through refs inside the mount effect, never as effect dependencies** — "the classic scar" of this kind of lens; a re-derivation would destroy and rebuild the editor | **TRANSPORT** → DOCS § Structural constraints. The most implementation-consequential constraint in the pair                                                                                                                   |
| **The phase state machine is the authority on transitions**, distinct from the data-flow diagram                                                                                             | **TRANSPORT** → DOCS, as its own diagram beside the data flow                                                                                                                                                                 |
| **Nothing leaks past unmount** — the editor is destroyed by its own cleanup, the per-mount state is released                                                                                 | **TRANSPORT** → DOCS § Structural constraints                                                                                                                                                                                 |
| **The lens object's members return deep-frozen values**, and its whole surface is **synchronous**                                                                                            | **TRANSPORT** → DOCS § Structural constraints                                                                                                                                                                                 |
| **The question generator throws on input it cannot serve, so it is only ever called behind the gate**                                                                                        | **TRANSPORT** → DOCS § Structural constraints; the gate is a superset of its precondition                                                                                                                                     |
| **No branching on the program's text** — the lens renders it and discriminates only on the facts                                                                                             | **TRANSPORT** → DOCS § Structural constraints                                                                                                                                                                                 |
| **Two layers, and only the component imports React** — the pure layer knows nothing of the editor either                                                                                     | **DIE — region-owned.** The region contract states it for every lens, on the same ground as the row below. ⚠ Listed rather than omitted because omitting it was an inconsistency in this table's own standard, not a judgment |
| The `embodiment` parameter name in core signatures                                                                                                                                           | **DIE** — a naming convention the region owns, not this module                                                                                                                                                                |
| **Out of scope: JavaScript only**                                                                                                                                                            | **TRANSPORT** → DOCS § Out of scope. A multi-language surface is a package concern, never a lens's                                                                                                                            |
| `phase: 'source'`'s own justification — pedagogical target, not which facts are read; absent phase means panel-excluded                                                                      | **TRANSPORT** → README § The lens object. The region owns the general rule; the lens-specific application is this module's                                                                                                    |
| The staged count in the Confirm control's text content                                                                                                                                       | **TRANSPORT** → README § UI structure. It was a contract in the prior architecture and had been reduced to a wireframe note                                                                                                   |
| The bucket-boundary clause — if the accrual step changes the boundaries move with it and nothing else does; and why density beats an inline width the tests would have to parse              | **DIE** — the lossless-encoding argument carries the weight, and the rest is implementation                                                                                                                                   |

⚠ **The rows naming `DOCS.md` were this ledger's acceptance criteria for a
document that did not exist when they were written, and each has since been
confirmed landed**
`[measured 2026-09-10, flattened over DOCS.md: the narrowing-guard chain, the read-through-a-stable-reference scar, the transition diagram's authority, the no-leak-past-unmount rule, deep-frozen returns, the synchronous surface, generator-only-behind-the-gate, no-branching-on-the-program's-text, JavaScript-only, **and the data-flow diagram this list originally omitted** → 1 or more each]`.

⚠ **The first sweep of those criteria reported them all collected and was
wrong** — it missed this table's own data-flow row, and the sketch had gone on
to point at a diagram that existed in no repository file at all. The design
review caught it. **A ledger that certifies itself is the failure this ledger
exists to prevent**, and the note is kept rather than quietly corrected, because
the next person to run an acceptance sweep should know the first one passed
while an artifact was missing.

## Residue classes

Vocabulary and paths from the prior architecture that the end-state-docs
invariant forbids. Each is a rename rather than a loss, and each was swept
across every artifact rather than in the file where it was noticed.

| prior                                                                  | now                                                              |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `Snippet` · `status.parsed` · `raw.tokens` / `raw.ast` · `source.code` | `Embodiment` · the facts' stages · `facts.source.value`          |
| `LensModule` · `Component` · `LensProps` · `applicableTo`              | `Lens` · `main` · `LensProperties` · `applicability(facts)`      |
| `lib/quizzing`                                                         | `lib/questioning/quizzing`                                       |
| `lib/admitting` · `isJejCompliant`                                     | the language level's own validation                              |
| the planned `ask` lens                                                 | `socratize`                                                      |
| `../blanks/`                                                           | no counterpart — the citations die                               |
| `../README.md` § Three-tier classification                             | no counterpart — every tier reference dies                       |
| `../../orchestrate/lib/socratizing/types.ts`                           | `lib/questioning/types.ts` (the path was wrong even before)      |
| "Slice A" · "inc N" · "the campaign plan"                              | die — status belongs in a commit body, never in an end-state doc |

## Sections that died whole

- **§ Slice A scope** and **§ What this lens does NOT do (Slice A drops)** —
  both are phase narration by construction. What was durable in the second is
  now § Where this lens stops, which states boundaries rather than deferrals.
- **§ Two-layer module** — its file-by-file table is `DOCS.md` § Modules here,
  which is where this region puts it.
- **§ Dependencies (no install needed)** — an install note, not a contract.
- **§ Conventions inherited** — every clause either restates the region's own
  contract or restates something this document now says in its own voice.
- **§ Module ownership** (`DOCS.md`) — the region contract owns this.

## Claims that changed rather than moved

These are the rows a reviewer should read first: the prior architecture asserted
something this one contradicts.

| prior claim                                                                                                              | now                                                                                                        | why                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The gate is `status.parsed && isJejCompliant(embodiment)`, and "the load-bearing copy of the gate is in `build-quiz.ts`" | One gate, in `applicability(facts)`, consulting the language level's validation over projected facts       | The kind's totality rule makes the gate the whole refusal channel, so a second copy has no job.                                                                                                                                                                                                                                                       |
| The model builder returns `null` on a program it cannot serve                                                            | It throws on a precondition applicability has already excluded                                             | A branch that handled absence would be a dead branch no test can reach — the sibling lens's own recorded precedent.                                                                                                                                                                                                                                   |
| `main` renders a fallback notice with `role="alert"` for an unserviceable program                                        | No fallback arm exists                                                                                     | Totality: a lens that cannot serve is never offered.                                                                                                                                                                                                                                                                                                  |
| The model builder re-parses the source with Acorn — "the single re-parse site"                                           | The classified stream is projected from the facts                                                          | Ruled for this port; the classifier's contract names the projection.                                                                                                                                                                                                                                                                                  |
| Config resolution "lands with the first knob"                                                                            | `config` is present from the start                                                                         | The kind's props type makes the resolved configuration a required prop, so the prior "an absent config prop is harmless" reasoning has no referent.                                                                                                                                                                                                   |
| `recommend()` returns a frozen empty array                                                                               | `recommend` is absent                                                                                      | The optional field is omitted rather than implemented as an empty result — the region's own convention, and the recommender axis it targeted does not exist here.                                                                                                                                                                                     |
| Un-colorized is "the user's design choice"                                                                               | Un-colorized is a ruling, recorded as end-state fact                                                       | R-4a, ruled 2026-09-10.                                                                                                                                                                                                                                                                                                                               |
| The gate has two conditions                                                                                              | It has three — the projection assembles, the level admits this snippet type, and the level reports nothing | Level admission is two-axis and the prior architecture answered only one axis. The level admits modules only, and this lens's questions read exactly the facts a script changes. **Found by the design review; the prior architecture carried the same hole.**                                                                                        |
| The panel exists around the active question                                                                              | The tab list belongs to the pick, and renders whether or not a tab is selected on arrival                  | Otherwise a bundle carrying only code-gesture questions renders nothing at all and its tabs are unreachable. Unreachable today, contracted anyway.                                                                                                                                                                                                    |
| Picking is a click at a coordinate, and the only way in                                                                  | Every element is reachable and activatable **without a pointer**, in source order                          | Not a transport at all — an **addition**, ruled at the design gate 2026-09-10. The user twin raised it as a defect rather than a risk and escalated it to that gate for the reason that it is cheap in a contract and expensive after one. Recorded here because a reader comparing the two architectures will find a contract line with no ancestor. |
| `categories` "maps to" the upstream filter's field                                                                       | It is the **serializable projection** of that field, matching neither its shape nor its default            | The two are permanently unalignable — this kind's configuration admits no records — and oppositely defaulted: upstream passes what is unnamed, this allows only what is named. An intermediate revision of this port claimed they matched. They do not.                                                                                               |

## Promoted contracts

The campaign's transitional contracts spec tags **seven** clusters for this
module
`[measured: grep -nE '^## .*\[S[35]' over LIBRARY-CONTRACTS.md, filtered to S5 → 7, three of them shared with the sibling port, 2026-09-10]`.
Each is promoted into this module's own documents. Once every cluster is
promoted the spec retires — it was written to keep these from being orphaned,
and a promoted cluster is no longer orphanable.

| cluster                                                              | now lives in                                                   |
| -------------------------------------------------------------------- | -------------------------------------------------------------- |
| Mastery — two channels, monotonic, colour-free                       | README § Glossary · DOCS § Structural constraints              |
| Earned propagation — the consumer fold                               | README § Glossary "earned credit" · `types.ts`                 |
| Answer modes — never-auto-arm, the reset matrix, the editor posture  | README § Interaction contract · § UI structure                 |
| Co-anchoring isolation                                               | DOCS § Structural constraints                                  |
| The panel admits by gesture, never by form                           | README § What the panel admits · DOCS § Structural constraints |
| The language level's admission gate                                  | README § The lens object · DOCS § Decisions                    |
| Range grading pinned both directions; a malformed verdict is a no-op | README § Glossary "malformed"                                  |

## The oracle

The prior architecture's nine test files are this port's behavioural oracle:
they are transported rather than re-authored, because the behaviour they pin was
already tested and re-writing it from scratch would discard the pins rather than
honour them
`[measured: wc -l over the quarry tests/ → 2458 lines across 9 files, 2026-09-10]`.

Each transported file carries a three-line provenance header naming its source
path, its blob, and its rewire class. **A transported assertion that must change
is enumerated here by test title before it is touched.**

### § The gate rewire — the excised assertions, by title

**Eleven assertions and one file-header claim, and they die as one group rather
than as twelve deletions.** All of them pin the prior architecture's _second_
gate — a copy rendered as a surface — or the nothing-to-serve value that fed it.
The kind's totality rule makes the gate the whole refusal channel, so `main` has
no unserviceable state to render and there is nothing left for these to assert
against. See
[§ Claims that changed rather than moved](#claims-that-changed-rather-than-moved),
rows one to three.

**`component.test.tsx` — seven, across two describes.**

| describe                         | it                                                                     |
| -------------------------------- | ---------------------------------------------------------------------- |
| `unparseable snippet (fallback)` | `renders the data-lens="quiz" root (invariant holds in the fallback)`  |
| `unparseable snippet (fallback)` | `renders the data-quiz-fallback notice`                                |
| `unparseable snippet (fallback)` | `the fallback notice carries role="alert" (a11y live region)`          |
| `unparseable snippet (fallback)` | `mounts NO CodeMirror editor`                                          |
| `non-JEJ snippet (fallback)`     | `renders the data-quiz-fallback notice for parseable-but-non-JEJ code` |
| `non-JEJ snippet (fallback)`     | `the non-JEJ fallback notice carries role="alert"`                     |
| `non-JEJ snippet (fallback)`     | `mounts NO CodeMirror editor for non-JEJ code`                         |

Plus the file header's claim that the fallback is an end-state behaviour locked
by this file. ⚠ **The read-only pins in the same file survive untouched** — they
are the half that is genuinely still true, and they survive a future decision to
colorize as well.

**`build-quiz.test.ts` — four.**

| it                                                                        |
| ------------------------------------------------------------------------- |
| `returns null for an unparsed snippet (the status.parsed gate)`           |
| `returns null for parseable-but-non-JEJ code (the load-bearing JEJ gate)` |
| `returns null for a recorded validation failure (delegation proof)`       |
| `returns null when the source is genuinely unparseable`                   |

⚠ **A residue the excisions do not reach, flagged by the sketch review and owed
to Phase 1's **first** wave.** ⚠ An earlier revision of this line said wave 2,
which was true of the wave order at the Phase-0 gate and stopped being true when
the context-free handoff validation corrected it: the derivation's own oracle is
the only one with no cross-edge, so it leads rather than follows. The file's
_surviving_ assertions still read the derivation through the **nullable**
contract — an optional chain and an empty-array fallback on every call. Under a
derivation that throws, the optional chain is dead and the fallback makes at
least one assertion **vacuous**: a check that every admitted question anchors to
a classified element is trivially true over an empty result, with no non-empty
guard in front of it. So "the file's remaining assertions are untouched" is true
of their _titles_ and not of their bodies; the worker that un-stages this file
owes each one a re-read against the throwing contract, and a non-empty guard
where the fallback is removed.

⚠ **The fourth excision is the one worth pausing on.** It pinned the _internal
re-parse_ as defence in depth, and the re-parse is gone — the classified
elements are projected from the facts now, so there is no second parse to fail.
It dies with the re-parse rather than with the gate. The file's remaining
assertions, including the admit-by-gesture pin this module owes, keep their
**titles** — but their bodies do not: see the residue note above, which is what
they are owed against.

**`core.test.ts` — replaced wholesale rather than excised.** Its `applicableTo`
describe tested a gate that no longer exists in that shape, and its `recommend`
describe tested an empty-array result this lens now omits the field for. The
`config` describe's subject survives and its assertions are re-authored against
the new signature. The replacement is authored, not transported, and is the only
test file in this module that is.

## Navigation

- [`README.md`](./README.md) — what this lens is.
- [`DOCS.md`](./DOCS.md) — the architectural sketch and the decisions.
- The sibling port's ledger, whose form this one follows:
  [`../../lib/questioning/quizzing/LOSS-LEDGER.md`](../../lib/questioning/quizzing/LOSS-LEDGER.md).
