# HANDOFF — settlement mappers must read `haltOrigin` before shape-narrowing

One unit, for a fresh session. Repo:
`/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula`

> Written 2026-09-02 at HEAD `4caba21c` by the session that ran the Fable review
> HR-27 owed over the `'script'` axis's Phase 0. The human ruled
> `[relayed: AskUserQuestion answer, 2026-09-02 — "create a handoff for another session to update the existing evaluators"]`.
> Every number below was measured in that session; every one carries its re-run
> command — **run the command, do not trust the number**, because the evaluators
> tree had LIVE peer work in it when this was written.

## 0. Orient — read these first, in this order

1. Repo-root `CLAUDE.md` router → `AGENTS.principal.md` (model ids `fable`,
   `opus-5`) or `AGENTS.md`. Read whichever matches you.
2. `DEV.md § Shared-worktree git mechanics` — this tree is SHARED and busy;
   pathspec commits only; never `git add -A`. Do not trust any older brief's
   "exclusively yours" phrasing.
3. `src/lib/study-lenses/lib/engine/types.ts` — the JSDoc on
   `EngineSettlement.haltOrigin`, on `EngineHalt`, AND on `HaltPhase` (which
   carries HR-26's abstain rule and the three named residuals § 2 leans on; the
   whole contract this unit consumes, ~90 lines).
4. `src/lib/study-lenses/evaluators/run/map-settlement.ts` — end to end (~260
   lines).
5. Rulings of record:
   `git grep -n "HR-25\|HR-26" -- .planning-handoffs/evaluators-api-restoration/LOSS-LEDGER.md`.
   Cite, never re-litigate.

HEAD will have moved since this was written (it moved twice during the handoff's
own validation) — the mapper's history, not the HEAD pin, is what matters;
re-measure rather than stopping on the mismatch.

## 1. The defect, mechanically

The engine's settlement gained two things (HR-25, HR-26; encoded at
`lib/engine/types.ts` and committed at `b0525f13`):

- `haltOrigin?: 'worker' | 'engine'` — present exactly when `halt` is; says
  which SIDE authored the payload. `'engine'` means the creation gate refused
  the program on the thread and **the consumer's `serializeHalt` never ran**.
- `EngineHalt` — the engine's own payload shape,
  `{ name, message, phase?, line?, column? }`, exported, what `halt` IS whenever
  `haltOrigin` is `'engine'`.

The gate itself is NOT implemented yet — it lands with the `'script'` axis's
Phase 1, and it parses **both** the module goal and the script goal. The
`'module'` path is live in evaluators today, so when Phase 1 lands,
engine-origin halts become reachable through the existing evaluators with **no
code change on their side**.

`evaluators/run/map-settlement.ts` predates the field and never reads it
`[measured: git grep -c "haltOrigin" -- src/lib/study-lenses/evaluators/ → zero hits]`.
Its one narrowing site, `narrowHalt` (line ~221), destructures
`{ natural, errorName, message, trip, iterationCount, phase }` and requires
`natural: boolean` and `iterationCount: number`. An `EngineHalt` has none of
those, so it fails narrowing → `null` → falls through the mapper's steps 2–4 →
step 5, `unreachableOutcome`: a `console.warn` saying "This is a machinery
defect, not a learner error" and a result arm
`{ kind: 'defect', cause: 'unreachable-outcome' }`
`[read: run/map-settlement.ts:190-208, 221-241 — re-read; lines drift under live peer work]`.

## 2. Why the wrong arm is ALMOST right — the nuance that shapes the fix

Through `run`, a learner's unparseable program never reaches the engine:
`mapSettlement`'s `ast` parameter is "the facts' parsed root, gate-guaranteed"
`[read: run/map-settlement.ts JSDoc @param ast]` — the kind's own contract
requires parsed facts, and the engine receives the INSTRUMENTED source. So an
engine-origin halt arriving through `run` is genuinely an **instrumentation
defect** (the splice broke the code), and § 7.13 of
`.planning-handoffs/engine-script-axis/BRIEF.md` says exactly that: such a
failure "is an instrumentation defect, not a learner error."

