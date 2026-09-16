# orchestrate ux — MOTHBALLED 2026-09-16

**This file is the ONLY resumption pointer for this campaign.** Two
home-directory plan files were merged into it and tombstoned; see § Loss ledger.
If you are resuming this work, read this file first and completely, then run §
Wake-up checklist before touching anything.

**Nothing here is running. No dev server, no watcher, no background job belongs
to this campaign.** Assume the machine is cold.

---

## The resumption prompt (paste into a fresh session, strongest tier)

Copy this verbatim as the new session's first message. **Use the strongest
available tier**: an **AR-5 is owed** at Phase 2 and `ar-5` carries no
frontmatter pin, so it inherits whatever the session runs on; and the open
accessible-name blocker (§ 3.3 item 2) is a design question rather than a
mechanical one. The per-increment TDD that remains is post-gate work and would
ride a cheaper tier happily — the reviews and the blocker are what set the
floor.

```text
Resume the MOTHBALLED orchestrate-ux campaign in
/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula

Read, in order: the repo-root CLAUDE.md router -> whichever governance file it
names for your model id, in full -> .planning-handoffs/orchestrate-ux/MOTHBALL.md,
completely. Then run ITS section 4.1 WAKE-UP CHECKLIST before touching any file.

Months may have passed. Every number in that file's PART 2 is a dated baseline,
not a fact - re-measure per the checklist. Peers share this worktree and wrote
into this campaign's pathspec THREE TIMES during the mothball itself, once
between a git add and its git commit. Check git status over the campaign paths
before every git add, and stage EXPLICIT FILES whenever anything there is not
yours.

Do NOT resume from ~/.claude/plans (both tombstoned), from the campaign memory
(a pointer only), or from RESUME.md's live block (frozen at Phase 0 and it
contradicts everything after it - only the six sections that file's section 4.3
locates still bind, and there are two stale sections that look live).

The FIRST thing you hit is a human gate, and the document says so: R3's
ceremony - PIN or FOLD - is mine to decide. Present it; never take it. Eleven
human rulings R-AO through R-AY bind and are never re-litigated.
```

## FOR THE HUMAN — re-orientation, because you will be cold too

You are revamping `src/lib/study-lenses/orchestrate/`, the one component the
host mounts. Its internals were already built and covered. **Its interface was
never designed** — you ruled that the existing DOM, tests and UX were "quick
hacks so I could eyeball the plumbing — scaffolding, not contract."

Phase 0 designed the replacement and you approved it: **the Rail**, the
lifecycle drawn as the machine's own conveyor. A line carries one **station**
per phase in the machine's fixed order. A station is `openable` (something fits
it — it has a disclosure control, a kit count, and a **tray** of lenses), `bare`
(reachable, nothing fits — a mid-line dot), or `waiting` (barred — it draws
`not reached`). The **barring edge** is drawn _between_ two stations, never on
one. Beneath the line sits **the caption**: the cause wherever an edge is drawn,
else a count of empty phases, else nothing.

