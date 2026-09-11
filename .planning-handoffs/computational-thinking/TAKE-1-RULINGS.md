# take-1 — the rulings, and what they superseded

> Written 2026-09-11, recording a session of 2026-09-06. **Read this before
> `RESUME.md` in this directory**, which predates it and is superseded in the
> places named below.
>
> This is not a state dump.
> `spiralearn/data-shapes-processes-relationships/take-1/` is readable and its
> README plus four figures carry the design. What follows is only the part the
> artifacts cannot tell you: what was **rejected**, what gate is **open**, and
> which earlier instructions now **mislead**.

## ⛔ `RESUME.md` is superseded in three places

1. **Its suggested first unit — the V/F strip — is done differently.** Nothing
   was stripped. `take-1/` was authored fresh on the human's instruction
   (_"start fresh in take-1/ … focus on writing that correctly instead of fixing
   older notes"_). `computational-thinking--to-merge/` was not edited and is a
   read-only quarry.
2. **Its central figure is retired.** Human ruling: _"We can drop the linear
   ruling, it doesn't work anymore. now I see different spokes from a central
   computational thought."_ This supersedes `970100ce`'s _"the human ruled the
   chain is the axis"_. `the-chain.svg` and `the-stack.svg` in the quarry were
   judged _"still good enough"_ and left alone.
3. **Its blocker 7 is answered.** `DEV.md:1596-1605` states the docs-only gate
   set. The cold reader did not find it; it is not missing.

## The rulings, in the order they were made

| #   | Ruling                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **All V/F stance vocabulary leaves the theory.** This course is the prerequisite; a prerequisite carrying its dependants' distinctions is circular.                                                                                                                                                                                                                                                                                              |
| 2   | **Sibling courses may be NAMED at the seams** — _"what matters is not integrating their domain-izing language into this course"_. So the check is zero **stance forms**, not zero mentions.                                                                                                                                                                                                                                                      |
| 3   | **The course's window stops at the notional machine.** Beyond it is the **physical** artifact, which is the next course's.                                                                                                                                                                                                                                                                                                                       |
| 4   | **The centre is "a data thought"**, not "a computational thought". Kinds are **shape · relational · procedural** — the human's words, from their own sketch at `take-1/big-picture.excalidraw.svg`.                                                                                                                                                                                                                                              |
| 5   | **Relational means the kind mathematics describes.** A foreign key is a _data shape that encodes a relationship_ and belongs to shape. This retired an invented "border" between shape and relational — see § What a correction killed.                                                                                                                                                                                                          |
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

## ⚠ The open gate

**AR-1 ran twice and returned PAUSE both times. It has never re-verified the
current text.** Round 1 raised four blockers; round 2 confirmed four fixed and
raised five more that the fix round itself had introduced — _"five of the eleven
concerns above are defects the fix round introduced"_.

Its two standing blockers were then addressed by a substantial rewrite (§ The
shape no longer says notations express the same thought; the `machine` glossary
entry now separates the model from the engine that runs), and its
shape/relational concern was settled by ruling 5. **None of that has been
reviewed.** A re-verify is the honest next step before anything downstream is
built on `take-1/`.

## Governance, settled and unsettled

**Settled for this work:**

```text
work: curriculum work · twin-doc: learner + teacher · ceremony: docs-only precedent · prospective
```

- The gate set is `DEV.md:1596-1605`'s precedent: AR-1 per documentation
  commit-group, AR-2 where a structural artifact is among the changed files (the
  four SVGs qualify), AR-5 over the SHA list; AR-3 and AR-4 `n/a`.
- `twin-doc: learner + teacher` is **the first instance ever owed** —
  `DEV.md:625` records the row as _"unnamed — no instance has ever been owed"_.
  The filenames `learner.md` / `teacher.md` are a proposal, not a ruling; the
  `ux` naming (2026-08-14) is the precedent for how that gets settled.

**Two traps the earlier campaign fell into, both still live:**

- **`work: curriculum authoring` is not a canonical value.** `DEV.md:1355-1356`
  says write `curriculum work`. The 28 quarry commits used the wrong string.
- **⛔ `retrospective` is blocked** (`DEV.md:1648`) and 14 quarry commits used
  it anyway. `RESUME.md` § Operating frame still instructs a successor to.

**Unsettled, and the human's:**
`spiralearn/data-shapes-processes-relationships/` appears in no governance file,
and `DEV.md:1349-1353`'s path table routes an unnamed path to **software work**.
So `work: curriculum work` is a declared position against the mechanical
derivation, not a reading of it.

## Sourcing

**CDSP was not read.** It was reached through a summarising fetch of a Google
Doc export, which this repo's own standing rule says is not a read. Relayed:
CDSP = **Collaborative Data Science Projects**, MIT Emerging Talent, six
milestones, with data-quality material at milestones 2 and 3 and a recurring
guidance question _"How could I be wrong?"_. **Read it properly before any of
that reaches committed prose.**

Three `take-1/README.md` claims carry not-read-at-primary-source markers at the
point of use: the `=` finding, the operational/denotational orientation, and the
medium-independence and transfer literature. The mechanistic account of
computation carries one too.