So the DEFECT ARM is the right destination for `run` — but it must be **chosen
by a `haltOrigin` read, deliberately, with an honest cause and message**, never
reached by narrowing fallthrough. Today's message ("run received an engine
settlement it cannot map") is false — the `EngineHalt` is well-formed and typed;
the mapper simply predates it. And the arm's name, "unreachable", becomes a lie
the day the gate lands. Two further engine facts bound the work:

- HR-26: the gate **abstains** when acorn fails without a verdict, so an
  abstained program's genuine syntax error still arrives worker-side as an
  ordinary `haltOrigin: 'worker'` halt with `phase: 'evaluation'` — the existing
  narrowing path, unchanged.
- The discrimination is structural, never payload-shape sniffing —
  `engine/DOCS.md § Structural constraints` forbids shape inspection by name,
  and `haltOrigin` exists precisely so no consumer needs it (HR-25).

## 3. The task, as behavior (not implementation)

For every settlement mapper whose kind can pose an execution path the gate
parses — today that means **`'module'`** (`'script'` stays unrequestable while
`ExecutionAxis` is closed). A mapper whose kind poses only `'function'` can
never receive an engine-origin halt (the gate does not run on that path — the
`HaltPhase` JSDoc in `engine/types.ts` is the authority), and a DOCUMENTED
deliberate non-consult is a valid answer there, not a gap. For each in-scope
mapper:

1. Read `settlement.haltOrigin` structurally BEFORE any shape-narrowing of
   `settlement.halt`.
2. Route `haltOrigin: 'engine'` to a deliberate arm chosen by that evaluator's
   own vocabulary — for `run`, a defect-class arm with an honest message naming
   what happened (the engine's creation gate refused the instrumented source;
   `EngineHalt.line`/`column` are available and 1-based/0-based per acorn's
   convention, pinned in `engine/types.ts`). Whether that is the existing defect
   arm with a new cause, or a new arm, is the unit's design call inside its own
   kind's contract.
3. Keep each mapper's narrowing single-sited; `'worker'`-origin halts keep the
   existing path byte-identical.
4. Red test first, per increment: a test handing the mapper a settlement with
   `haltOrigin: 'engine'` and an `EngineHalt` payload must fail against today's
   code before the change, and the ZOMBIES cluster around it follows house
   testing rules (`DEV.md § Testing Strategy`). The example settlement to test
   against — pinned so the red fires at the right step: `outcome: 'errored'`
   (the engine's banked row _'settles errored when the parser refuses a
   module-goal program'_ in `lib/engine/tests/evaluate.test.ts` pins it), `halt`
   an `EngineHalt` such as
   `{ name: 'SyntaxError', message: 'Unexpected token (1:8)', phase: 'creation', line: 1, column: 8 }`,
   `haltOrigin: 'engine'`, **no `error` field** (a gate refusal is not an
   engine-made termination — the `EngineError` cause enum has no gate value),
   plus `durationMs: 0`, and call the mapper with `ioFlag: null` (a non-null
   flag preempts at its io step, the same misfire species). A mistaken `error`
   field makes the red fire at the mapper's engine-error step, so the eventual
   green would come through that path instead of the new `haltOrigin` read — red
   for the wrong reason, then green for the wrong reason.

**Discovery sweep — do not trust this file's inventory**:

```bash
# plain grep, NOT git grep — untracked peer files (§ 4) are invisible to git grep
grep -rn "narrowHalt\|settlement\.halt\|haltOrigin" src/lib/study-lenses/evaluators
```

Adjudicate every hit; a mapper this file does not name may exist by the time you
run.

## 4. The peer hazard — measure before you plan

When this was written, a peer session was ACTIVELY working in the region
`[measured 2026-09-02: git status --short -- src/lib/study-lenses/evaluators/ → M intercept/types.ts, M run/tests/run.browser.test.ts, ?? intercept/map-settlement.ts, ?? intercept/tests/map-settlement.test.ts, ?? lib/guarded-worker-base/build-halt-author.ts, ?? lib/guarded-worker-base/read-cap.ts]`.
The untracked `intercept/map-settlement.ts` is a SECOND settlement mapper — and
its in-flight author has ALREADY adjudicated this question, the other way: its
file-doc says the engine-authored halt is unreachable under intercept's
`'function'` axis and `haltOrigin` is "deliberately not consulted"
`[read: the untracked file, 2026-09-02 — re-read whatever version exists when you arrive]`.
That ground is defensible under § 3's scope rule (the gate never runs on
`'function'`). On arrival:

- Re-measure: `git status --short -- src/lib/study-lenses/evaluators/` and
  `git log --oneline -5 -- src/lib/study-lenses/evaluators/`. Note `git grep`
  cannot see untracked files — use plain `grep -rn` when sweeping a region with
  peer work in flight.
- Whatever its landed/untracked state, intercept's documented non-consult STANDS
  unless intercept's kind gains a gate-parsed execution path — do not "fix" a
  peer's recorded design position. If intercept ever poses `'module'` or
  `'script'`, its mapper enters § 3's scope at that moment; say so to the human
  rather than editing.
- Never edit or stage a peer's dirty or untracked file, in any case.

## 5. Scope boundaries

- **Out of scope**: `lib/engine/` in its entirety (the contract is settled —
  HR-25/HR-26 — and the axis campaign owns its Phase 1);
  `evaluators-deprecated/` (frozen); any peer-dirty or peer-untracked file.
- `ExecutionAxis` at `evaluators/types.ts:81` stays CLOSED with its tsc tripwire
  armed — this unit is about halts arriving on the LIVE `'module'` path, not
  about requesting `'script'`.
- Timing: the change is safe to land BEFORE the engine's gate exists —
  `haltOrigin` is optional, absent on every settlement today, so the new arm is
  simply unreachable until Phase 1 lands. Landing first is the point: the mapper
  stops being a blocked dependency of the axis.

## 6. Governance for the receiving session

- Work routing: software work · **twin-doc: the subject module's standing
  value** — `run`'s is `machine` `[measured: git log body of c2f857e2]`, and
  intercept's is ALSO `machine` (its Phase-0 commit `e2a49291` and
  `intercept/notional-machine.md`, tracked — an earlier draft of this handoff
  said `none` and was wrong); cite, never re-ask outside Phase 0 (human ruling
  2026-08-13). This is a correction inside an existing contract, NOT a Phase-0
  unit — unless the mapper's PUBLIC shape changes (a new exported arm kind in
  `run/types.ts` may qualify): then stop and surface before proceeding.
- **Ceremony is the human's for that session. Do NOT inherit HR-13** — it names
  the evaluators-api-restoration campaign, and this unit is its own. Ask the
  human at launch; if no answer comes, ship `ceremony: unset` in the settings
  line — the honest greppable gap `DEV.md § Work routing and ceremony`
  prescribes (there is no agent-suppliable default for this axis).
- ARs: invoke `ar-3` after the first failing test and `ar-4` after
  implementation, per the declared level; `ar-5` before the close. Never
  self-skip.
- Baselines to expect [measured 2026-09-02, re-measure on arrival]:
  `npx tsc --noEmit` → 13 errors, all in `embody/.../aithor` and
  `lib/local-llm`, none in `evaluators/run/`; a new one is yours. `cspell` is
  retired; its absence is not breakage. markdownlint runs FROM THE REPO ROOT
  with `--no-globs` or it invents MD013 errors.

## 7. Model guidance (for the human launching this)

Implementation against a settled contract with one design decision (which arm,
what cause vocabulary): **Opus 5 is the right tier**. Sonnet 5 is defensible if
the run is scoped to `run`'s mapper alone with the arm shape pre-decided by the
human. Note the inheritance cost either way: `ar-2` (if a contract change
triggers it) and `ar-5` carry no model pin and inherit the session's tier —
launching on Sonnet means the pre-merge review runs on Sonnet too.

---

## 8. Execution record and CORRECTIONS (2026-09-09/10)

This unit is executed. The commits below carry it, plus whichever one carries
this section when you read it — stated that way deliberately. A count written
into a file is stale the instant the next commit lands, and this section proved
it by being wrong three times in a row (two, then four, then five). The list
matters because a reader handed a short one reconstructs a different unit; the
FORM matters because a number here cannot stay true on its own:

