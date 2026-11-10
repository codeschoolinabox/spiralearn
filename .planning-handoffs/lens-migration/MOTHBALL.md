<!-- TRANSITIONAL — this campaign's resumption point while it is mothballed.
Delete when the campaign closes or resumes to completion. -->

# MOTHBALL — lens migration, parked 2026-09-16

> **This is the ONLY resumption pointer for this campaign.** Every
> home-directory plan for it has been tombstoned; `RESUME.md` is the working
> record and points here. Nothing is running. Assume months have passed and
> everything measured has drifted.

---

## THE RESUMPTION PROMPT — paste this into a fresh session

⛔ **This is the only durable copy.** It is here, in a committed file, rather
than in a chat transcript or a plan file, because both of those are gone by the
time anyone needs it — which is the same defect this campaign spent two days on.

```text
The lens-migration campaign is mothballed. Read the governance chain FIRST:
CLAUDE.md at the repo root routes you by model id to AGENTS.md or
AGENTS.principal.md, then DEV.md on demand. This document is a brief, not a
substitute for that read.

Then start at:  .planning-handoffs/lens-migration/MOTHBALL.md

It is the ONLY resumption pointer. Every home-directory plan for this campaign
is tombstoned, and the 17 .md ones are NOT git-recoverable — do not go looking
there.

Run § WAKE-UP CHECKLIST in full before editing anything. Assume months of drift:
re-measure every figure, and catch up on each dependency surface from the SHA
its row names. Treat every number in § VOLATILE as a dated baseline, never a
fact.

Your first unit is OW-0: verify whether AR-5's verdict was recorded. It was, at
050d555f — read that commit's body. Then OW-1, and STOP THERE: it is a
governance fork the human decides, not you. Picking it would write an unratified
rule into the campaign's canon.

OWED-FINDINGS.md is the verbatim record of what the three reviews found.
MOTHBALL.md § OWED is the curated plan. They are different artifacts; do not
treat either as the other.

Never git push — it publishes every campaign in the tree, not this one. Commit
by explicit pathspec only; the worktree is shared with concurrent sessions.
```

---

## FOR THE HUMAN — read this first, you will be cold too

**What this campaign is.** It migrates the study-lenses "quarry" content into a
greenfield structure, using per-lens **ledgers** that record, row by row, what
transported and what did not. Its instrument is a set of shell **gates** that
refuse a ledger which claims a transport it cannot evidence. `SPEC.md` holds the
scope, `FIDELITY-METHOD.md` holds the instrument, `ledgers/_TEMPLATE.md` holds
the gates themselves, and `RESUME.md` is the running record.

**Where it actually stopped, and why it looks strange.** The campaign's
_establishment tier_ is done and pushed. What stalled is not the migration work
— it is **one section of one planning document**. `RESUME.md § The AR trail`
records which adversarial reviews closed. That section became the campaign's own
defect surface: **round after round, the commit that fixed the previous round's
defects introduced fresh ones inside its own new prose.** AR-5 has PAUSEd
repeatedly and has never settled.

**Why that was worth the effort rather than being obvious waste.** The section
is what tells a future session which gates have actually fired. A wrong entry
there means a gate is believed run when it was not. The campaign chose to treat
it as load-bearing. Reading the trail now, you may reasonably decide that
judgment was wrong and that the section should simply be deleted and rebuilt —
**that option is live and is named in § OWED as OW-7.**

**What you are being asked to decide, eventually.** One design fork (OW-1) that
an agent must not decide alone, because it would write an unratified rule into
the campaign's canon. It is stated in full below with three options and their
costs.

**What it costs to restart.** The wake-up checklist is ~30 minutes of
re-measurement before any edit. **The first real unit after that is OW-0 —
verify, and most likely re-run, the AR-5 review that fired at mothball.** Only
then does the fix work resume, and that work is small.

---

## DURABLE — rulings, SHAs, contracts; none of this expires

### The commits that matter

| SHA                                                    | what                                                                                                                                                                                                                                                             |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `6d1a811f`                                             | the campaign's recorded AR-5 baseline (**not** a review scope)                                                                                                                                                                                                   |
| `3517e58f`                                             | AR-1 and AR-2 CONSIDER verdicts over STEP 1c's template half, read out of this body                                                                                                                                                                              |
| `daf2bb84` `4e85d50d` `b30016ce` `b7459ffd` `78b93ada` | AR-5 rounds that produced a fixing commit, each keyed by the commit that closed it. ⚠️ **Not the whole set** — § The AR trail's `closed by` table also keys `6a07f755` and carries an open row, so the rounds outnumber these SHAs. Read the table, not this row |
| `6a07f755`                                             | Commit A of the § The AR trail redesign — **already pushed**                                                                                                                                                                                                     |
| `e444fe45`                                             | Commit B of that redesign — unpushed at mothball, along with the mothball commits. **Push state is volatile; § VOLATILE carries it and you re-derive it in § WAKE-UP**                                                                                           |
| `245dc537`                                             | the mothball commit: B-A/B-B/B-D fixes, this document, the plan absorptions. It could not name itself when written, so it names itself only from a later commit — **whether that back-fill actually landed is not asserted here; see § OWED OW-0**               |

