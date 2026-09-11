# take-1 — the rulings, and what they superseded

> Written 2026-09-06, corrected 2026-09-11 after a context-free validation found
> eleven defects in the first revision. **Read this before `RESUME.md` in this
> directory**, which predates it and is superseded in the places named below.
>
> This is not a state dump.
> `spiralearn/data-shapes-processes-relationships/take-1/` is readable and its
> README plus four figures carry the design. What follows is only the part the
> artifacts cannot tell you: what was **rejected**, which gates are **open**,
> and which earlier instructions now **mislead**.
>
> **Citations here name headings and quoted strings, never line numbers.** The
> first revision cited four `DEV.md` line ranges and all four were stale within
> five days — `DEV.md` moved roughly +24 lines on 2026-09-09, two days before
> they were written, and one of the four had never been right. Grep the quoted
> words.

## ⛔ The work is already committed, and ungoverned

`take-1/` was authored untracked and rode into a bulk commit made by the human —
**`c2ec49b9 "cleanup checkpoint commit"`**, whose entire body is that five-word
subject. It carries 43 files spanning at least six unrelated campaigns. **No
settings line, no AR record, no loss ledger.**

So there is no Phase-0 commit to write: it already happened, without ceremony.
Amend is forbidden in this repo, so the only available remedies are a follow-up
governance commit or a deliberate decision to leave it. **Nobody has decided.**

## ⛔ `RESUME.md` is superseded — but less of it than the first revision claimed

1. **Its suggested first unit — the V/F strip — was not run.** `take-1/` was
   authored fresh on the human's instruction (_"start fresh in take-1/ … focus
   on writing that correctly instead of fixing older notes"_).
   `computational-thinking--to-merge/` was never edited and is a read-only
   quarry; its V/F scope grep still returns the same 65 hits it did on
   2026-09-06.
2. **Its central figure is retired**, by human ruling: _"We can drop the linear
   ruling, it doesn't work anymore. now I see different spokes from a central
   computational thought."_ This supersedes `970100ce`'s _"the human ruled the
   chain is the axis"_ — a claim that **wraps across lines 3–4 of that commit
   body**, so a single-line grep misses it.

   **This moots more than the figure.** `RESUME.md` § The course derives the
   course's whole reason to exist from the chain's check-cell — _"the
   computational thoughts belong to neither, and their check-cell reads 'nothing
   directly.'"_ That argument rests on a retired figure and **nothing has
   replaced it.**

3. **Its blocker 7 is answered only in part.** Blocker 7 asks the human which
   gates bind prose. `DEV.md` § ceremony does carry a docs-only gate set — but
   `DEV.md` itself calls it _"a precedent, not a ruling"_ and says to _"name the
   set in the campaign's own record either way"_. So: a precedent exists to
   cite. The ruling blocker 7 asked for does not.

### What `RESUME.md` still leaves standing, and should not

- **Its settings line is wrong three ways; only two are commonly noticed.**
  `work: curriculum authoring` is not canonical, `retrospective` is blocked —
  and **`twin-doc: none` is contradicted** by the value recorded below.
- **§ Sequence steps 2–5 are untouched.** Step 2 is _"Merge
  `computational-thinking--to-merge/` into the course, under a loss ledger."_
  Whether a fresh authorship makes that merge more owed or moot is **unstated**.
- **Three § Ruling items are silently orphaned** — the F's-axis replacement
  justification, `epicycles.md`'s fate, and `thesis.md` § L4's "collapse onto F"
  argument. All quarry work, now unreachable under "read-only", none declared
  dead.