- **`eb41fb9e`** — run's mapper
- **`812079fd`** — intercept's mapper
- **`99ddde0f`** — the REGION qualification (`evaluators/README.md`, `DOCS.md`,
  `types.ts`, and the region twin): the assumed-sound rule of 2026-08-12 gains
  its one carve-out, and `MachineryDefectKind` is widened at its owner. Omit
  this one and the region contract both mappers consume looks unchanged.
- **`a48bcf43`** — the `ar-1`/`ar-2`/`ar-5` findings, including the position
  decision below.
- **`b817da9c`** — `ar-5`'s second pass: the HR-26 inversion recorded below, the
  region twin's own carve-out, and the commit that first put this section in the
  repo. Omit it and a reader reconstructs a unit whose region twin still carries
  the unqualified assumed-sound rule and whose suites have no zero-column rows.

Commit bodies are immutable, so the corrections here are the record — read them
WITH those bodies, never instead of them.

### Corrections to `eb41fb9e`'s body

- **A `[measured:]` tag is false at the anchor it names.** The body opens with
  `[measured: git grep -c "haltOrigin" -- src/lib/study-lenses/evaluators/ at the campaign's start -> zero hits]`.
  At the campaign baseline `23008809` that command returns **four hits across
  three files**
  `[measured 2026-09-10: git grep -c "haltOrigin" 23008809 -- src/lib/study-lenses/evaluators/ → intercept/DOCS.md:1, intercept/map-settlement.ts:2, intercept/tests/create-intercept-handle.test.ts:1]`.
  Zero was true only at the HANDOFF's HEAD `4caba21c`, when
  `intercept/map-settlement.ts` was still untracked and therefore invisible to
  `git grep` — the exact trap § 3 of this file warns about. The tag should have
  read `[relayed: this handoff, measured 2026-09-02 at 4caba21c]`. A relayed
  number was re-published under a fresh measurement anchor, and that zero is
  what hid intercept's pre-existing `haltOrigin` prose, which increment 2 then
  had to overturn.
- **The suite baseline is one too high.** The body says "Suite 41 -> 61 rows".
  The destination is right; the baseline is **40** [measured 2026-09-10: 38 test
  blocks at eb41fb9e^, plus one three-case it.each = 40; the post-change 61
  reproduces against the runner]. The `it.each` header was counted once AND its
  cases added.
- **"the two `'unreachable-outcome'` sites in `create-run-handle.ts`" is one
  site.**
  `[measured 2026-09-10: grep -n "cause: 'unreachable-outcome'" run/create-run-handle.ts → one hit]`.
  The file has two fallback THUNKS, only one of which carries the cause. The
  adjudication itself stands: neither thunk receives an `EngineSettlement`, so
  neither can read an origin.

### Corrections to `812079fd`'s body

- **The suite baseline is one too high**, same arithmetic. The body says "Suite
  73 -> 97 rows"; the baseline is **72** [measured 2026-09-10: 70 test blocks at
  812079fd^, plus one three-case it.each].

### Standing rulings, so a later reader need not re-derive them

The rulings this unit ran under are recorded in the commit bodies as R-1…R-5. In
brief: the existing `'defect'` arm gains a new cause rather than a new outcome
arm; both mappers are in scope; `ceremony: full`; the cause names the EVENT and
never instrumentation BLAME; and the spelling is `'posed-source-refused'`. R-4
is cited in-tree in four places; R-1 and R-5 have no dated in-tree
parenthetical, their homes being the union shape and the literal itself.

**R-4 was amended the next day and the amendment is the operative state.** As
first taken (2026-09-09) it said the region's assumed-sound ruling was NOT
superseded. On 2026-09-10, after `ar-1` and `ar-2` independently found that the
arm contradicted that rule, the human ruled to QUALIFY it at the region rather
than change the arm: the exception is "except where the learner-facing arm
cannot be filled", and it landed in `99ddde0f`. A reader consulting this section
to avoid re-deriving the question needs the amendment, not the first form.

Two further rulings, both 2026-09-10: carry the refusal's position structurally
as `PosedPosition` rather than leaving it inside a quoted parser message (HR-25
had rejected discarding it, and the original arm inverted the ruling it cited);
and run `ar-1`/`ar-2` rather than declaring them `n/a`, `ceremony: full` naming
them and neither having fired.

