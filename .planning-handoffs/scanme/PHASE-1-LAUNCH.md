<!-- cspell:ignore scanme spellme ZOMBIES -->

# scanme — Phase 1 launch prompt

You are implementing **Phase 1** of the `scanme` lens in
`/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula`.

**Phase 0 is COMPLETE, committed, and all its adversarial reviews are
discharged.** Your job is to turn six throwing stubs and one throwing component
into working code, one test at a time.

## First act — governance

Read the repo-root `CLAUDE.md`. It is a **router**: check your model id against
its qualifying list and read whichever of `AGENTS.md` / `AGENTS.principal.md` it
selects, **end to end**. Then `DEV.md` §§ Incremental Development Workflow
(Phase 1 especially), Adversarial Review Protocol, Codebase Conventions, Testing
Strategy, Sourced claims, Ruling provenance, Shared-worktree git mechanics.

## Second act — read the four commit bodies, before the code

They carry every ruling of record and the measured evidence behind them. **Do
not re-derive any of it, and do not re-litigate it.**

```sh
git show 32c5312a   # 0.1 README + 0.2 the user twin
git show 184b5e98   # the AR-1 fix round — 11 findings
git show 60821386   # 0.3 types.ts + the DOCS sketch + the suite
git show de2c0fc8   # the AR-5 fix round — 2 blockers + 7 important
git show 29dd64ef   # a PEER's commit that edited BOTH scanme test files
git show d81e6bff   # this launch prompt, and the gaps a cold reader found in it
```

⚠ **`29dd64ef` is not this campaign's and is easy to miss — read it anyway.** A
peer session deleted six `cspell:ignore` lines from `tests/core.test.ts` and
`tests/component.test.tsx` [measured: `git show --stat -M 29dd64ef --
src/lib/study-lenses/lenses/scanme/` → 2 files, 6 deletions]. Its body carries
the ruling that **cspell is retired and pragmas in test files are now
violations**. It is the most recent change to the files you are about to edit,
so any reviewer you hand a SHA list must get it too.

⚠ **Do not copy this document's own first line into a source file.** It carries
a `cspell:ignore` pragma, which `29dd64ef` retired. This prompt is a handoff,
not a style exemplar.

⚠ **Foreign commits land between these fast** [measured 2026-09-11: `git
rev-list --count 32c5312a..HEAD` → **118**, of which 4 are this campaign's; it
was 44 two days earlier]. Never use `baseline..HEAD` as a changeset — hand any
reviewer **the SHA list above plus your own**.

## What this lens is, in one paragraph

A watch-the-scanner exercise for the `tokens` phase, over the same published
input-element sequence `spellme` reads. The program is drawn **once, in place**,
one span per element; the learner steps a position **forward and backward** and
the source **re-colours** to show what became of each element — it became a
token, it was set aside, or it evaporated. **Nothing is asked and nothing is
judged.** The lens exists for **silent prediction**: the learner predicts what
the next step will do, in their head, and presses to see.

## The module

`src/lib/study-lenses/lenses/scanme/` — `README.md`, `DOCS.md`, `types.ts`,
`core.ts`, `index.tsx`, `tests/`, `ux/`. Read `README.md` and `DOCS.md` whole
before writing a line. `DOCS.md`'s § Architectural sketch is **the structural
target your Refactor step is held against**, and its six execution phases map
1:1 onto the stubs.

## What Phase 1 is