⛔ **AR-5 reviews an EXPLICIT SHA LIST, never a range** — `RESUME.md`'s own
ruling, because the tree is shared and foreign commits interleave. `23f4555b`,
`d0b71810` and `6d1a811f` are historical anchors, **not** review scopes.

### Human rulings — all in the greppable `(human ruling YYYY-MM-DD)` form

Find them with
`git grep -n 'human ruling' -- .planning-handoffs/lens-migration/`. ⚠️ **Scope
that grep to this directory** — unscoped it is cross-campaign-poisoned.

- **(human ruling 2026-09-11)** AR-5's four parked findings are **their own
  unit**: an unverifiable universal in § The gates you must run; a document
  count standing beside a shorter list; `mkfixture`/`qfrags`/`fragdiff` on no
  trigger list; and `fragdiff` converting a `diff` error into a clean pass.
  Neither reviewed commit touched them.
- **(human ruling 2026-09-11)** The prior round's MINORs are **not
  reconstructed**. Start clean; they are recorded in no commit body.
- **(human ruling 2026-09-11)** Scope clauses for § How this file is written's
  four unmarked rules, and promoting that section to a `##`, are **deferred as
  rule design**. Promoting it would reparent the 21 sibling `###` sections below
  it — **prefer moving the section over promoting it.**
- **(human ruling 2026-09-16)** Mothball: commit the fix round's three verified
  mechanical blockers (B-A, B-B, B-D) before parking, rather than preserving the
  tree byte-for-byte.
- **(human ruling 2026-08-31, re-scoped 2026-09-02)** The count rule. Stated at
  `RESUME.md § How this file is written`.

### The line that governs a fix round