**The state of play.** Phase 0 wrote four test files and committed them
**skipped** — they are the contract. Phase 1 un-skips them one ZOMBIES cluster
at a time. Three of the four units are finished. The fourth, the React component
itself, is **2 of 7 clusters in**. After it come two more increments you hold
gates on: **A** mounts the rail (and you must replay sixteen browser checkpoints
before it commits), and **B** deletes the old strip (and stops for your approval
because it reaches outside the campaign's files).

**Nothing is pushed.** Everything is local commits on `main`.

**The one thing to know about how this campaign works.** Its recurring,
expensive defect is an implementation keyed to its own fixtures' accidents —
code that passes the whole suite and is wrong on a legal input. There are now
**seven measured instances**. Every increment therefore mutation-tests: change
the implementation deliberately, watch a test fail, restore byte-identical.
Mutants that survive are **declared** in the commit body rather than left to
read as coverage.

---

# PART 1 — DURABLE

Nothing in this part has a shelf life. It is rulings, SHAs, contracts and
rationale.

## 1.1 The contract — do not redesign, do not rewrite

| what                                         | where                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------- |
| Domain model                                 | `src/lib/study-lenses/orchestrate/rail/README.md`                            |
| Architectural sketch + Mermaid data flow     | `src/lib/study-lenses/orchestrate/rail/DOCS.md`                              |
| Props and the one intent                     | `src/lib/study-lenses/orchestrate/rail/types.ts`                             |
| Station / Caption / TrayEntry vocabulary     | `src/lib/study-lenses/orchestrate/types.ts`                                  |
| Every learner-facing string                  | `src/lib/study-lenses/orchestrate/display-labels.ts`                         |
| The twin (`twin-doc: user`), three documents | `src/lib/study-lenses/orchestrate/ux/{personas,user-journeys,wireframes}.md` |

**Settled tests are contract and are NOT rewritten.** Only ADDITIVE tests are
authorised. **Three** narrow exceptions are ruled and all three are recorded:
**R-AV** (type-only hardening of settled test-support helpers), **R-AY**
(matcher arguments added in place to bare `.toThrow()` assertions, on R-AT's
minimal-strengthening limit), and **two settled test TITLES changed in range** —
one under R-AW item 3 at `49c2b956`, one under R-AT at `c2c4d1b6`, each
enumerated in its own commit's loss ledger. ⚠ An earlier framing said "only
additive tests and matcher arguments" and **understated it by two**; `ar-5`
caught that. The record was complete; the summary of it was not.

## 1.2 The rulings register — pointer, not a copy

**Eleven human rulings `R-AO` … `R-AY` bind Phase 1.** They live durably in
`.planning-handoffs/orchestrate-ux/DECISIONS.md`, in the section **"Rulings
taken 2026-09-04 onward — Phase 1's opening gates"**. Find it with:

```bash
grep -n "Rulings taken 2026-09-04 onward" .planning-handoffs/orchestrate-ux/DECISIONS.md
```

**Never re-litigate them.** The five that shape the work still ahead:

- **R-AP** — the Phase-1 increment unit is one ZOMBIES cluster, not one test. A
  ceremony ruling, and ceremony is the human's alone.
- **R-AU** — a cluster that comes up GREEN the moment it is un-skipped has no
  red phase, so `ar-3` fires ONCE over it as a test-strategy review, **AR-4 is
  `n/a`**, and it commits as a pin whose implementation diff is empty.
- **R-AX** — a no-red cluster may FOLD into its neighbour. ⚠ **As written the
  ruling is scoped to two named clusters in `derive-caption.test.ts`**; reading
  it as a general licence is an INFERENCE, not the ruling. Put it to the human.
- **R-AR** — the sixteen 🔍 sandbox checkpoints **BLOCK increment A's commit**.
- **R-AS** — increment B's pathspec widening is **not** pre-authorised; the
  agent stops and re-asks.

⚠ **The ruling COUNT is coupled across four sites in that one section** and has
been wrong twice in this campaign's history: the dated parenthetical, the prose
count, **the provenance breakdown ("Three … two … the remaining N", which SUMS
to the total)**, and the table itself. If you add a ruling, move all four. A
census that reads the table and the prose above it and stops is not a census.

## 1.3 What is built, and what remains

| unit                                       | tests                                  | state                                                  |
| ------------------------------------------ | -------------------------------------- | ------------------------------------------------------ |
| `orchestrate/tests/display-labels.test.ts` | 33                                     | **complete**                                           |
| `rail/derive-stations.ts`                  | 32                                     | **complete**                                           |
| `rail/derive-caption.ts`                   | 33                                     | **complete, zero skips**                               |
| `rail/index.tsx`                           | 33                                     | **R1 + R2 of 7 clusters done; 13 tests still skipped** |
| increment **A** — mount                    | 45 coupled top-component tests touched | not started                                            |
| increment **B** — retire `phases-panel/`   | −18                                    | not started                                            |

## 1.4 The campaign's commit trail

Baseline for AR-5, recorded at the Phase-1 plan's approval: **`a24231db`**.

The 30 campaign-scoped commits since that baseline, newest first — recover any
body with `git show -s --format=%B <sha>`:

```text
bba0632b  ⚠ FOREIGN but campaign-scoped — a peer removing an orphaned module
866db1b9  ★  THIS MOTHBALL as you are reading it (round-2 validation fixes)
9d304f84  ★  round-1 validation fixes
d5d1f372  ★  the mothball document's first commit
7fa0cc13  ★  AR-5's two BLOCKERs discharged; two wrong counts corrected forward
5d58aa60  ⚠ FOREIGN but campaign-scoped — a peer's parse-facts→lib/distilling move
a60c4ac1  R2  one station per given station, each drawn as what it stands
1e9bbbc7  R1  the rail draws a line and, handed no stations, draws none
fd34b47b  C   six assertions that knew a throw happened now know which throw
dfd38eb4  C   RULING R-AY recorded
d27466e2  C7  freeze only what it built; hand the cause back unrebuilt
25823054  C6  a cause naming a stage nothing barred is a defect
b65080ff  C5  the two arms pinned to their exact key sets
ce4dee09  C   RULING R-AX recorded
0dfb25df  C4  the cause arm, chosen before any count is taken
29dd64ef  ⚠ FOREIGN but campaign-scoped — cspell-pragma cleanup, not this campaign's
982e4449  C3  the count counts wherever the bare stations stand
4b1f5f91  doc the fix round shipped four wrong figures
6c0a52a7  doc a handoff that told the next agent to hunt a red phase that does not exist
1ed5dc8a  C2  the count line reads how many phases stand bare
49c2b956  doc the two inputs the rail's diagram deliberately omits
89363ca9  C1  the caption holds nothing when every phase is served
52984a71  S7  the tray is frozen to its leaves — derive-stations complete
7fa80325  S6  the roster composition is ENFORCED rather than demonstrated
71a01bac  S5  all three station arms pin their own key set
5519ccd5  S4  a barred phase stands waiting even when a lens fits it
b8450f63  S3  two mutants that passed all 21 tests now die
ad0eb633  S2  a phase with a fitting lens stands openable
4f57f8bf  S1  every station stands bare when nothing fits any phase
c2c4d1b6  0   the display labels are pinned by a live suite
```

**The commit bodies are the campaign's real record.** They carry
`[measured:]`/`[read:]`/`[relayed:]` tags, loss ledgers, per-file checkpoint
results, full mutation tables with named killers, and each AR verdict with every
concern answered. A cold reader should read `a60c4ac1`, `25823054` and
`b65080ff` first — they are the most complete.

## 1.5 The AR trail

Every increment ran `ar-3` before implementation and `ar-4` after, except R-AU
pins where AR-4 is `n/a` by ruling. Verdicts worth carrying:

- **R2's `ar-3` returned PAUSE** — five blockers. The human ruled all five in.
  Its central finding is § 1.6 below.
- **R2's `ar-4` returned CONSIDER**, and caught two real defects: an untested
  rendered value, and a JSX whitespace fact I had backwards.
- **The C-lane's R-AY fix round was re-verified by the reviewer that raised it
  and returned PROCEED with zero findings** — the first fix round in this
  campaign to introduce none, against a measured signature of 3-of-10 → 4-of-9 →
  5-of-8 → 6-of-8 new defects per round.
- **AR-5 ran early, out of trigger, at the mothball boundary** by the human's
  explicit choice, over `a24231db..HEAD` scoped to the campaign — see § 3.5 for
  its verdict and what was done about it.

## 1.6 ⭐⭐ The finding that governs every remaining cluster

**`rail/tests/index.test.tsx` IS the complete Phase-0 ZOMBIES decomposition** —
seven clusters, nothing after Simple. Therefore **"defer it to a later
increment" is FALSE: there is no later increment.**

R2's `ar-3` PAUSEd on exactly this. Four values that increment introduced — the
kit count, the tray heading, the `waiting` word, the standings array — were each
asserted from exactly one angle, permanently, and were hardcodable forever.

⚠ **R-AT does NOT license deferring them.** R-AT is scoped to "increment 0" and
to not rewriting "seven tests inside a Phase-0-gated file"; it protects an
ALREADY-GREEN shipped file from fix-round churn. A cluster that is not yet green
has nothing to destabilise. **Apply this test at R3, R4, R5, R6 and R7.**

The evidence it was real: **seven of R2's thirteen mutants had exactly ONE
killer**, and six of those killers were tests `ar-3` demanded or the human ruled
in.

## 1.7 What the R-lane has settled — do not re-derive

- **The tray container is ALWAYS MOUNTED and `hidden` when closed; only the
  `data-station-tray` marker is conditional.** Three settled tests force this
  jointly: entries are clicked with no control pressed (so they exist at mount,
  inside their station); the first `[data-station-tray]` must be the _opened_
  one when two stations are openable; and a click must _produce_ a tray (so
  trays are closed at mount).
- **The disclosure control TOGGLES** — pressing an open station's control closes
  its tray. **The human's call**, taken at R2's PAUSE gate; nothing in the suite
  forced it, and it is now pinned by a double-press test.
- **State is a single slot**, `LifecyclePhaseName | null`, not a set — so at
  most one tray is open and `querySelector('[data-station-tray]')` is
  unambiguous by construction.
- **The caption is a SIBLING of the line, not a descendant** — a choice,
  recorded in the component's JSDoc, because `compareDocumentPosition`'s
  FOLLOWING bit is set for a descendant too. **Nothing pins it yet; see § 3.2.**
- **There is no root element of the rail's own.** The host already provides the
  element a posture dims: `orchestrate/index.tsx` wraps this surface's mount
  point in a `data-maskable` container that holds nothing else.
- **`StationBody` is guard-first**, not nested ternaries —
  `sonarjs/no-nested-conditional` is `error` and fires at the lint step, _after_
  the tests are green.

## 1.7b The element tree, as built

This is what `rail/index.tsx` renders today (R1 + R2), and the shape R3–R7
complete. Bracketed nodes are conditional; nothing below the line exists yet.

```text
div  data-rail                        ← THE LINE. There is no root above it.
└── per station, IN THE GIVEN ORDER:
    ├── [ span data-barring-edge ]    ← NOT BUILT (R4) — before the FIRST waiting
    │                                   station, when its index > 0
    └── div  data-station="<phase>"  data-station-standing="<standing>"
        ├── span                      ← the SHORT label, on EVERY standing
        ├── [ span data-station-occupant ]   ← NOT BUILT (R5)
        └── one of three standing bodies:
            ├─ openable: button data-station-tray-control aria-expanded
            │              └ span(aria-hidden){'▾ '} + span{tray.length}
            │            div [data-station-tray] hidden={!disclosed}
            │              ├ span ← ONE template literal: trayHeading + FULL label
            │              └ button data-tray-entry="<lens>" per entry,
            │                       drawing the entry's CARRIED label
            │                       ⚠ NO onClick yet — the intent lands at R5
            ├─ bare:     span(aria-hidden) ·
            │            [ span data-station-reason ]  ← NOT BUILT (R6)
            └─ waiting:  span ← standingWaiting ('not reached')

[ div data-caption ]                  ← NOT BUILT (R4). A SIBLING of the line,
    ├─ count: span data-caption-count    absent entirely when the caption holds
    └─ cause: div  data-caption-cause    nothing
        ├ framing + the machine's own message
        └ the unreached count — the cause arm's SECOND row
```

Helpers, in newspaper order below the default export: `Rail` → `RailStation` →
`StationBody` → `StationTray`. **A sub-component written as
`const Foo = () => …` above main fires `local/newspaper-order`'s
`constAboveMain`.** Helper prop types are inline object literals in the
parameter position, never new entries in `rail/types.ts`, which is contract
surface.

⚠ **The visually-hidden reason (R6) has NO precedent anywhere in this repo** —
no helper, no class, no CSS rule, and the region carries zero stylesheets. It
must NOT use `hidden` or `display:none`: both remove it from the accessibility
tree, and it exists to be SPOKEN. A clip-based inline style object is the only
house-consistent mechanism.

## 1.8 Traps this campaign has already paid for

Each of these cost real time. They are written here so nobody buys them twice.

1. **JSX REMOVES newline-adjacent whitespace — it does not collapse it to a
   space.** Two sibling spans on two lines render with NO separator. Measured
   through this repo's own `@babel/preset-react`. Give a glyph its own trailing
   space inside its span.
2. **`expect(x?.closest('[hidden]')).not.toBeNull()` PASSES when `x` is
   missing** — `undefined !== null`, and `toBeNull` is `obj === null`. Use a
   scoped selector instead. This exact test was written, and would have silently
   passed on the implementation it existed to catch.
3. **`@typescript-eslint/no-non-null-assertion` is `error`** in this zone. To
   obtain a clickable element without `!` and without an inline `if`, use a
   module-level test-support helper that throws — the region's own precedent is
   `level-ui/tests/index.test.tsx`'s `openList`. `DEV.md` § Minimal Logic in
   Tests targets the `it`, so an `if` inside a helper is legitimate.
4. **`hidden` does NOT stop `fireEvent.click` on a descendant** — measured at
   three layers: RTL's `fireEvent` is `element.dispatchEvent` with no visibility
   check; React suppresses handlers only for `disabled` on form controls; jsdom
   does no hit testing. ⚠ **The inverse IS a trap — `disabled` would be
   swallowed, by React. Never `disabled` on a tray entry.**
5. **`'ways to study the Tokens · spelling'` spans two independently-sourced
   strings.** `trayHeading` has NO trailing space. Prettier runs at commit, so a
   two-element form is right until the first reflow. **One template literal, one
   element.**
6. **A reviewer's proposed FIX FORM is a hypothesis, exactly like its values.**
   Two of `ar-3`'s proposed fixes were not writable under this repo's lint. So
   is a reviewer's _premise_: one judged an overfit "not fixable additively" on
   reasoning that a fixture needed `empty === 0`; a fixture at `empty === 1`
   closed it.
7. **Mutate the thing you meant to mutate.** A re-run of a relocation mutant
   accidentally _deleted_ the guard instead, measured a different mutant, and
   appeared to overturn a declared green.
8. **`markdownlint` MD056 catches what an eye does not**: an unescaped `|`
   inside a markdown table cell splits it into extra columns and the rest of the
   row is **silently dropped from the rendered table** while the source looks
   complete. Escape pipes in table cells.
9. **A wrong claim nearly reached an immutable commit body** — "killed by 5
   tests, all added"; one of the five was settled. It was caught because `ar-4`
   failed to reconstruct the row and said so rather than accepting it.
10. **`main` has no upstream CONFIGURED**, so `@{u}..HEAD` _fails_ rather than
    lying. `origin/main` exists as a REF. **The campaign SHA list is NOT the
    push size** — it counts from the campaign's own baseline, most of which is
    already on the remote.

## 1.9 ⛔ Declared greens — mutants that survive on purpose

⚠ **The ids are the campaign's own and they have gaps: G3, G4 and G5 are absent
because they were KILLED** — G3 and G4 by tests added at the C-lane's pin, G5 by
the matchers R-AY authorised. They survive only in commit bodies. What follows
is what still survives at HEAD.

Do not re-propose these as findings; each was measured and has a recorded
reason.

| id  | mutant                                                                   | why it survives                                                                                                                                                                                                |
| --- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | `unreached` derived as a SPAN rather than a count                        | every `waiting` run is a contiguous suffix by contract; no LEGAL input distinguishes them, and the invariant is covered a layer down in `embody/tests/derive-accessibility.test.ts`                            |
| G2  | `Object.freeze` substituted for `freezeInPlace` on the flat caption arms | nothing for a deep freeze to reach that a shallow one does not                                                                                                                                                 |
| G6  | `empty` counting `standing !== 'openable'`                               | only ever computed when zero stations wait, where the predicates coincide — a real cost of C4's ordering                                                                                                       |
| N6  | C6's coherence guard relocated below the `empty` binding                 | no test enforces the placement; it is held by a compile-time effect and by C4's ordering rule                                                                                                                  |
| —   | **the kit-count glyph entirely — presence AND separator**                | no test mentions `▾` at all, so deleting the whole span passes all 33. ⚠ **No 🔍 T-row observes it either** — T16 reads the TRAY's text, not the control's glyph — so it is unpinned by test AND by checkpoint |

## 1.10 Loss ledger — what was absorbed into this file

Two home-directory plan files were merged here and tombstoned in place. Neither
was in the repository, so neither is recoverable by `git show`; both tombstones
name this file as the survivor.

| source                                                                           | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `~/.claude/plans/continue-phase-1-of-validated-pizza.md` (the R-lane plan)       | **ABSORBED-VERBATIM** — its element tree → § 1.7b; its lane diagnostic → § 2.2; its overfit list → § 3.1; its per-increment checklist → § 4.1; its FLAGs → § 3.3; its traps → § 1.8. **ADAPTED**: every measured number moved into PART 2 and gained a date. **DROPPED-AS-DISCHARGED**: the R1 and R2 increment recipes, whose work is committed at `1e9bbbc7` and `a60c4ac1` and whose rationale is in those bodies.                                     |
| `~/.claude/plans/open-phase-1-of-optimized-hoare.md` (the original Phase-1 plan) | **ABSORBED-VERBATIM**: the AR-5 baseline `a24231db` → § 1.4; increments A and B → § 3.4; the 45-test coupling figure → § 3.4. **ADAPTED**: its nine traps, deduplicated against experience, → § 1.8. **DROPPED-AS-DISCHARGED**: the S-lane and C-lane increment sequences (all committed); its "TWO BLOCKERS BANKED" section (both discharged, at `0dfb25df` and `fd34b47b`); its ruling counts, superseded by DECISIONS.md which is the count of record. |

**Not pruned, deliberately**: `.planning-handoffs/orchestrate-ux/DECISIONS.md`
is the rulings register and the count of record.
`.planning-handoffs/orchestrate-ux/RESUME.md` is mostly archive but carries
**six still-live sections** that bind increments A and B — see § 4.3. Both stay.

---

# PART 2 — VOLATILE

## 2.1 The baselines

⚠ **Every number in this part is a BASELINE MEASURED 2026-09-16, not a fact.**

⛔ **AND THE BASELINES MOVED WHILE THIS PART WAS BEING WRITTEN.** Two peer
commits landed during the mothball itself — one of them between a `git add` and
its `git commit`, putting a wrong count into an immutable body one paragraph
after that body warned about the race. **This is not an anecdote; it is the
operating condition.** Re-measure everything, every time. Months will have
passed. Peers share this worktree. **Re-measure all of it before you trust any
of it** — § 4.1 tells you how.

| what                              | value at 2026-09-16                                                                                                                                                                                                     |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HEAD (whole repo)                 | `5d58aa60` — **moved 5× in the final hour; expect it to have moved a great deal**                                                                                                                                       |
| campaign SHA list                 | **152**. ⚠ It moved **three times while this document was being written** — 149 → 150 → 152 — twice by peers, once between a `git add` and its `git commit`. Re-measure; never carry it                                 |
| campaign tip                      | `a60c4ac1`                                                                                                                                                                                                              |
| `rail/tests/index.test.tsx`       | **20 passed \| 13 skipped (33)**                                                                                                                                                                                        |
| region suite                      | **28 files, 740 passed \| 13 skipped (753)**. ⚠ Was 29/758/771 hours earlier; a peer deleted an orphaned module (`bba0632b`) and the baseline moved under this document. The 13 skips are the rail's and are unaffected |
| `npx tsc --noEmit`                | **9**, ALL foreign, ALL under `src/lib/embody/language-levels/just-enough-javascript/aithor/`, **0 under `orchestrate/`**. It read 13 → 11 → 9 across this campaign as peers fixed unrelated modules                    |
| unpushed vs the `origin/main` REF | **170** total, **17** campaign-scoped. `origin/main` was at `c2ec49b9` (2026-09-06) and was NOT fetched                                                                                                                 |
| node                              | **v20.11.0** against an `engines` floor of **`>=22.11.0`** — true for the whole campaign, nothing has ever blocked on it                                                                                                |
| dependency pins                   | react `^19.0.0` · vitest `^2.1.9` · `@testing-library/react` `^16.3.2` · jsdom `^26.1.0` · acorn `8.16.0`                                                                                                               |

## 2.2 The lane diagnostic — MEASURED at R2, 2026-09-15

Every remaining cluster was temporarily opened, run, and the file restored
md5-identical: **`8 failed | 25 passed (33)`**. ⚠ A first record of this said
`24 passed (32)` and named a round-trip constant `f463d7f4…`. Both were taken
mid-increment, before R2's last test landed; **that constant matches no
committed blob of that path, ever**. The round-trip constant is whatever
`md5 -q` prints in § 4.1 step 4 — record it there, never carry one from here.

| cluster           | tests | MEASURED at R2 | ceremony that follows                                                                                                             |
| ----------------- | ----- | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **R3** Many       | 2     | **GREEN, 2/2** | **R-AU pin** — `ar-3` once, AR-4 `n/a`, implementation diff MUST be empty                                                         |
| **R4** Boundaries | 4     | 3 red, 1 green | full cycle. ⚠ the green one passes **VACUOUSLY** (no caption is rendered yet) — do not read it as a collision                     |
| **R5** Interfaces | 5     | 3 red, 2 green | full cycle                                                                                                                        |
| **R6** Exceptions | 1     | RED            | full cycle                                                                                                                        |
| **R7** Simple     | 1     | **RED**        | full cycle — ⛔ **I predicted green at ~93% and was WRONG.** It needs `[data-caption]`, which R4 builds; expect it green after R4 |

⚠ **This is a baseline, not a fact.** Re-run it — § 4.1 step 4 has the exact
commands, and they were verified to round-trip md5-identical.

## 2.3 A peer held nine campaign-scoped paths dirty for five days — then LANDED them

⚠ **This resolved DURING the writing of this file**, which is itself the lesson:
a peer committed `5d58aa60` ("the parse-facts reduction becomes a shared leaf")
touching 17 files, nine of them campaign-scoped, including **`rail/DOCS.md`** —
the architectural sketch this lane's Refactor step is held against.

**That commit is FOREIGN but campaign-scoped**, exactly like `29dd64ef` before
it. It rides this campaign's pathspec and is not this campaign's work. Its
`rail/DOCS.md` change is six lines, confined to § "Where this surface's
projection lives", and touches **neither** § Execution phases nor § Structural
constraints — verified after it landed. The region suite and `tsc` were
unchanged by it.

**At mothball the campaign tree is CLEAN.** But two peers have now written into
this pathspec mid-campaign, so **assume it will happen again**: before every
Refactor step, and before every `git add`, run the checks in § 4.1 step 1 and §
4.2 step 8. **Whenever `git status --porcelain` over the campaign paths shows
anything that is not yours, stage EXPLICIT FILES rather than the campaign's
three paths** — a directory pathspec sweeps a peer's in-flight work into your
commit.

---

# PART 3 — WHAT IS OWED

Every item below is deferred, not forgotten. Ordering is top to bottom.

## 3.1 The next increment: R3

**R3 (Many, 2 tests) was MEASURED GREEN** at R2. Under **R-AU** it is a pin:

⚠ **The overfit table below assigns R3 NOTHING, and that is not the same as R3
owing nothing.** § 1.6 says the no-later-increment test applies at R3 too. The
table lists the overfits found so far; R3's `ar-3` must still hunt its own, and
the two Many tests are both NEGATIVE assertions (`not.toContain`), which is the
shape that most easily passes vacuously. `ar-3` fires once over it, **AR-4 is
`n/a`**, and its implementation diff must be empty. ⚠ **Re-measure before
trusting that** — § 4.1 step 4.

Then R4 → R5 → R6 → R7, strictly serial (one file, cumulative implementation).

**Overfits still open**, each of which passes the settled suite and is wrong.
Each needs one additive test in the cluster named:

| #    | overfit                                                                                                                                                                                          | cluster |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| O-4  | **`data-caption-count` is never rendered** — no settled test asserts it exists                                                                                                                   | R4      |
| O-6  | **zero barring edges is never asserted**, and the edge's POSITION is unpinned — the settled test only counts                                                                                     | R4      |
| O-5  | the caption arms are empty shells — nothing pins the framing, the machine's message, or the cause arm's SECOND row                                                                               | R4      |
| O-15 | an empty `[data-caption]` renders on `nothing` — the settled test checks only the arms, while 🔍 T13 expects no row at all                                                                       | R4      |
| O-9  | the occupant marks "the first openable station whenever a lens is named" — `source` is both the parsons-holder and the first openable                                                            | R5      |
| O-8  | the intent is wired to `tray[0]`, or its phase hardcoded — both settled intent tests click the first entry of the only openable station                                                          | R5      |
| O-10 | duplicate tray entries — a hidden carrier plus an open-only tray passes everything while doubling tab stops                                                                                      | R5      |
| O-7  | the reason is drawn on every non-openable station — the fixture makes all four non-openable stations `bare`, so the wrong key then speaks "nothing studies this phase yet" over a _barred_ phase | R6      |

## 3.2 Carried forward, unresolved

- **Caption containment is unpinned forever by the settled suite.** `ar-3`
  raised it at R1 and it is owed at **R4**: assert `rail.contains(caption)` is
  false beside the existing document-order assertion. Sibling → `4`, descendant
  → `20`, and `20 & 4` is truthy, so the settled test cannot tell them apart.
- **`React.StrictMode`**: **7 of the region's 8 component suites cover it, and
  `rail/tests/index.test.tsx` is the SOLE one with zero** [measured per file:
  editor 32 · level-ui 48 · guide 20 · `tests/index` 6 · generator 3 ·
  phases-panel 2 · `use-settled-snippet` 1 · **rail 0**]. ⚠ An earlier record
  said "5 of 8", which made the rail read as one of three outliers when it is
  the only one — and it is the newly stateful component whose double-invoke that
  convention exists to stress. Adding it edits settled Phase-0 render calls,
  which the scope line forbids. **Recorded, not actioned.** The updater is
  already in the StrictMode-safe functional form.
- **The One cluster now holds 17 of the file's 33 tests** — more than the other
  six combined — and several members are Many-shaped by content. That is the
  honest consequence of § 1.6 and should NOT be restructured; but a resumer
  should know the cluster names under-describe their contents, and that R3's
  un-skip is a two-test cluster whose ground R2 has partly taken.
- **`aria-expanded` is implemented and asserted by no test.**

## 3.3 🚩 FLAGS — raised, deliberately not fixed, and NOT the R-lane's to fix

1. **`rail/DOCS.md` § Structural constraints** names neither the pairing-rule
   throws nor the rule that a deriver freezes only what it built. Raised twice,
   independently, by `ar-4` and `ar-3`. It is an architectural contract (human
   approval). ⚠ `ar-5` found a **third** omission from that same section — the
   disclosure state — and **that one is now CLOSED** at `7fa0cc13`. These two
   remain.
2. ⛔ **THE RAIL HAS NO ACCESSIBLE NAME, AND THIS IS A BLOCKER RATHER THAN AN
   ASPIRATION — `ar-5` escalated it, and it is the most important item on this
   list.** Two measured facts:
   - **No increment in the Phase-1 decomposition delivers it.** By § 1.6 there
     is no later increment; all seven clusters were read end to end and not one
     names a landmark, a role, or an accessible name. The same argument that
     forced twelve tests into R2 was never applied to this.
   - **The surface the Rail REPLACES already has one.** `phases-panel/index.tsx`
     renders `<section aria-label="Study phases">` and is mounted live;
     `rail/index.tsx`'s root is `<div data-rail>` with **no `role=` and no
     `aria-label` anywhere in the file** [both measured 2026-09-16]. **So
     increment A, as designed, swaps a named landmark for an unnamed div — an
     accessibility REGRESSION against shipped scaffolding.** Three documents
     assert "the structure a screen reader traverses comes from named regions
     and groups": `rail/README.md`, `rail/DOCS.md`, **and `rail/index.tsx`'s own
     JSDoc**. Closing it needs a render-site string or a `display-labels.ts` key
     — **outside the R-lane's two files**. **Do not let increment A land without
     resolving this.**
3. **The disclosure control's accessible name is the glyph plus the count.** The
   zero-string fix is `React.useId()` with `aria-labelledby` and
   `aria-controls`.
4. **`orchestrate/DOCS.md` carries one stale sentence** — that the rail receives
   its ordered phase list built from that constant _plus the labels_ — which
   contradicts `types.ts`'s ruling that the label is not a `Station` field. ⚠ It
   is **not greppable by that phrase**: prettier wraps it across two lines and
   it carries no emphasis in the source. Find it with
   `grep -n "ordered phase list" src/lib/study-lenses/orchestrate/DOCS.md` — it
   was line 391 on 2026-09-16. ⚠ R2 **shipped** the label keying, so this
   sentence now contradicts running code rather than only a type.

## 3.4 AR-5 — ran early at the mothball, 2026-09-16

**Verdict: PAUSE**, over `a24231db..HEAD` scoped to the campaign (25 commits by
the end of the run — a peer's `5d58aa60` landed mid-review). Its trigger had NOT
fired; the human chose to run it because mothballing ends author context.

**Both BLOCKERs were discharged at `7fa0cc13` before this file was committed**:
a human ruling that existed in no document (now in `rail/README.md` as a dated
parenthetical — find it with
`grep -ni "human ruling 2026-09" src/lib/study-lenses/orchestrate/rail/README.md`;
⚠ **the `-i` is required, the parenthetical is capitalised, and a lowercase grep
returns exit 1**), and the rail's newly-held state being absent from the sketch
Refactor is held against (now a bullet in `rail/DOCS.md` § Structural
constraints). Its two counted IMPORTANTs — "eleven tests added" where twelve
landed, and "5 of 8" StrictMode where it is 7 of 8 — were confirmed against the
work and corrected forward in that commit's body, because amend is forbidden.

Its remaining findings are documentation obligations and live in this file: the
accessible-name escalation → § 3.3 item 2 · the durability gap → this file
entire · the glyph green's understatement → § 1.9 · the ZOMBIES-shape drift → §
3.2 · `orchestrate/DOCS.md`'s stale sentence → § 3.3 item 4.

**What it verified clean**, recorded so the mothball shows what was actually
checked rather than what was claimed: 23/23 `VERIFY` numstat clauses hold ·
23/23 settings lines well-formed · the eleven ruling rows contiguous and all
four coupled count sites in agreement · no unenumerated deletion in any touched
`.md` · zero `any`/`as any`/`@ts-ignore`/`eslint-disable` under `rail/` · six
`.toThrow()` sites, zero bare, four mutually non-matching anchors ·
`npm run check:governance` 0 errors · no OWASP surface · every randomly sampled
sourced figure reproduced exactly.

⚠ **What it could NOT verify, for the cold reader.** It held read-only and
mutated no tracked file, so the five declared greens in § 1.9 are confirmed **by
reading the implementation and reasoning about reachability, not by re-running
the mutants**. It re-ran none of the earlier mutation rounds and exercised
nothing in a browser. **Re-run the mutants before trusting § 1.9.**

**AR-5 fires again at its real trigger** — Phase 2, after increment A or B. This
early run does not discharge that.

## 3.5 The gates the human holds

- **🔍 T1–T16 at increment A — BLOCKING (R-AR).** Sixteen browser checkpoints.
  Their definitions are in `RESUME.md` § "Sandbox checkpoints owed at Phase 1" —
  see § 4.3. Route: `npm start` →
  `http://localhost:3000/spiralearn/sandbox/orchestrate/`. **The `/spiralearn/`
  prefix is load-bearing, and a missing route still returns 200 from the dev
  shell — verify in a real browser, never by status code.** R1–R7 each declare
  "no sandbox checkpoint: the rail is mounted at no route yet", which is why A
  carries all sixteen.
- **Increment A's real scope**: swap `PhasesPanel` → `Rail` in
  `orchestrate/index.tsx` and rewrite **45** coupled top-component tests. ⚠ That
  figure was first reported as 15 and the true figure is **45 distinct `it()`
  blocks**. ⚠ Do NOT re-derive it by adding per-channel counts — they overlap.
  Measured per distinct test: `data-phase*` only **14**, the
  `openLensThroughStrip` helper only **28**, a bare select query only **2**,
  both routes **1** → **45**. An earlier breakdown wrote "15 + 29 + 2", which
  sums to 46 by double-counting the one test that uses both routes. ⚠ The select
  channel is written `querySelectorAll<HTMLSelectElement>('select')`, so
  searching for the bare literal `querySelectorAll('select')` finds **0**.
- **Increment B — STOP AND RE-ASK (R-AS).** Retiring `phases-panel/` reaches
  `DEV.md` (governance surface) and two files under `spiralearn/sandbox/`. ⚠
  **`spiralearn/sandbox/phases-panel/index.mdx` does a STATIC `require()` of the
  component, so deleting it breaks `npm run build` AND `npm start`.** Run
  `npm run build` once BEFORE B, never after.
- **AR-5** — ran early at this mothball by the human's choice; see § 1.5. Its
  protocol trigger (Phase 2) has still not fired and it fires again there.
- ⛔ **R3's ceremony — PIN or FOLD — is a human gate and it is the FIRST thing
  you will hit.** R-AU says a no-red cluster commits as a pin; R-AX says it MAY
  fold into its neighbour; R-AP says the increment unit is a ceremony ruling and
  **ceremony is the human's alone**. This document cannot choose for you.
- ⛔ **The accessible-name blocker** (§ 3.3 item 2). It is unowned, it reaches
  outside the R-lane's two files, and **increment A must not land without it**.
- **Any edit to `rail/DOCS.md` or `orchestrate/DOCS.md`** — architectural
  contracts, human approval required (§ 3.3 items 1 and 4).
- **The push.** Nothing is pushed.

---

# PART 4 — OPERATIONAL

Assume nothing is running and everything has drifted.

## 4.1 WAKE-UP CHECKLIST — run every step, in order, before touching anything

```bash
cd /Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula
PATHS="src/lib/study-lenses/orchestrate .planning-handoffs/orchestrate-ux src/lib/study-lenses/WORKFLOWS.md"
```

**1. Where is the tree now, and did anyone touch this campaign?**

```bash
git rev-parse HEAD
git log --oneline 80306ad9..HEAD -- $PATHS | wc -l      # 149 at d5d1f372; expect 150 (see § 2.1)
git log --oneline d5d1f372..HEAD -- $PATHS              # anything here landed AFTER the mothball
git status --porcelain -- $PATHS                       # was EMPTY at mothball; anything here is a peer's
```

**2. Catch up on every dependency surface this work consumes.** The rail ⚠ **The
range starts at `a60c4ac1`, the last commit that touched the implementation —
NOT at the mothball commit.** Two `.md` files in this list moved between those
two points, so a range starting at the mothball shows nothing and lies.
**`rail/DOCS.md` and `rail/README.md` are in this list on purpose**: an earlier
revision omitted them and returned empty while both had in fact moved. composes
over all of these; a change in any of them can move the suite without touching
`rail/`.

```bash
git log --oneline a60c4ac1..HEAD -- \
  src/lib/study-lenses/orchestrate/rail/DOCS.md \
  src/lib/study-lenses/orchestrate/rail/README.md \
  src/lib/study-lenses/orchestrate/rail/types.ts \
  src/lib/study-lenses/orchestrate/rail/index.tsx \
  src/lib/study-lenses/orchestrate/rail/tests/index.test.tsx \
  src/lib/study-lenses/orchestrate/rail/derive-stations.ts \
  src/lib/study-lenses/orchestrate/rail/derive-caption.ts \
  src/lib/study-lenses/orchestrate/DOCS.md \
  src/lib/study-lenses/orchestrate/types.ts \
  src/lib/study-lenses/orchestrate/display-labels.ts \
  src/lib/study-lenses/orchestrate/index.tsx \
  src/lib/study-lenses/embody/types.ts \
  src/lib/study-lenses/embody/tests/derive-accessibility.test.ts \
  src/lib/utils/freeze-in-place.ts src/lib/utils/deep-freeze-except.ts \
  DEV.md AGENTS.principal.md eslint.config.mjs eslint-rules/newspaper-order.mjs
```

**3. Re-measure the baselines in PART 2.** Every one.

```bash
npx vitest run --project unit src/lib/study-lenses/orchestrate
npx vitest run --project unit src/lib/study-lenses/orchestrate/rail/tests/index.test.tsx
npx tsc --noEmit 2>&1 | grep -cE "\(\d+,\d+\): error"
npx tsc --noEmit 2>&1 | grep -c "study-lenses/orchestrate"   # MUST be 0

node --version                                               # engines floor is >=22.11.0
```

⚠ Two things about those greps. Both `grep -c` forms **exit 1 when the count is
0**, so never chain them with `&&` — the passing case reads as a failure. And
`\d` is **not POSIX ERE**: it works only because `grep` here is **ugrep**. Under
GNU grep that pattern matches nothing and returns `0`, which reads as "no type
errors". Cross-check once with `[0-9]` and confirm both give the same number.

⚠ **`$PATHS` does not survive a fresh shell.** If your harness runs each command
in its own shell, re-export it before every step.

⚠ **`npx` has resolved an out-of-repo binary in this repo before and lied about
the result** [read: commit `5d58aa60`'s body]. It resolved correctly throughout
this campaign, but if a tool's output looks impossible, re-run it as
`./node_modules/.bin/<tool>` before believing it.

**4. Re-run the lane diagnostic rather than trusting § 2.2.** Open every
remaining cluster, measure, restore md5-identical, and **verify the restore**:

```bash
F=src/lib/study-lenses/orchestrate/rail/tests/index.test.tsx
md5 -q $F                                   # record it
perl -pi -e 's/describe\.skip\(/describe(/g' $F
npx vitest run --project unit $F            # record which tests fail
# restore by re-editing — NEVER git checkout/git restore, both are forbidden
perl -pi -e "s/\tdescribe\('(the vocabulary it draws \(Many\)|the edge and the caption \(Boundaries\)|what a station offers \(Interfaces\)|the spoken surface \(Exceptions\)|the tray s geometry \(Simple\))'/\tdescribe.skip('\$1'/g" $F
md5 -q $F                                   # MUST equal the first value
```

**5. Re-check dependency behaviour through committed test pins, not prose.**
Three facts in § 1.8 are properties of pinned dependencies and will silently
change if those move. **Do not re-read the prose — run the suites**; if any
fails, the dependency moved and § 1.8 needs re-measuring, not trusting:

```bash
# vitest/chai matcher semantics and jsdom DOM semantics. NOT RTL dispatch — see step 6
npx vitest run --project unit src/lib/study-lenses/orchestrate/rail/tests/
# the .toThrow matcher arguments R-AY added are the live pin on message matching
npx vitest run --project unit src/lib/study-lenses/orchestrate/rail/tests/derive-caption.test.ts
```

**6. Re-test every open external question from zero.** Nothing below may be
taken from this document:

- Does `hidden` still not block `fireEvent.click`? ⛔ **THERE IS NO LIVE PIN FOR
  THIS, AND NO CHEAP ONE CAN BE BUILT UNTIL R5.** The R2 test
  `a closed tray s entry sits inside something hidden` is a pure structural
  `querySelector` assertion — **it clicks nothing**. The two settled tests that
  DO click an entry inside a hidden tray sit in the still-skipped Interfaces
  cluster — **and even opening that cluster does not decide it**, because tray
  entries carry **no `onClick` at all** until R5 implements the intent (§ 1.7b).
  So an uncalled spy is the BASELINE symptom, not evidence of a swallowed click,
  and the settled tests' `if (entry)` guards add a third indistinguishable
  cause. **The honest position: this is an UNVERIFIED ASSUMPTION until R5 wires
  the handler**, at which point those two tests become a real pin. If you need
  the answer sooner, write a throwaway probe OUTSIDE the repo. ⚠ The inverse is
  what actually bites: a `disabled` entry WOULD have its click swallowed, by
  React rather than jsdom. Never `disabled`.
- Does JSX still strip newline-adjacent whitespace? No test pins it — **it is a
  declared green**. Re-measure through `@babel/preset-react` if you rely on it.
- Is `@typescript-eslint/no-non-null-assertion` still `error` here?
  `npx eslint --print-config src/lib/study-lenses/orchestrate/rail/index.tsx`

**7. Re-read the governance chain fresh.** `CLAUDE.md` routes by model id to
`AGENTS.md` or `AGENTS.principal.md`; both point into `DEV.md`. Do not rely on
any summary, this file included.

## 4.2 Per-increment execution checklist

⛔ **THIS CHECKLIST DESCRIBES A FULL-CYCLE CLUSTER. R3 — the next increment — is
an R-AU PIN, and four of these steps do not apply to it.** On a pin:

- **Step 2 inverts.** A pin has NO red phase. The correct outcome is zero red
  and a passing count that MOVES (20 → 22 for R3). Step 2's "only the opened
  block is red" and "a moved passing count is a collision" are full-cycle
  signals and both fire as false alarms here. Confirm instead: zero failures,
  and the passing count rose by exactly the cluster's size.
- **Steps 5, 7 and 12's mutation clause do not apply** — a pin writes no
  implementation, and `git diff` on `rail/index.tsx` MUST come out empty.
- **Step 6 (patch-or-reroll) does not apply either** — nothing was implemented,
  so there is no roughness to judge. If the cluster comes up RED the pin premise
  is dead: stop, re-measure, and run it as a full-cycle cluster instead.
- ⚠ **Step 8 still applies IN PART.** A pin has no Refactor, but it DOES run
  `git add` — so its peer-edit check is mandatory. Run step 8's revision-range
  commands even though you are not refactoring against the sketch.
- **Step 11 is AR-4 `n/a`.** Record it in the settings line using `DEV.md`'s own
  form, which puts the annotation INSIDE the line:
  `work: software · twin-doc: user · ceremony: full (AR-4 n/a) · prospective`
  [read: `DEV.md`'s `ceremony: full (AR-3 n/a)` precedent].
- **`ar-3` still fires, once, over the cluster.** That is the whole of R-AU.

⚠ **Whether R3 is a PIN or FOLDS into R4 is R-AX's open question, and R-AP makes
ceremony THE HUMAN'S ALONE. Ask before opening it** — see § 3.5.

1. **Un-skip** exactly one block-level `.skip`.
2. **Run; confirm only the opened block is red.** Quote **all three** vitest
   summary lines. A moved passing count is a collision, not progress.
3. `npx eslint <test file>` — from the repo root.
4. **`ar-3`, by name, NO `model` parameter.** Brief it with § 1.6, § 1.8 and the
   overfits for that cluster from § 3.1.
5. **Implement.** Fake It expires at the second test — ⚠ and per § 1.6 there is
   no later increment to expire it in, so close it here.
6. **Patch-or-reroll** (`DEV.md` step 7b).
7. `npx eslint <impl file>`.
8. **Refactor against `rail/DOCS.md`** §§ Execution phases 3–4 and Structural
   constraints — **after checking whether a peer has moved it**. ⛔ **Use a
   REVISION RANGE, not a bare `git diff`.** `git diff -- <path>` compares the
   worktree to the index: on a clean tree it prints nothing and exits 0 even
   when the file has been rewritten by a commit. Two peer commits edited
   `rail/DOCS.md` after the last implementation commit and a bare `git diff`
   showed neither. Run instead:

   ```bash
   git log --oneline <last implementation commit>..HEAD -- \
     src/lib/study-lenses/orchestrate/rail/DOCS.md
   git diff <last implementation commit>..HEAD -- \
     src/lib/study-lenses/orchestrate/rail/DOCS.md
   ```

   If any hunk reached § Execution phases or § Structural constraints, **STOP**
   and say so.

9. `npx eslint` **and** `npx prettier --check` on every modified file, from the
   repo root, reading each exit code **from the linter itself, never from a
   pipeline**; `npx markdownlint-cli2 --no-globs "<file>"` on any modified
   `.md`.
10. **Self-review** against the governance file's § Self-Review Checklists.
11. **`ar-4`, by name, NO `model` parameter** — full-cycle clusters only; R-AU
    pins are **AR-4 `n/a`** and must say so.
12. **Quality checks**: `tsc --noEmit` (name no number in advance; attribute by
    path; gate on zero new errors under `orchestrate/rail/`); re-run the WHOLE
    test file; **mutation-test**, mutating `rail/index.tsx` and restoring by
    re-editing, verified with `md5 -q` against a pre-mutation copy.
13. **Pathspec commit**, announced with the full SHA.

## 4.3 The six still-live sections of `RESUME.md`

`RESUME.md` is 5748 lines and almost entirely archive, **frozen at Phase 0 step
0.2, and it contradicts everything after it**. Below its archive banner sit six
sections that are still binding. ⚠ **There is a DECOY** — a section titled
"Mechanics that bit THIS session" sits in the forbidden frozen block. Find the
live six by heading text, never by line number:

```bash
grep -n "^## What this campaign is\|^## Human rulings\|^## Commit form\|^## Mechanics that will bite you\|^## Sandbox checkpoints owed at Phase 1\|^## The process failure to not repeat" \
  .planning-handoffs/orchestrate-ux/RESUME.md
```

They were at lines 4683 · 4796 · 5460 · 5479 · 5635 · 5661 on 2026-09-16.
**Every one of them is BELOW the archive banner**, which is itself findable with
`grep -n "ARCHIVE BELOW THIS LINE"`. Anything above that banner is history.

⛔ **AND THERE IS A SECOND, MORE DANGEROUS STALE SECTION — this one BELOW the
banner, sitting BETWEEN two of the live six.** `## Commits — this campaign only`
(line 4697 on 2026-09-16) holds a Phase-0-era SHA table ending at `bbcfc9e5`. It
is not on the whitelist, but a reader who greps the six and then reads straight
from § What this campaign is (4683) to § Human rulings (4796) passes through it
with no banner in between and will take it for the commit record. **It is not.**
§ 1.4 of this document is the commit record. The decoy warning above does not
cover this one — the decoy is ABOVE the banner and already excluded; this is
not.

## 4.4 The commit form

**Pathspec commit always, never `git commit -a`.** **Check
`git status --porcelain` over the campaign paths first; whenever anything there
is not yours, stage EXPLICIT FILES rather than the three campaign paths** — a
directory pathspec sweeps a peer's in-flight work into your commit. Two peers
did exactly this mid-campaign.

```bash
git add -- <files> \
  && git status --short -- <files> \
  && git diff --cached --name-only \
  && git commit --no-verify -F <msg-file> -- <files>
```

`--no-verify` is licensed AND obliges you: lint-staged runs over the whole
staged set rather than your pathspec, so **run every per-file checkpoint by
hand, from the repo root, BEFORE `git add`**. Write the message file into your
own session scratchpad; nothing in the repo holds commit messages.

Settings line **first**, on every commit:

```text
work: software · twin-doc: user · ceremony: full · prospective
```

⛔ **Do NOT re-ask the twin ask.** Outside Phase 0 nothing is asked (human
ruling 2026-08-13); Phase 1 carries the standing value `user`.

Then: `[measured:]`/`[read:]`/`[relayed:]` on **every** repo-state claim; a
**loss ledger** with its `VERIFY: git show --numstat must read N files` clause;
the per-file checkpoint results; `DECISIONS.md`'s three **INTAKE CHECKLIST**
answers (took a decision · discovered a site · **edited a row** — if so, re-read
that row **as rendered**, R-AB); **RECEIPTS**; and the `--no-verify`
justification. Self-referential counts take the form
`N at <parent>, N+1 including this commit`. **Declared greens are declared,
never left to read as coverage.**

The full template is `RESUME.md` § Commit form. Worked example:
`git show --format=%B -s 8cc4bc15`.

## 4.5 Scratch and stray disposition at mothball

Every file this campaign's final session created outside the repository, and its
disposition:

| file                                                                                                                                                                                                    | disposition                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| commit-message drafts (`msg-c4-ray.txt`, `msg-c5-matchers.txt`, `msg-r1.txt`, `msg-r2.txt`)                                                                                                             | **DISCHARGED** — each is verbatim inside its landed commit; recover with `git show -s --format=%B <sha>`                                                                                                                                                                            |
| probes (`hidden-click.probe.test.ts`, `vacuous-check.test.ts`, `vacuous-guard-check.test.ts`, `vitest.probe.config.ts`, `vitest.scratch.config.mts`, `scratch-snippet.tsx`, `jsx-whitespace-probe.cjs`) | **PROMOTED as findings** — their conclusions are § 1.8 items 1, 2 and 4. The files themselves are session-scratch and are not preserved.                                                                                                                                            |
| measurement dumps (`tsc-out.txt`, `tsc-output.txt`, `rail-eslint-config.json`)                                                                                                                          | **DISCHARGED** — superseded by § 4.1, which re-derives them                                                                                                                                                                                                                         |
| `_scratch-ar3.test.ts`                                                                                                                                                                                  | ⚠ **STRAY, CREATED BY A SUBAGENT INSIDE `rail/tests/`**, where vitest would have collected it. It was relocated out of the repo and is now gone from the scratchpad too. **The repo is clean of it** — verify with `find src -name "_scratch-ar3*"`. Never staged, never committed. |

**Strays in the repo that are NOT this campaign's**, left untouched and named so
nobody attributes them: `scanme-frames.tmp.cjs` and
`.planning-handoffs/language-agnostic-study-lenses/` — both genuinely untracked,
⚠ **Neither is inside this campaign's pathspec.** `$PATHS` is
`.planning-handoffs/orchestrate-ux`, and the second stray is its SIBLING, so
`git status --porcelain -- $PATHS` will NOT show it. An earlier revision of this
list claimed it would.

⚠ **An earlier draft of this list also named
`src/lib/study-lenses/lib/distilling/` and
`.../lib/validating/tests/parse-facts-seam.test.ts` as strays. They are
TRACKED** — the peer landed them in `5d58aa60`, the very commit § 2.3 announces.

## 4.6 Nothing is running

This campaign started no dev server, no watcher and no background job that
outlived a turn. At mothball time a Docusaurus dev server and a vitest run WERE
alive on this machine; both belonged to **other sessions** and were deliberately
left alone.