**§ 4 of this file is SUPERSEDED.** It instructed the receiving session that
intercept's documented `haltOrigin` non-consult stands and not to "fix a peer's
recorded design position". That instruction rested on a premise measured false —
intercept is level-blind and serves both execution axes — and § 4's own escape
clause anticipated the case. The human ruled intercept into scope. Cite the
ruling; do not re-derive it from § 4.

### What remains true and unverified

The engine's creation gate is still unimplemented and no production code writes
`haltOrigin`, so both arms are unreached and neither has run against a real
refusal. Any drift between the gate's eventual output and the shape these seams
narrow stays invisible until the `'script'` axis campaign's Phase 1 un-skips its
rows.

### A third correction, to `a48bcf43`'s body and to `99ddde0f`'s settings line

- `a48bcf43`'s body says the narrowing "returns `null` for the abstain case the
  machinery documents as reachable". That inverts HR-26. An undecided parse
  authors NO engine record and the run proceeds to the worker as though the path
  were ungated, so the abstain rule routes the undecided AWAY from that arm
  rather than into it; and `line`/`column` are optional on the engine's record
  for the WORKER-side default author, whose records carry `haltOrigin: 'worker'`
  and never reach the arm. The `null` is defensive — a total narrowing must
  answer for an absent optional — and both mappers' comments now say so. Caught
  by `ar-5`, one round after `ar-1` caught the same species on HR-25.
- `99ddde0f`'s settings line says "this commit touches the region, whose own
  twin is unchanged". That was wrong: `evaluators/notional-machine.md` carried
  the unqualified 2026-08-12 rule in two places and needed the carve-out. It is
  qualified now.

### The pattern, for whoever takes the deferred work

Every fix round in this unit introduced a defect in its own new prose — six
rounds, every one in the paragraph AROUND text a reviewer had quoted. Twice the
defect was a RULING cited for the opposite of what it says (HR-25, then HR-26);
twice it was a TERM used in a sense the same changeset had just redefined. Three
instruments, all cheap, in the order they earned their place:

1. Re-read the whole paragraph around each edit, not the quoted line.
2. Before committing a sentence that cites a ruling, open the ruling and read
   the sentence it actually contains.
3. When a changeset redefines a term or re-scopes a rule, SWEEP THE CORPUS for
   it and adjudicate every hit — this is the only one of the three that does not
   depend on remembering to look.

Instrument 3 has two failure modes, and this unit hit both in the round that
adopted it. A naive `grep` missed a phrase prettier had WRAPPED across a line
break, and a case-sensitive pattern missed a bullet beginning with the word. The
form is DEV.md § Sourced claims' flatten-first rule, with one correction this
unit had to measure: a flattened file is ONE line, so `grep -n` is vacuous and a
single hit prints the whole file — 34,952 bytes here. Bounded extraction does
not rescue it either; `grep -oE "[^.]{0,90}PATTERN[^.]{0,90}"` exceeds this
repo's ugrep complexity limit. What is actually adjudicable, and therefore what
this section publishes, is the form that was run:

```bash
python3 - <<'SWEEP'
import re, pathlib
pat = re.compile(r'PATTERN', re.I)
for f in pathlib.Path('DIRECTORY').rglob('*.md'):
    flat = re.sub(r'\s+', ' ', f.read_text(encoding='utf-8'))
    for m in pat.finditer(flat):
        print(f"{f}: ...{flat[max(0, m.start() - 70):m.end() + 70]}...")
SWEEP
```

Run that way over the two rules this unit re-scoped, it found a false claim in a
test-file comment that six review rounds had never opened, and it prints enough
context around each hit to adjudicate without opening the file.

Deferred, with homes rather than dropped: reporting the refusal in the learner's
own coordinates on intercept (its assembly site already builds a per-line delta
table across the guard splice; extending it across the wrap is its own
increment) — recorded in `intercept/DOCS.md § Out of scope`; and `ar-2`'s §
Decisions / § Out of scope restructuring plus its data-flow label work.