The mothballed fix round claimed **"execution lands, rule design defers."** Both
reviewers rejected it: three _taken_ items were rule design by the same
definition, one inventing a rule [`DEV.md` § ceremony](../../DEV.md#ceremony)
contradicts outright — that section requires _"name the set in the campaign's
own record either way."_

**AR-1's replacement, which is reproducible and should be adopted:**

> **A fix round may state what a defect PROVED; it may not state what a defect
> only SUGGESTED.**

### The AR trail at mothball

| review                           | state                                                                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| AR-1 (template half)             | CONSIDER — settled                                                                                                                                  |
| AR-2 (template half)             | CONSIDER — settled                                                                                                                                  |
| AR-5                             | **PAUSE repeatedly. Never settled.** Count the rows in § The AR trail's `closed by` table rather than trusting a figure here — every round adds one |
| AR-1 over the fix round          | **PAUSE** — enumerated in `OWED-FINDINGS.md`                                                                                                        |
| AR-2 over the fix round          | **PAUSE** — enumerated in `OWED-FINDINGS.md`                                                                                                        |
| AR-5 over the mothball changeset | **PAUSE** — enumerated in `OWED-FINDINGS.md`; see OW-0                                                                                              |

⛔ **THE RECORD IS [`OWED-FINDINGS.md`](./OWED-FINDINGS.md)**, which enumerates
every AR-1, AR-2 and AR-5 blocker, IMPORTANT and MINOR verbatim. **§ OWED below
is the curated PLAN, not the record** — it says what to do next and in what
order; the enumerations say what was found. An earlier revision of this document
claimed § OWED carried the enumerations. It did not, and the source file had
already been overwritten by its own tombstone — AR-5 caught it. Reviewer
transcripts are not a durable artifact; that file is.

⚠️ **Which floors bind these documents.** `RESUME.md § How this file is written`
scopes its rules to `RESUME.md`. `MOTHBALL.md` and `OWED-FINDINGS.md` are bound
by the **prettier / markdownlint / structural-integrity** floors in § RECIPES —
which now list them — and by the landing check as a matter of practice. They are
deliberately **outside** the retraction sweep, which greps `RESUME.md` only.

### Two defect classes this campaign reliably produces

1. **A correction lands and its neighbours are not swept.** `§ Read this first`
   names it: _"A correction is written as a new paragraph, and the corrected
   text is left standing beside it."_ **Remedy: run the retraction sweep's
   METHOD over your own patch** — grep the document for the old words of every
   claim you just corrected, before you run any other floor.
2. **Self-poisoning evidence.** An erratum published
   `git log --all -S'| status '` as proof no commit held that string — while
   itself containing the string.
   [`DEV.md` § Sourced claims](../../DEV.md#sourced-claims) names this.
   **Range-bound, state structurally, or publish no number.** Fixed at the
   mothball commit; do not reintroduce.

---

## VOLATILE — every number here is a DATED BASELINE, not a fact

⛔ **Measured 2026-09-16. This tree is shared with concurrent sessions that
commit and push without warning. HEAD moved five times in one session.**
Re-measure everything in § WAKE-UP before you use any of it.

| quantity                        | value at mothball                                | instrument                                                                  |
| ------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------- |
| `origin/main` (remote-verified) | `c2ec49b9`                                       | `git ls-remote origin refs/heads/main`                                      |
| HEAD                            | `58cab4ba`                                       | `git rev-parse HEAD`                                                        |
| tree-wide unpushed              | **167**                                          | `git rev-list --count origin/main..HEAD`                                    |
| campaign unpushed               | `e444fe45` + the mothball commits                | `git log --oneline origin/main..HEAD -- .planning-handoffs/lens-migration/` |
| `RESUME.md`                     | 2202 lines at `245dc537`                         | `git show 245dc537:.planning-handoffs/lens-migration/RESUME.md \| wc -l`    |
| count-rule census               | **707** candidate lines                          | extracted from its four-backtick fence, run under `LC_ALL=C`                |
| `parsons.md` / `writeme.md`     | 120 / 45 live rows                               | structure check with each prefix                                            |
| node                            | v20.11.0 against an engines floor of `>=22.11.0` | `node --version`                                                            |

### Dependency surfaces this work consumes — catch up on each from these SHAs

⛔ **`git log <sha>..HEAD -- <path>` on every row before trusting anything this
campaign says about it.** These are the files whose contents the campaign's
rules and gates depend on; each moved independently of the campaign.

| surface                             | last touched at mothball | why it matters here                                                                |
| ----------------------------------- | ------------------------ | ---------------------------------------------------------------------------------- |
| `DEV.md`                            | `eac27906` (2026-09-09)  | § Sourced claims, § AR-5, § ceremony, § Ruling provenance are all cited as binding |
| `AGENTS.principal.md`               | `eac27906` (2026-09-09)  | invariant 12 (handoff validation) and § Git Policy                                 |
| `CLAUDE.md`                         | `252b21a1` (2026-07-30)  | the model-id router; the qualifying list changes                                   |
| `scripts/check-governance.mjs`      | `9a9e7f11` (2026-07-29)  | its corpus **excludes** `.planning-handoffs/`; OW-5 proposes changing that         |
| `scripts/lib/check-governance/`     | `ed86c5cf` (2026-07-29)  | `links.mjs` / `headings.mjs` already emit the dead-fragment finding OW-5 is about  |
| `.claude/agents/ar-1.md`, `ar-5.md` | `0d431446` (2026-09-01)  | the SHA-list contract and the model pins                                           |
| `.claude/agents/ar-2.md`            | `e61b22fb` (2026-08-11)  | same                                                                               |

### Dependency versions — check via the committed pins, never from this prose

`package.json` pins `prettier ^3.5.0`, `markdownlint-cli2 ^0.21.0`,
`typescript ^5.9.3`, `vitest ^2.1.9`. **Do not read a version out of this
document.** Run the floors in § RECIPES; if `prettier` reflows text it did not
reflow before, or `markdownlint` reports a rule this campaign never saw, the
toolchain moved and the anchors in `RESUME.md` may have drifted with it.

---

## WAKE-UP CHECKLIST — assume everything drifted

Run all of it before editing a single line. Nothing below is optional.

```bash
cd "$(git rev-parse --show-toplevel)"   # part of EVERY command; shells reset cwd

# 1. Push state. `main` has NO upstream: @{u}..HEAD returns 0 and reads clean.
git ls-remote origin refs/heads/main            # remote truth; origin/main is a stale local ref
git rev-parse origin/main                       # does the local ref match?
git rev-list --count origin/main..HEAD          # a push publishes ALL of these, every campaign
git log --oneline origin/main..HEAD -- .planning-handoffs/lens-migration/

# 2. Did anyone touch this campaign while it slept?
git log --oneline 245dc537..HEAD -- .planning-handoffs/lens-migration/
git status --short -- .planning-handoffs/lens-migration/   # a session mid-edit?

# 3. Dependency-surface catch-up — one per row of the table above.
git log --oneline eac27906..HEAD -- DEV.md AGENTS.principal.md
git log --oneline 252b21a1..HEAD -- CLAUDE.md
# ⛔ two surfaces, two DIFFERENT baselines — never collapse them into one
#    invocation, or the older baseline manufactures false drift on the newer.
git log --oneline 9a9e7f11..HEAD -- scripts/check-governance.mjs
git log --oneline ed86c5cf..HEAD -- scripts/lib/check-governance/
git log --oneline 0d431446..HEAD -- .claude/agents/

# 4. Toolchain, through the pins rather than prose.
node --version && /usr/bin/grep -n '"node"' package.json
npx prettier --version
# ⛔ markdownlint-cli2 reads a bare `--version` as a GLOB and lints the whole
#    repo (969 files, thousands of pre-existing errors, exit 1), which reads as
#    a catastrophically broken repo. `--no-globs` first, always:
npx markdownlint-cli2 --no-globs --version
```

Then:

- [ ] **Re-run every floor in § RECIPES** and compare to § VOLATILE. A changed
      census or a newly-failing lint is drift, not a defect you introduced.
- [ ] **Re-read `DEV.md § ceremony`, § Sourced claims, § AR-5, § Ruling
      provenance** against what § DURABLE quotes. ⚠️ **Cite by heading and
      quoted words, never by line number** — four `DEV.md` line refs went stale
      in two days once, and `DEV.md` moved ±24 lines in that window.
- [ ] **Re-test every external/platform question from zero.** This campaign has
      none open at mothball, but `cspell` is **RETIRED** — do not run it, do not
      read its absence as breakage, and **do not strike § The measured
      baseline's carve-out** that flags its remaining wiring as a deferred unit.
- [ ] **Confirm your model id against `CLAUDE.md`'s qualifying list** and read
      the AGENTS file it routes you to. The list changes.
- [ ] **Re-read `RESUME.md § How this file is written` in full.** It is the rule
      set every edit to that file is judged against, and this campaign's
      failures were all breaches of it.

---

## OWED — every item, with its trigger and its ordering

**Ordering is OW-0 → OW-1 → OW-2 → OW-3 → OW-4, then the rest in any order.**
Deferred is fine; silent is not.

### OW-0 — AR-5 over the mothball changeset · trigger: fired at mothball

AR-5 fires _"at the last commit before a handoff, whichever comes first"_, so
the mothball triggered it. It was **run** at mothball rather than recorded-owed
(human ruling 2026-09-16).

⛔ **VERIFY BEFORE YOU TICK THIS OFF — it may be unrecorded.** `245dc537`'s body
says in capitals that AR-5's verdict is **not** in it, because the review ran
after that commit. The verdict belongs in the commit that back-fills `245dc537`.
Check:

```bash
cd "$(git rev-parse --show-toplevel)"
git log 245dc537..HEAD --format='%h %s' -- .planning-handoffs/lens-migration/ \
  | /usr/bin/grep -i 'AR-5'
```

⛔ **A commit existing is NOT the same as a verdict being recorded.** This
directory will accumulate commits for other reasons — this document's own fix
rounds among them — and none of those discharge this item. What discharges it is
a commit **whose body carries an AR-5 verdict over `e444fe45` + `245dc537`**.
Open the candidate and read its body; the grep above is a filter, not a proof.

**If nothing qualifies, AR-5's result was never recorded and you must RE-RUN it
over the SHA list `e444fe45` + `245dc537` before any other work.** A review
whose findings reached no artifact did not happen — this campaign has already
lost one round's MINOR set exactly that way.

### OW-1 — the governance-trigger fork · trigger: before any edit to § How this file is written · ⛔ HUMAN DECIDES

The fix round wrote: _"AR-5's trigger is `DEV.md` § AR-5: Pre-Merge Review's and
is not restated here — a rule with a home in governance cannot acquire a second
one in a campaign file."_ **That rule contradicts governance**, which ends its
docs-only gate-set ruling with _"name the set in the campaign's own record
either way"_ — and it condemns the AR-1 and AR-2 clauses standing three lines
above it, both of which also drop clauses (`DEV.md` scopes AR-1 _"on **the
content of** each documentation commit-group"_; `AGENTS.principal.md` invariant
12 fires _"and before any deliberate cold-start"_, which the campaign's _"at
every handoff boundary"_ loses).

⛔ **An agent must not pick.** [`DEV.md` § ceremony](../../DEV.md#ceremony): _"a
ruling nobody made does not exist."_ Present these and wait:

- **(a) Narrow-and-true** — _"AR-5's re-fire trigger is cited rather than
  restated, because the restatement had drifted from
  [the `adversarial-review` skill § The full review](../../.claude/skills/adversarial-review/SKILL.md#the-full-review)
  by dropping 'whichever comes first'. The docs-only gate **set** is named
  locally because [`DEV.md` § ceremony](../../DEV.md#ceremony) requires it."_
  True, reproducible, explains why AR-1 and AR-2 stay and AR-5 goes.
- **(b) Consistent citation** — cite
  [`DEV.md` § ceremony](../../DEV.md#ceremony) (⛔ the `###`, **not** its parent
  `## Work routing and ceremony`) and `AGENTS.principal.md` invariant 12, and
  restate no trigger at all. Kills every clause-loss; costs a future session two
  governance file opens.
- **(c) Consistent carry** — restore AR-5's trigger verbatim including
  _"whichever comes first"_, add _"on the content of"_ and the cold-start
  disjunct, and replace the principle sentence with a named, sourced exception
  preserving `6a07f755`'s reason (_"Commit B may run in a later session"_).

⚠️ **Do not delete the sentence as a placeholder — deleting is itself option
(b).**

### OW-2 — B-E, the index sentence · trigger: with OW-1 or alone · needs judgment

The index sentence at `RESUME.md § Read this first` was rewritten in a way that
**removed the only scope markers the four unmarked rules had**, performing the
scope widening ruled deferred. The replaced sentence scoped the count rule to
the file and everything else to the record.

**Constraints on any replacement — all three must hold:**

1. ⛔ **Do not reuse the phrase `the rules for writing § The AR trail`** — it is
   on the retraction list at 0 occurrences; reusing it breaks the retraction
   floor.
2. It must **name the struck-figure deferral and the census**, which the section
   also holds — under-description was the original finding.
3. It must restore the two scopes without adding new ones.

A form satisfying all three:

> **The count rule, which governs this whole file, and the rules the AR trail
> record is written by — how rounds are keyed, when a review is settled and when
> each re-fires, the back-fill predicate, the gate/review partition, the
> struck-figure deferral and the count-rule census — plus the floors on writing
> this file: the landing check, heading scope changes, run the string you
> publish, and the retraction sweep — live at § How this file is written.**

**The measured exposure**, with its instrument
[`/usr/bin/grep -noiE '(^|[^a-z-])(round|rounds) [0-9]+' .planning-handoffs/lens-migration/RESUME.md`]
— ⚠️ **Re-run it — the classes below name their sites by subject, not by line
number, because line numbers in this file rot within days.** Three classes:

- **Citations of a section heading by its own title** (`§ AR-1 rounds 3 and 4`).
  The keying rule cannot bind these; they move with that heading or not at all.
- **Ordinals quoted from immutable commit bodies** — the predicate-axis errata.
  Arguably exempt.
- **The genuine untouched violations** —
  `### Why round 4 goes to a fresh session` with its
  `Round 1`/`Round 2`/`Round 3` list, and `*Round 4 … rounds 1`.

⚠️ **The instrument misses ordinal WORDS** (`FIFTH round`, `fourth round`).
Widen it before claiming a complete sweep.

### OW-3 — the four parked AR-5 findings · trigger: their own unit (human ruling 2026-09-11)

An unverifiable universal in § The gates you must run; a document count standing
beside a shorter list; `mkfixture`/`qfrags`/`fragdiff` on no trigger list; and
`fragdiff` converting a `diff` error into a clean pass. **Still live and
visible:** the structural-check sentence enumerates nine documents while the
transport-check bullet list covers seven and its evidence tag says _"each of the
nine documents"_.

⚠️ **The target number moved while this was parked: the campaign set is now
TEN**, because `MOTHBALL.md` joined it. So the correction is not "make
everything say nine" — it is to reconcile seven, nine and ten against what each
sentence is actually counting. § RECIPES' argv table is already right and lists
all ten.

### OW-4 — the deferred rule-design unit · trigger: fresh session, full docs-only gate set

Scope clauses for § How this file is written's four unmarked rules, and the
section's heading level. ⛔ **Name § How this file is written explicitly to
`ar-2` as the structural artifact** — there is no sketch and no `types.ts`.

Its leading option, which also fixes a second live problem: **key the
`closed by` rows on the REVIEWED SHAs** rather than a closing commit. Never
renumbers, never collides, always known at write time — and it resolves the case
that has no shape today (see OW-6). Prefer **moving** the section over promoting
it: promotion reparents the 21 `###` siblings below it.

### OW-5 — automate the dead-fragment check instead of grepping by hand

The heading floor gained a manual `git grep the campaign for its slug` clause.
**The repo already automates this**: `scripts/lib/check-governance/links.mjs`
emits `dead fragment "<target>" — no heading in <path> slugs to it`, and
`headings.mjs` emits
`heading … existed at HEAD and is missing from the entire working corpus`. Both
are slug-aware and tested. `.planning-handoffs/` is simply outside the corpus
(`loadCorpusPaths()` walks root `*.md`, `.claude`, `scripts`). **Fix: extend the
corpus, or add a `check:handoffs` entry point reusing both modules, then shrink
the prose clause to a pointer.** ⚠️ The corpus loader is **fail-closed**
(`die('corpus fail-closed: …')`) — extend it deliberately, not by glob.

⛔ **Doing this naively immediately reports a FALSE dead fragment.**
`scripts/lib/check-governance/parse.mjs` extracts headings with a
**line-anchored** `/^#{1,6}\s+(.*)$/`, and the target of `_TEMPLATE.md`'s
just-repaired link is a **blockquoted** heading
(`> ### The gates you must run, in this order`). GitHub anchors blockquoted
headings, so the link works for a human; the repo's own checker would not see
it. Either unwrap that heading or widen the regex — **inside this unit, with its
own AR**, not as a side effect.

### OW-6 — the keying rule has no shape for a round that does not PAUSE

A PROCEED or CONSIDER round has no blockers, therefore no closing commit,
therefore no key — and the back-fill predicate then marks its cell **missed** at
the next campaign commit, permanently. **If AR-5 ever settles, the table cannot
record it.** Candidate: a `disposition` + `sha` key — `closed by <sha>` for a
PAUSE round, `settled at <sha>` for a settling round, `—` for neither yet. Folds
into OW-4.

### OW-7 — the standing option to delete § The AR trail and rebuild it

Named for the human, not recommended by an agent. Seven AR-5 rounds have not
settled this section. **If the cost of finishing it exceeds its value, deleting
it and rebuilding from the immutable commit bodies is a legitimate outcome** —
the bodies are the durable record; the table is a keyed index over them, and it
says so in its own text. This is a human call and requires no agent analysis to
open.

### OW-8 — smaller recorded items, none blocking

- The **retraction list has no home in any document** — it lives only in
  `e444fe45`'s body and this document's § RECIPES. One round that forgets breaks
  the chain. ⛔ **DO NOT "home it in `RESUME.md`", which an earlier revision of
  this bullet advised** — the sweep greps `RESUME.md` for exactly those phrases,
  so publishing them there returns ≥1 for all 44 and **breaks the floor
  outright**. That is blocker B-B's defect class recorded as advice. Use an
  append-only sidecar outside the swept file, or scope the sweep to skip the
  list's own block.
- ⛔ **The sweep must stay scoped to `RESUME.md`.** `MOTHBALL.md` and
  `OWED-FINDINGS.md` both publish all 44 phrases verbatim, so a campaign-wide
  sweep would return false hits from the two documents describing the sweep.
- The **back-fill predicate's trigger is a commit the campaign does not
  control** — a concurrent session touching the directory flips a cell to
  _missed_. Define it as _a commit by this campaign_.
- The **gate/review partition is binary**, but governance uses `gate` for a
  human checkpoint too (`DEV.md` 5 sites, `AGENTS.principal.md` 4; the phrase
  `human review gate` is `AGENTS.principal.md`'s and appears **0** times in
  `DEV.md`).
- The **`closed by` table's scope is nowhere stated** — every row is an AR-5
  round and nothing says so.
- **`errata paragraph` is undefined** while the count rule's exemption turns on
  it.
- **`NAMED DEFERRAL`** is capitalized as a term of art and defined nowhere.
- `e444fe45`'s body says **"§ The AR trail citable at 6 sites"**; it is now
  seven, six non-heading. Immutable — the next body should carry the re-derived
  figure **and the counting rule used**.
- The **`cspell` wiring at § Operating instructions** is a pre-existing deferred
  unit. Do not strike § The measured baseline's carve-out.

---

## RECIPES — assume nothing is running

No dev server, no watcher, and no background process belongs to this campaign.
Everything is a one-shot shell command from the repository root.

### The floors, in order

```bash
cd "$(git rev-parse --show-toplevel)"
# ⛔ THIS DOCUMENT IS IN THE SET. An earlier revision omitted it and shipped a
#    MOTHBALL.md that failed both floors it publishes.
P=".planning-handoffs/lens-migration/RESUME.md \
   .planning-handoffs/lens-migration/ledgers/_TEMPLATE.md \
   .planning-handoffs/lens-migration/MOTHBALL.md \
   .planning-handoffs/lens-migration/OWED-FINDINGS.md"

# 1. Prettier — three times, then check. NEVER pathless: a bare
#    `prettier --write` rewrites concurrent sessions' in-progress files.
for i in 1 2 3; do npx prettier --write $P; done
npx prettier --check $P

# 2. Markdownlint — the compound `npm run lint` forwards no file arguments.
npx markdownlint-cli2 --no-globs $P
```

**The count-rule census — extracted from the file and RUN, never retyped.** It
lives in a **four-backtick** fence because its body contains a three-backtick
line; a generic extractor silently returns nothing and an empty script exits 0.

`````bash
cd "$(git rev-parse --show-toplevel)"
F=.planning-handoffs/lens-migration/RESUME.md
S=$(/usr/bin/grep -n '^````bash' $F | head -1 | cut -d: -f1)
E=$(awk -v s="$S" 'NR>s && /^````$/{print NR; exit}' $F)
awk -v s="$S" -v e="$E" 'NR>s && NR<e' $F > /tmp/census.sh
wc -l < /tmp/census.sh        # MUST be 6 — refuse if it is not
env LC_ALL=C bash /tmp/census.sh
`````

**The structural-integrity check.** Extract it the way the census is extracted —
by an explicit range, never by "the first ` ```bash ` fence", which lands on the
wrong fence in `_TEMPLATE.md`:

````bash
cd "$(git rev-parse --show-toplevel)"
T=.planning-handoffs/lens-migration/ledgers/_TEMPLATE.md
S=$(awk 'NR>931 && /^```bash/{print NR; exit}' $T)
E=$(awk -v s="$S" 'NR>s && /^```$/{print NR; exit}' $T)
awk -v s="$S" -v e="$E" 'NR>s && NR<e' $T > /tmp/structure-check.sh
wc -l < /tmp/structure-check.sh        # MUST be 156 — refuse if it is not

# then invoke it once per row of the table below:
env LC_ALL=C bash /tmp/structure-check.sh <repo-relative-doc> <argv-from-table>
````

⛔ **PATHS ARE REPO-RELATIVE AND THE INVOCATION IS PART OF THE EXPECTATION.**
Campaign-relative paths give `awk: can't open file` and **exit 2** — the
script's own header records that defect as already measured once, and an earlier
revision of this very table republished it. A row-id prefix is not optional for
a document carrying `## Rows`: the bare form is a deliberate `STRUCT-NO-PREFIX`
FAIL and a wrong prefix a deliberate `STRUCT-ZERO-ROWS` FAIL. **Neither is a
"known state" — both mean you invoked it wrong.**

| document (repo-relative)                                                                                                                                                    | argv       | expected                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------- |
| `.planning-handoffs/lens-migration/ledgers/_TEMPLATE.md`                                                                                                                    | `'<lens>'` | exit 0, `doc=template specimen-rows-live=1 specimen-rows-commented=2` |
| `.planning-handoffs/lens-migration/ledgers/parsons.md`                                                                                                                      | `parsons`  | exit 0, `live-rows=120 buried-rows=0`                                 |
| `.planning-handoffs/lens-migration/ledgers/writeme.md`                                                                                                                      | `writeme`  | exit 0, `live-rows=45 buried-rows=0`                                  |
| `.planning-handoffs/lens-migration/` + `RESUME.md`, `SPEC.md`, `FIDELITY-METHOD.md`, `LISTERS-6-7-DESIGN.md`, `MOTHBALL.md`, `ledgers/_playbook.md`, `ledgers/_boundary.md` | none       | exit 0, `doc=not-a-ledger`                                            |

⚠️ **This document is itself a campaign document now** — the set is ten, not the
nine some older prose still says.

### The retraction sweep — run its METHOD over your own patch, first

Cumulative and append-only. Flatten before grepping; **a case-SENSITIVE grep
returns 1 where case-insensitive returns 2, and that has already fooled one
instrument here.**

⛔ **Read the phrases from a heredoc, one per line — never a double-quoted `for`
list.** Backticks inside a double-quoted list get command-substituted
(``a `status` column`` silently becomes `a  column`, greps the wrong string and
returns 0), and apostrophes (`round 2's blockers`) block single-quoting. An
earlier revision of this recipe shipped a literal `<each retracted phrase>`
placeholder: it ran, printed `0`, and **exited 0** — indistinguishable from a
clean sweep, which is the exact false-green this floor exists to prevent.

```bash
cd "$(git rev-parse --show-toplevel)"
F=.planning-handoffs/lens-migration/RESUME.md
FLAT=$(tr '\n' ' ' < "$F" | tr -s ' ')
while IFS= read -r p; do
  [ -z "$p" ] && continue
  n=$(printf '%s' "$FLAT" | /usr/bin/grep -oiF "$p" | /usr/bin/grep -c .)
  printf '%-52s %s\n' "$p" "$n"
done <<'PHRASES'
no new prose
2 tables
noted below
Every section-name citation
eleven rival
ten commits
nine IMPORTANTs
five bare cardinals
wider unit
fifth home
fourth concern
does not rehome
naming the deferral
restated by family
keeps ONE pointer
assigned below
pure-rule paragraphs move
one pointer per composite
edge 1
edge 2
TWO EDGES
true with no surrounding context
Explicit assignments
fourth home
per the ruling above
the half-done rename
the paragraph below
Third instance
already-struck
The nine round-4/5 deletions
the whole record of what the AR-5 rounds found
a `status` column, both struck
This table keys its rounds on the commit that CLOSED them
no round of it has returned PROCEED or CONSIDER
in the same way each time
round 2's blockers
round 1's fixes
the rules for writing § The AR trail
one of the rules below
not this section
census this section publishes
AR-5 before any push
Its blockers are closed
the round over this commit
PHRASES
```

**Expected:** every phrase `0` **except `the paragraph below`, which is `2`** —
pre-existing prose outside the fix round's reach, not residue. `-oiF` is
deliberate: `-F` for literal matching (phrases contain backticks and `§`), `-i`
because a case-SENSITIVE grep returns `1` for that phrase and is the wrong
instrument. Counting with `/usr/bin/grep -c .` rather than `wc -l` avoids
counting an empty line as a match.

⛔ **The heredoc above IS the list** — the cumulative record inherited from
`e444fe45`'s body plus everything the fix round retracted. It has exactly one
home; do not restate it in prose beside itself. **A round that retracts a claim
appends its words to that heredoc in the same edit**, which is how the list
stays cumulative without depending on anyone re-reading a commit body.

### Environment traps that have each cost a session

- ⛔ **`cd "$(git rev-parse --show-toplevel)"` is part of every command.** Agent
  shells reset cwd between calls; a repo-relative pathspec from a subdirectory
  returns 0 results and **exits 0**, reading exactly like "nothing to review".
- ⛔ **`main` has NO upstream.** `@{u}..HEAD` returns 0 and reads clean. Compare
  to `origin/main`, and lead with `git ls-remote` — `origin/main` is a local ref
  that only updates on fetch.
- `grep`/`find` shadow to `ugrep`/`bfs` — use `/usr/bin/grep`. `cat` is
  `/bin/cat`; `cat -A` is GNU-only, use `od -c`.
- ⛔ **BSD `sed` reads `[ \t]` as {space, backslash, `t`}** and silently strips
  trailing `t`. Use `[[:space:]]`. `awk` is unaffected.
- ⛔ **Wrapped prose defeats phrase greps.** Flatten with
  `tr '\n' ' ' | tr -s ' '`, count with `-o | wc -l` — never `-c`, which counts
  lines.
- ⛔ **Prettier reflows what you just wrote.** Re-read an anchor after
  formatting; a phrase you are about to grep for may have re-wrapped. This bit
  the mothball session on its own banner.
- ⛔ **File deletion is hard-blocked by a PreToolUse hook**, including inside a
  heredoc.

### Git and ceremony

- **Commit by explicit pathspec only.** `git status --short -- <paths>` first.
  Never `git add -A`; never a repo-wide `prettier --write`.
- **Never `git push`** — human-gated, and it publishes every campaign in the
  tree. Never amend, rebase, or reset.
- Settings line this campaign ships:
  `work: software · twin-doc: none · ceremony: full (AR-3, AR-4 n/a) · prospective`.
  **`ceremony` is transcribed from the human, never supplied by an agent.**
- **Dispatch `ar-N` by name with NO `model` parameter** — the frontmatter pins
  govern.

---

## Absorbed plans — what was merged here and what was dropped

Every home-directory plan for this campaign is tombstoned. The loss ledger for
each absorption is in `245dc537`'s body.

⛔ **Most of them are NOT recoverable, and the tombstones say so rather than
publishing a command that fails.** `~/.claude/plans/` is not a git repository
[verified 2026-09-16: `git rev-parse --show-toplevel` → fatal], so:

- the **`.patch` tombstones** carry a real recovery command, because the content
  they held was applied and committed — they point at the commits it landed in;
- the **`.md` tombstones** state `⛔ none by git`. Their load-bearing content
  was absorbed into this document before the overwrite, and that absorption is
  what the loss ledger accounts for. The literal prose is gone.

**Nothing in those plans is load-bearing that is not restated above.** The
campaign's binding material lives in `RESUME.md`, `SPEC.md`,
`FIDELITY-METHOD.md` and `ledgers/`, all committed.