- **Cold-reader blockers 2–6 survive.** Blocker 2 (_"There is no course to merge
  into"_) is arguably answered by `take-1/` existing; nobody has said so.
- **The commit count contradicts itself** — `RESUME.md` says 21 in one place and
  27 in two others; its own listing command returns **34** today. Do not quote
  any of them.

## The rulings, in the order they were made

| #   | Ruling                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **All V/F stance vocabulary leaves the theory.** This course is the prerequisite; a prerequisite carrying its dependants' distinctions is circular.                                                                                                                                                                                                                                                                                              |
| 2   | **Sibling courses may be NAMED at the seams** — _"what matters is not integrating their domain-izing language into this course"_. The check is zero **stance forms**, not zero mentions.                                                                                                                                                                                                                                                         |
| 3   | **The course's window stops at the notional machine.** Beyond it is the **physical** artifact, which is the next course's.                                                                                                                                                                                                                                                                                                                       |
| 4   | **The centre is "a data thought."** Kinds are **shape · relational · procedural** — the human's words, from their own sketch at `take-1/big-picture.excalidraw.svg`.                                                                                                                                                                                                                                                                             |
| 5   | **Relational means the kind mathematics describes.** A foreign key is a _data shape that encodes a relationship_ and belongs to shape.                                                                                                                                                                                                                                                                                                           |
| 6   | **External validity is a threshold all branches reach**, not a per-branch terminal. One boundary, three different crossings.                                                                                                                                                                                                                                                                                                                     |
| 7   | **The three crossings**, in the human's words: shape asks whether the data _actually measures or describes something about the world, and whether that correspondence is framed correctly_; relational asks whether the formula _lets you predict or understand something in the observable world_; procedural asks whether the model _behaves like the world closely enough to predict with, and/or whether the output has a use in the world_. |
| 8   | **A third hand-off seam: CDSP**, at the shape crossing.                                                                                                                                                                                                                                                                                                                                                                                          |
| 9   | **Notional machines keep their specificity.** Do not flatten C, assembly and JS toward a von Neumann machine — _"a NM in education/learning should highlight the operational differences that allow you to describe/predict/design computations for that particular language"_.                                                                                                                                                                  |
| 10  | **Both vocabularies are used and interchangeable**: `internal validity` = `well-formedness`, `external validity` = `correspondence`, paired at first use. Neither is primary.                                                                                                                                                                                                                                                                    |
| 11  | **Two figures, not one** — a thought-space (notations are regions) and a work-plane (notations are points).                                                                                                                                                                                                                                                                                                                                      |

## What a correction killed, so it is not rebuilt

An earlier draft separated **shape** from **relational** by **arity** — one
datum versus many — and placed a border where a constraint starts depending on
another datum's value. **That border was an artefact of one miscategorised
example.** Under ruling 5 both hard cases resolve without it: a foreign key is a
shape, `start <= end` is relational wherever it is written, and **the notation
does not decide the kind**. Do not reintroduce an arity discriminator.

A `learner.md` row predicting learners would fuse shape and relational was
retired for the same reason — it was the author's error wearing a prediction's
clothes. Its replacement is the hazard that survives: _sorting thoughts by the
notation they arrive in_.

## ⚠ Three gates are open, not one

**AR-1 ran twice and returned PAUSE both times. It has never re-verified the
current text.** Round 2 confirmed four round-1 concerns closed and raised five
more — _"five of the eleven concerns above are defects the fix round
introduced"_. Its two standing blockers were then addressed by a rewrite, and
its shape/relational concern was settled by ruling 5. **None of that has been
reviewed.**

**AR-2 has never run**, though the campaign's declared gate set fires it where a
structural artifact is among the changed files, and `take-1/` holds four
authored figures. **AR-5 has never run.**

### The AR-1 inputs, which are not in the repo

No AR log exists. The round-2 report is recoverable from the session transcript
at
`~/.claude/projects/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula/4554e37b-be6a-48b2-b026-6642619b9e5f/subagents/agent-adf3b1d23de602c4e.jsonl`
— splice it programmatically and unescape. From it:

- **baseline `64c9a3ee`**; files reviewed were `README.md`, `learner.md`,
  `teacher.md`, all working-copy, nothing committed
- verdict **PAUSE for one item only** — the shape/relational cut, _"genuinely
  the human's"_, since settled by ruling 5
- Concerns **1 and 2** block without needing the human; both were rewritten
- four recommendations **A–D**. **B proposed retiring "one machine"** — and
  `take-1/README.md` § One machine, actually still stands. Whether that is a
  deliberate rejection or an unaddressed finding is **unrecorded**.

**One reference in the first revision was to a heading that no longer exists.**
It cited "§ The shape"; the rewrite renamed it. The material now lives in § The
subject: a data thought, and three kinds, and § The two spaces.

## Governance

**Recorded values.** The human chose the **docs-only precedent gate set** — AR-1
per documentation commit-group, AR-2 where a structural artifact is among the
changed files, AR-5 over the SHA list, AR-3 and AR-4 `n/a`. That is a **gate
set**, named here because `DEV.md` requires a campaign to name its own; it is
**not** a `ceremony` value, which takes only `full`, `medium` or `light`.

**The settings line ships `ceremony` unset**, which is what `DEV.md` prescribes
when no level was named:

```text
work: curriculum work · twin-doc: learner + teacher · ceremony: unset · prospective
```

**The first revision of this file wrote `ceremony: docs-only precedent` and
presented it as settled. Both halves were wrong**: the value is not legal, and
`DEV.md` § ceremony says in terms that an agent **may not state `ceremony`** and
that _"a level written into a commit body is a ruling, and a ruling nobody made
does not exist."_ The file warned about two governance traps and walked into a
third.

`twin-doc: learner + teacher` is **the first instance ever owed** — `DEV.md`'s
twin lookup records the row as _"unnamed — no instance has ever been owed"_. The
filenames `learner.md` / `teacher.md` were a proposal, and they have now shipped
in `c2ec49b9` without ever being ruled. The `ux` naming (2026-08-14) is the
precedent for how that gets settled.

**Two traps the quarry campaign fell into, both still live.** `DEV.md` says to
write `curriculum work`, not `curriculum authoring`; and `retrospective` is
blocked outright. Measured over the four quarry pathspecs on 2026-09-11, **28
commit bodies contain the string `curriculum authoring` and 14 contain
`retrospective`** — that is a count of _bodies containing a string_, not of "the
campaign's commits", whose own published figures disagree with each other.

**Unsettled, and the human's:**
`spiralearn/data-shapes-processes-relationships/` appears in no governance file,
and `DEV.md`'s path table routes an unnamed path to **software work**. So
`work: curriculum work` is a declared position against the mechanical
derivation, not a reading of it.

## Sourcing

**CDSP was not read.** It was reached through a summarising fetch of a Google
Doc export, which this repo's standing rule says is not a read. Relayed: CDSP =
**Collaborative Data Science Projects**, MIT Emerging Talent, six milestones,
with data-quality material at milestones 2 and 3 and a recurring guidance
question _"How could I be wrong?"_. **Read it before any of that reaches
committed prose.**

Four `take-1/README.md` claims carry not-read-at-primary-source markers at the
point of use: the `=` finding, the operational/denotational orientation, the
medium-independence and transfer literature, and the mechanistic account of
computation.