Six functions in `core.ts` throw `'not implemented'`, and `index.tsx`'s
`ScanmeMain` throws. The full ZOMBIES suite is already written and committed
**skipped**. Phase 1 un-skips **one test at a time, in ZOMBIES order**, and
**`ar-3` fires on each un-skip** [read: `DEV.md` § Phase 0 — "Phase 1 un-skips
**one at a time**, in ZOMBIES order, and **AR-3 fires on each un-skip**"].

| stub            | what it must do                                                  |
| --------------- | ---------------------------------------------------------------- |
| `applicability` | the published sequence is present, **on either `ok` arm**        |
| `readScan`      | the walk + whole/partial + the offset and the machine's words    |
| `splitTail`     | the two regions of a stopped scan, from the **derived** boundary |
| `step`          | one element forward or back, clamped at both ends                |
| `standingAt`    | binary: has the scanner read this element                        |
| `currentIndex`  | the element most recently read, or `null` at position 0          |
| `ScanmeMain`    | the surface, per `README.md` § UI structure                      |

⚠ **The un-skip budget is 119 EDITS, not 128 tests, and the difference hides a
gate you must settle.** [measured: `git grep -ohF 'it.skip(' --
src/lib/study-lenses/lenses/scanme/tests/ | wc -l` → **118**, plus **one**
`it.skip.each`.] That single `it.each` in `tests/core.test.ts` carries **ten
rows** — the fate table — so un-skipping it brings ten tests live in one edit,
which `DEV.md` § Phase 1's "exactly one test goes red per increment" does not
obviously admit. ✅ **ANSWERED — human ruling 2026-09-11: the table is
un-skipped AS ONE UNIT, under one AR-3.** Splitting it was refused: it scatters
the ten-kind enumeration that makes a missing row visible at all, it mirrors
`PinnedFateTable` in `types.ts` where the same totality is enforced by type, and
it would mean ten rewrites of a committed 0.3 artifact rather than ten un-skips.
Do not re-open it.

⚠ **119 un-skips with an AR-3 each is a wave-planning number, not a footnote.**
✅ **ANSWERED — human ruling 2026-09-11: one increment is one
`describe`-cluster** — 9 in `core.test.ts` and 9 in `component.test.tsx`, so 18
un-skip increments, each with its own AR-3, AR-4 and commit. `ceremony: full` is
unchanged; what the ruling settles is what counts as an increment, not which
reviews fire.

⚠ **Order.** Within a `describe`, follow the file's order — it is already
ZOMBIES in `reading the scan` (`Zero`/`One`/`Many`) and deliberate elsewhere.
Across files, **`core.test.ts` before `component.test.tsx`**: the component
tests render the real lens, so they need the core green beneath them.

⚠ **The stub table below is 6 sketch phases → 7 stubs, not 1:1.** `DOCS.md`'s
phase 5 (_Stand_) covers both `standingAt` and `currentIndex`; phase 6
(_Render_) is `ScanmeMain`. Do not size waves off the phase list.

## Rulings carried — re-confirm, never re-open

### Taken 2026-09-11, at the Phase-1 launch — three, all the human's

Recorded here rather than in the module because two of the three govern
**process** and have no end-state home in a contract document; the third's home
is `README.md` / `DOCS.md` and it **migrates there in the registration commit**,
when the tree it describes exists [read: `DEV.md` § Ruling provenance — "A
ruling whose end-state home does not exist yet rides its campaign's own durable
artifact … and moves into that document when it is written"].

1. **Register `scanme` in the built-in roster during Phase 1** — see the 🔍
   section below, which carries the obligations and the order.
2. **The fate-table `it.skip.each` is un-skipped as one unit, under one AR-3.**
3. **One increment is one `describe`-cluster**, not one un-skip — 18 un-skip
   increments plus the registration commit.

⚠ **These nine are NOT all human rulings, and the distinction is the point.**
Six are the human's. Two were **delegated** to the implementing agent by the
human, so the grounds are this campaign's and are recorded beside them. One was
**adopted under an AR's challenge and never separately ruled**. Each carries its
own form in the tree — `(human ruling …)`, `(delegated by the human …)`, or
`(adopted … under AR-2's challenge; not separately ruled)`. **Re-confirm any of
them; re-open none without the human.**

All are homed as dated parentheticals in five files — `README.md`, `DOCS.md`,
`ux/wireframes.md`, `types.ts` and `core.ts`.

⚠ **`git grep -n 'human ruling' -- '*scanme*'` UNDERCOUNTS, and this prompt will
not publish a command that lies.** The parentheticals wrap, so a line-anchored
grep misses every one that breaks mid-phrase — it reports **1** hit in `DOCS.md`
where the flattened truth is **3**. Use the wrap-immune form, per file:

```sh
for f in README.md DOCS.md ux/wireframes.md types.ts core.ts; do
  printf '%s ' "$f"
  sed 's|^[[:space:]]*\*||' "src/lib/study-lenses/lenses/scanme/$f" |
    tr '\n' ' ' | tr -s ' ' | grep -o 'human ruling [0-9-]*' | sort | uniq -c
  echo
done
```

[measured 2026-09-11 by extracting that command from this file and running it —
**dated** rulings per file: README **11** · DOCS **3** · wireframes **1** ·
types **1** · core **1**. ⚠ It prints a twelfth README match with an _empty_
date, because line 223 writes the date before the phrase and the pattern's
trailing `[0-9-]*` matches nothing. That one is prose about an upstream ruling,
not a home here.]

- **The gate does NOT test the `ok` arm.** A stopped scan that published its
  account is this lens's subject, not a reason to decline (2026-09-05). What
  declines is the absence of the sequence.
- **Both `scanme` and `spellme` explain a failed tokenization; the boundary is
  the TRIGGER** — scanme on passive arrival, spellme only after a misprediction
  (2026-09-05).
- **The lens EXPLAINS rather than relays, but the explanation is LIGHT** — "a
  sentence, not a panel", and the parse's visual clarity comes first
  (2026-09-08). The learner-worded sentence is the component's copy, written
  from the facts phase 2 carries; it is not a derived string.
- **Silent prediction is what the lens is for** (2026-09-08).
- **`n + 1` walk positions**; the position counts elements read; the current
  element is the one **most recently** read.
- **`scanme` is a built-in lens** — but **registration is a Phase-2 obligation**
  and is NOT yours. A lens with no working surface cannot go on a roster.
- **The fate table is duplicated from `spellme`, not extracted**, and the copy
  is paid for by pinning **every** row by value. The extraction trigger is a
  **third** consumer.
- **One coordinate system**: the program's text is the only source of
  characters; the walk supplies boundaries, kinds and marks, **never
  characters**.
- **This lens does not audit the account it was given.** An inconsistent one is
  drawn as best it can be, never reported.

## Measured state — re-measure every row; nothing here is pinned

| Fact                             | Value                                 | Command                                                            |
| -------------------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| the scanme suite                 | `Tests 3 passed \| 128 skipped (131)` | `npx vitest run --project unit src/lib/study-lenses/lenses/scanme` |
| tsc under `lenses/`              | **0**                                 | `npx tsc --noEmit` piped to a grep for `study-lenses/lenses/`      |
| tsc repo-wide                    | **9**, all in `aithor/`               | `node scripts/repo-facts.mjs`                                      |
| my directory                     | clean                                 | `git status --porcelain -- src/lib/study-lenses/lenses/scanme/`    |
| foreign commits since `32c5312a` | **118**                               | `git rev-list --count 32c5312a..HEAD`                              |

⚠ **The whole-repo failing-file count is UNSTABLE — measure it, and take your
own baseline first.** Three different values inside one hour on 2026-09-09: 8,
then 10, then 9. None were this campaign's.

Run `npx vitest run --project unit` **before you touch anything** and compare
later runs against **that**. ⛔ Do **not** compare against
`.planning-handoffs/spellme/PHASE1-WAVE-2-BRIEF.md`, which an earlier revision
of this prompt pointed at: its own banner reads "**CLOSED 2026-08-25 — this is a
RECORD, not live status** … Do not launch anything against this file", and its
failing-file number was true in August.

`orchestrate/tests/index.test.tsx` is a **known flake** — re-run it **alone**
before reporting anything, and do NOT try to discriminate it by the
`getClientRects` TypeError, which corroborates nothing.

## The three live tests, and why they are live

`tests/component.test.tsx` has three **un-skipped** tests — the lens object's
name, phase and frozenness. They pass on the committed tree. This follows the
sibling's own Phase-0 precedent in terms [read: `80306ad9` body — "the frozen
lens object's name, phase and frozenness are 0.3 artifacts rather than Phase-1
behaviors, so marking them skipped would be dishonest"]. **They are not your
un-skips**; leave them alone.

## Traps that have already cost this campaign something

- ⚠ **THE FIX ROUND IS THE DANGEROUS ROUND.** Every AR fix round here shipped
  fresh findings: 11, then 8, then 20. Re-verify with **the same reviewer** that
  raised the finding (SendMessage resumes a completed `ar-N`), never a fresh
  spawn.
- ⚠ **A claim corrected in one artifact and left standing in a neighbour** is
  this module's recurring defect, caught **three** times. The cure: a
  **flattened, comment-marker-stripped census across ALL module files, with
  positive controls** — strip leading comment markers, then
  `tr '\n' ' ' | tr -s ' '`, then grep. A single-line grep scoped to the file
  you just edited can only confirm.
- ⚠ **Check a ruling's home with a per-file count BEFORE writing a commit
  body.** One body here named `DOCS.md` as a home the tree did not have, and a
  body cannot be amended.
- ⚠ **An `ar-N` verdict is itself a claim.** Several in this family were
  substantially wrong. Re-measure before acting — and one AR-2 finding here
  corrected a value the author had measured _correctly on the wrong subject_.
- ⚠ **`.every()` over a filtered array passes vacuously** when the filter
  matches nothing. This module shipped one such test and **it is already
  guarded** — the fate-table `it.each` in `tests/core.test.ts` now reads
  `fates.length > 0 && fates.every(…)`. Keep the guard; do not hunt a live
  defect.
- ⚠ **Node is v20.11.0 against engines `>=22.11.0`.** Both tools run. Proceed.
- ⚠ **`eslint` bare** on `.ts`/`.tsx` — after a pipe `$?` is the tail's. Never
  `eslint --fix`. `markdownlint-cli2` needs `--no-globs` **and a quoted file**;
  a bare argument is treated as a glob.
- ⚠ **A commit body containing a bare markdownlint invocation, or the two-letter
  delete command, trips a PreToolUse hook.** Phrase around it.
- ⚠ **Spreading a `NodeListOf` is banned by a local lint rule** — `Array.from`.

## 🔍 SANDBOX CHECKPOINTS — most of Phase 1, and this prompt nearly omitted them

**Phase 1 of this lens is almost entirely a rendered surface, so nearly every
increment is user-observable and fires a checkpoint.** [read: `DEV.md` § Sandbox
Checkpoints — user-observable features: "When a TDD increment adds a
user-observable change … a **🔍 Sandbox checkpoint** step is inserted into the
cycle **between step i (quality checks green) and step j (the commit)**".]

The cycle is therefore: JSDoc → stub → failing test → **AR-3** → implement →
lint → refactor → **AR-4** → quality checks → **🔍 checkpoint** → commit.

- **Name a specific action and a specific expected observation.** "Verify it
  works" is not a checkpoint.
- **Only the human skips**, and the one legitimate skip is an increment with no
  user-visible surface, declared explicitly — e.g. "no sandbox checkpoint: pure
  core function". `applicability`, `step`, `standingAt`, `currentIndex` and
  `splitTail` qualify; **everything touching `index.tsx` does not.**
- **Cosmetic redirects roll into the next increment; behavioral defects block
  the commit.**
- ⚠ **🔍-bearing increments never fan out** — they run in the orchestrator,
  where checkpoint continuity lives.
- ⚠ **Run the checkpoint AFTER `ar-4`, not before** [read: `DEV.md` § Sandbox
  Checkpoints — 🔍 is "inserted into the cycle **between step i (quality checks
  green) and step j (the commit)**", and the cycle it draws lists `h. AR-4` and
  `i. Quality checks` above the 🔍 line]. ⚠ **An earlier revision of this bullet
  said the exact opposite, and it was FALSE against governance.** The sibling
  record it was drawn from says the reverse of what this prompt made of it
  [read: `.planning-handoffs/spellme/PHASE-1.md` — "⚠ **The checkpoint ran
  BEFORE this increment's `ar-4`, not after it.** … The order was the agent's
  slip, not a ruling."]. What that slip cost is why the order matters, and it is
  the one part worth keeping: the human was shown a surface that could still
  have moved under them.

⛔ **AND THERE IS A COLLISION YOU MUST RAISE BEFORE THE FIRST COMPONENT
INCREMENT, NOT DISCOVER AT IT.** `scanme` is **registered nowhere** [measured:
`grep -rn 'scanme' src/lib/study-lenses/ --include=*.ts --include=*.tsx -l |
grep -v 'lenses/scanme'` → no output, where the same grep for `spellme` returns
the orchestrator's tests]. Registration is a **Phase-2** obligation and is not
yours. So a mandatory human gate fires on a lens **no page renders**.

✅ **ANSWERED — human ruling 2026-09-11: REGISTER `scanme` in the built-in
roster during Phase 1**, in the human's words, "register it in study lenses then
I can sandbox test it in context". This **supersedes the standing 2026-09-05
Phase-2-registration deferral for Phase 1**, and it takes none of the three
options offered — there is **no sandbox injection**, because a lens that is
injected **and** registered puts one name on the roster twice and
`joinLensRoster` throws by name.

**What the ruling obliges, and the order is load-bearing.** Registration lands
**after** the first component increment renders a surface, never before: a
registered lens with a throwing `main` appears in the Tokens station and crashes
when opened. It is its own commit, and it touches four things beyond this module
— `orchestrate/lib/composing/built-in-lenses.ts`; that module's
`tests/join-lens-roster.test.ts`, where **two expectations pin the roster by
value** and go red on registration [measured 2026-09-11: line 10
`expect(joinLensRoster([])).toEqual([parsonsLens, writemeLens])`, and the same
list plus `highlight` at lines 82–86]; the "registration is a **Phase-2**
obligation" sentences in this module's `README.md` § The lens object and
`DOCS.md` § Out of scope, which become false and are where this ruling gets its
end-state home; and `spiralearn/sandbox/orchestrate/index.mdx`, whose prose
enumerates what is mounted. The dev server is `npm start`, and the page is
`http://localhost:3000/spiralearn/sandbox/orchestrate`.

⚠ **What a Phase-1 checkpoint cannot do, stated so an unstyled surface is not
read as a verdict on the design.** `scanme.css` does not exist and `DOCS.md` §
Modules marks it **Phase 2**, so `white-space` defaults to `normal`: every
whitespace run collapses, and a space with no width cannot be drawn as
evaporated — which `README.md` calls this lens's central moment. A checkpoint
here can judge control presence and absence, region structure, the stop's
arrival and keyboard reach. It cannot discharge any of the three questions
`ux/wireframes.md` explicitly defers to a running surface: whether standing and
fate can share one strip, how a fate draws on a multi-line `LineTerminator`
span, and whether a colour change needs motion to be noticed.

**This is not ceremony — it is where this family's real defects were found.**
The sibling's Phase-1 record carries **seven** checkpoints [measured: `grep -c
'🔍 checkpoint' .planning-handoffs/spellme/PHASE-1.md` → 7], and they caught
what no test did: a **missing submit control** that the contract specified and
that both the building increment and its `ar-4` passed over; and a surface where
every mechanism was correct in the inspector and **a learner saw none of it**.
That second finding is why this lens's `DOCS.md` says a correct DOM with no
arrangement is not this lens working.

## Commit mechanics — the worktree is shared and busy

One shell invocation, pathspec-protected:

```sh
git add <explicit paths>
git diff --staged --name-only
git commit --no-verify -m "..." -- <the same paths>
```

The pathspec is the protection, not a clean index; a peer's `git add` has
already swept this campaign's untracked files into the index once. Never unstage
theirs. Never push, branch, amend, `git checkout -- <file>`, `git restore`, or
`git stash`. **Announce every commit: full SHA + message.** **Never pass a
`model` parameter** to an `ar-N`.

Settings line, on every commit:

```text
work: software · twin-doc: user · ceremony: full · prospective
```

`ceremony: full` is the human's, set 2026-09-08. **Never state or lower it.** At
`full`, AR-3 and AR-4 fire per increment and AR-5 at the end.

## Open, and the human's — not yours to settle

1. **`spellme/README.md` says "spellme is the only lens declaring the `tokens`
   phase", and that is now FALSE** — two lenses declare it [measured: `grep -rn
   "phase: 'tokens'" src/lib/study-lenses/lenses/ --include=*.tsx`]. Phase 0
   made it false and deliberately did not edit it: the launch brief ruled that
   sentence not this campaign's to touch unasked, and a peer session was
   modifying seven files under `lenses/spellme/` at the time. **Raise it; do not
   fix it unasked.**
2. **Whether the surface gains a polite live region announcing the current
   element's fate.** The contract forbids a _verdict_ region — nothing is judged
   — and deliberately leaves this open, because `ux/user-journeys.md` item 7
   says an attribute is not an announcement and a screen-reader learner is
   currently told nothing about what became of anything.
3. **`scanme-frames.tmp.cjs` at the repo root** is untracked litter from Phase 0
   that only the human can delete; the destructive-command hook blocks agents.

## Carried to AR-3

The `offset: null` branch is documented in four places and tested in none, and
it cannot be reached through the `scanOf()` helper — every acorn tokenizer error
carries a position. Witnessing it needs a hand-built `Facts` fixture; the
decline tests show the technique (spread a real embodiment, override one stage —
**no cast**).

## Where the paths below point

**Every unqualified `lenses/…` path in this document is relative to
`src/lib/study-lenses/`.** So `lenses/parsons/` means
`src/lib/study-lenses/lenses/parsons/`.

⚠ **`src/lib/study-lenses--deprecated-architecture/` also contains `lenses/`
with `parsons/`, `writeme/` and more.** It is a different architecture and
**nothing in it is your precedent** [measured: `ls -d
src/lib/study-lenses*/lenses/parsons/` → two directories]. Every `lenses/…`
reference here resolves in the LIVE tree only.

Handoff paths (`.planning-handoffs/…`) are relative to the repo root, including
`.planning-handoffs/spellme/PHASE-1.md` and this campaign's superseded launch
brief at `.planning-handoffs/scan-stepper/BRIEF.md` — **which predates every
ruling above and is history, not instructions.** It is named here only because
open question 1 below cites a ruling that lives in it.

## Where to read, and in what order

1. `lenses/scanme/README.md` — the walk, the vocabulary, the DOM contract, the
   edge cases.
2. `lenses/scanme/DOCS.md` — the sketch your Refactor step is held against.
3. `lenses/scanme/types.ts` — the contract.
4. `lenses/scanme/ux/user-journeys.md` **and** `ux/wireframes.md` —
   `twin-doc: user`, so **both are canon**; checking one and generalizing is
   this family's twice-committed failure.
5. `lenses/spellme/` — the sibling. ⚠ **It is live and moving**; expect its
   files to change under you, and do not edit them.
6. `lenses/parsons/` and `lenses/writeme/` — the house component shape, the
   scoped stylesheet.
