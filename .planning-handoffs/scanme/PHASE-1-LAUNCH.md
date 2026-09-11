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
```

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

⚠ **131 tests (3 live, 128 skipped) un-skipped one at a time with an AR-3 each
is a wave-planning number, not a footnote.** Plan waves by cluster and say so to
the human; this campaign's sibling visibly batched by cluster rather than
running 128 reviews.

## Rulings carried — re-confirm, never re-open

All are homed as dated `(human ruling …)` parentheticals. **Five files carry
them** — `README.md`, `DOCS.md`, `ux/wireframes.md`, `types.ts` and `core.ts`.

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

⚠ **The whole-repo failing-file count is UNSTABLE — do not quote it, measure
it.** Three different values inside one hour on 2026-09-09: 8, then 10, then 9.
None were scanme's. `npx vitest run --project unit` and compare against the
documented baseline in `spellme/PHASE1-WAVE-2-BRIEF.md` § Measured baselines.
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
  matches nothing. This module shipped one such test.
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
- ⚠ **Run the checkpoint before `ar-4`, not after.** The sibling campaign
  recorded getting this order wrong and said what it cost: the human was shown a
  surface that could still have moved under them.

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
